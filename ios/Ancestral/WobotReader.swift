import AVFoundation
import NaturalLanguage
import UIKit

// Adapted from Wobot's native/wobot/ios/ReadAloud.swift. Keep the same voice
// ranking and muted speech detector. Events carry a session ID so a late
// callback from a prior reply can never stop a newer one.
@MainActor final class WobotReader: NSObject, AVSpeechSynthesizerDelegate {
    private var current: AVSpeechSynthesizer?
    private var requestID: String?
    private let notify: (String, Bool, String) -> Void
    private var detector: AVAudioEngine?
    private var restoreSession: (() -> Void)?
    var speaking: Bool { current != nil }

    init(notify: @escaping (String, Bool, String) -> Void) {
        self.notify = notify
        super.init()
        for name in [AVAudioSession.interruptionNotification, AVAudioSession.mediaServicesWereResetNotification,
                     AVAudioSession.routeChangeNotification] {
            NotificationCenter.default.addObserver(self, selector: #selector(audioChanged(_:)), name: name, object: nil)
        }
    }
    @objc private nonisolated func audioChanged(_ note: Notification) {
        if note.name == AVAudioSession.interruptionNotification,
           note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt != AVAudioSession.InterruptionType.began.rawValue { return }
        if note.name == AVAudioSession.routeChangeNotification,
           note.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt != AVAudioSession.RouteChangeReason.oldDeviceUnavailable.rawValue { return }
        Task { @MainActor [weak self] in self?.stop() }
    }

    static func options(_ response: String) -> String? {
        let rows = voices(for: response).map { ["id": $0.identifier, "name": $0.name, "lang": $0.language] }
        let interruptible: Bool
        if #available(iOS 17, *) { interruptible = true } else { interruptible = false }
        let settings: [String: Any] = ["voices": rows, "interruptible": interruptible]
        guard let encoded = try? JSONSerialization.data(withJSONObject: settings) else { return nil }
        return String(decoding: encoded, as: UTF8.self)
    }

    private static func voices(for response: String) -> [AVSpeechSynthesisVoice] {
        let system = AVSpeechSynthesisVoice.currentLanguageCode()
        var language = system
        let recognizer = NLLanguageRecognizer()
        recognizer.processString(String(response.prefix(1000)))
        if let guess = recognizer.dominantLanguage,
           recognizer.languageHypotheses(withMaximum: 1)[guess, default: 0] >= 0.75,
           guess.rawValue.split(separator: "-").first != system.split(separator: "-").first {
            language = guess.rawValue
        }
        let preferred = AVSpeechSynthesisVoice(language: language)
        let locale = preferred?.language ?? language
        let base = locale.split(separator: "-").first
        let voices = AVSpeechSynthesisVoice.speechVoices().filter { voice in
            if #available(iOS 17, *), voice.voiceTraits.contains(.isNoveltyVoice) { return false }
            return voice.language.split(separator: "-").first == base
        }.sorted { left, right in
            if left.quality != right.quality { return left.quality.rawValue > right.quality.rawValue }
            if left.language != right.language { return left.language == locale }
            return left.identifier == preferred?.identifier && right.identifier != preferred?.identifier
        }
        if voices.isEmpty, let preferred = preferred { return [preferred] }
        return voices
    }

    func read(id: String, response: String, voiceID: String, interruptible: Bool) {
        stop()
        guard !id.isEmpty, id.utf8.count <= 96, !response.isEmpty, response.utf8.count <= 264000,
              voiceID.utf8.count <= 512, UIApplication.shared.applicationState == .active else {
            notify(String(id.prefix(96)), false, "This reply cannot be read aloud.")
            return
        }
        requestID = id
        Task { @MainActor [weak self] in
            guard self?.requestID == id else { return }
            if #available(iOS 17, *), interruptible, AVAudioApplication.shared.recordPermission == .undetermined {
                _ = await AVCaptureDevice.requestAccess(for: .audio)
                // Wait for the permission prompt to dismiss. If the player
                // switched apps or tapped Stop the pending request is gone.
                for _ in 0..<20 where UIApplication.shared.applicationState == .inactive {
                    try? await Task.sleep(nanoseconds: 50_000_000)
                }
            }
            guard let self, self.requestID == id else { return }
            guard UIApplication.shared.applicationState == .active else { self.stop(); return }
            self.speak(id, response, voiceID: voiceID, interruptible: interruptible)
        }
    }

    private func speak(_ id: String, _ response: String, voiceID: String, interruptible: Bool) {
        let voices = Self.voices(for: response)
        // Speak link labels and formatted words without reading out Markdown.
        let plain = try? AttributedString(markdown: response, options: .init(interpretedSyntax: .inlineOnlyPreservingWhitespace))
        let text = (plain.map { String($0.characters) } ?? response)
            .replacingOccurrences(of: #"(?m)^\h*(?:#{1,6}|[-*•])\h+"#, with: "", options: .regularExpression)
        let utterance = AVSpeechUtterance(string: text.isEmpty ? response : text)
        utterance.voice = voices.first { $0.identifier == voiceID } ?? voices.first
        utterance.prefersAssistiveTechnologySettings = true
        utterance.rate = AVSpeechUtteranceDefaultSpeechRate * 0.96

        let synth = AVSpeechSynthesizer()
        synth.usesApplicationAudioSession = true
        synth.delegate = self
        current = synth
        var warning = ""
        if #available(iOS 17, *), interruptible {
            do { try monitor(synth) }
            catch {
                releaseMonitor()
                warning = "Can’t detect speech right now. Tap Stop to interrupt."
            }
        }
        guard current === synth else { return }
        notify(id, true, warning)
        synth.speak(utterance)
        // A voice or audio route can disappear before the first delegate callback.
        Task { @MainActor [weak self, weak synth] in
            try? await Task.sleep(nanoseconds: 3_000_000_000)
            guard let synth = synth, self?.current === synth, !synth.isSpeaking else { return }
            self?.stop()
        }
    }

    // Use Apple's echo-cancelled, muted speech events only. No audio tap or transcript.
    @available(iOS 17, *)
    private func monitor(_ synth: AVSpeechSynthesizer) throws {
        let session = AVAudioSession.sharedInstance()
        guard AVAudioApplication.shared.recordPermission == .granted else { throw Detection.unavailable }
        let category = session.category, mode = session.mode, options = session.categoryOptions
        restoreSession = {
            try? session.setActive(false, options: .notifyOthersOnDeactivation)
            try? session.setCategory(category, mode: mode, options: options)
        }
        try session.setCategory(.playAndRecord, mode: .voiceChat, options: [.defaultToSpeaker, .allowBluetooth])
        try session.setActive(true)
        guard session.isInputAvailable else { throw Detection.unavailable }
        let engine = AVAudioEngine()
        let input = engine.inputNode
        try input.setVoiceProcessingEnabled(true)
        input.voiceProcessingOtherAudioDuckingConfiguration = .init(enableAdvancedDucking: false, duckingLevel: .min)
        let format = input.outputFormat(forBus: 0)
        guard format.channelCount > 0, format.sampleRate > 0 else { throw Detection.unavailable }
        guard input.setMutedSpeechActivityEventListener({ @Sendable [weak self, weak synth] event in
            guard event == .started, let synth = synth else { return }
            Task { @MainActor [weak self] in
                guard self?.current === synth else { return }
                self?.stop()
            }
        }) else { throw Detection.unavailable }
        input.isVoiceProcessingInputMuted = true
        detector = engine
        engine.mainMixerNode.outputVolume = 0
        engine.connect(input, to: engine.mainMixerNode, format: nil)
        try engine.start()
    }
    private enum Detection: Error { case unavailable }

    private func releaseMonitor() {
        if #available(iOS 17, *), let engine = detector {
            _ = engine.inputNode.setMutedSpeechActivityEventListener(nil)
            engine.stop()
            detector = nil
        }
        restoreSession?()
        restoreSession = nil
    }

    func stop(id: String? = nil) {
        guard let previous = requestID, id == nil || id == previous else { return }
        requestID = nil
        let synth = current
        current = nil
        synth?.delegate = nil
        synth?.stopSpeaking(at: .immediate)
        releaseMonitor()
        notify(previous, false, "")
    }

    private nonisolated func finished(_ synth: AVSpeechSynthesizer) {
        Task { @MainActor [weak self] in
            guard self?.current === synth else { return }
            self?.stop()
        }
    }
    nonisolated func speechSynthesizer(_ synth: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        finished(synth)
    }
    nonisolated func speechSynthesizer(_ synth: AVSpeechSynthesizer, didCancel utterance: AVSpeechUtterance) {
        finished(synth)
    }
}
