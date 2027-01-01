import UIKit
import AVFoundation
import MediaPlayer

// WebKit owns the picture and sound while visible. Prepare just one local
// item ahead of time so locking the phone doesn't depend on JavaScript still
// running. A handle and a new token per play distinguish reused queue entries.
@MainActor
final class LocalSoundtrack {
    private var url = "", token = "", title = ""
    private var position = 0.0, reportedAt = 0.0, duration = 0.0
    private var rate: Float = 1, volume: Float = 1
    private var native = false, playing = false, ended = false, interrupted = false, failed = false
    private var preparation: Task<Void,Never>?
    private var access: TubeMovie.Stream?
    private var player: AVPlayer?
    private var status: NSKeyValueObservation?
    private var priorAudio: (AVAudioSession.Category,AVAudioSession.Mode,AVAudioSession.CategoryOptions)?
    private var commands = [(MPRemoteCommand,Any)]()
    private var observers = [NSObjectProtocol]()

    func update(_ body: [String:Any], url: String, token: String, movie: TubeMovie) {
        // In particular, ignore the pause caused by the handoff itself.
        guard !native, UIApplication.shared.applicationState == .active else { return }
        guard body["playing"] as? Bool == true, let position = body["position"] as? Double,
              position.isFinite, position >= 0, let rate = body["rate"] as? Double, (0.5...2).contains(rate),
              let volume = body["volume"] as? Double, volume > 0, volume <= 1 else {
            stop(url:url,token:token)
            return
        }
        if self.url != url || self.token != token {
            stop()
            self.url = url
            self.token = token
            self.title = String(((body["title"] as? String) ?? movie.url.lastPathComponent).prefix(180))
            prepare(movie)
        }
        self.position = position
        self.rate = Float(rate)
        self.volume = Float(volume)
        reportedAt = ProcessInfo.processInfo.systemUptime
    }

    private func prepare(_ movie: TubeMovie) {
        preparation = Task { [weak self] in
            do {
                let access = TubeMovie.Stream()
                let file = try await access.localURL(movie)
                let asset = AVURLAsset(url:file,options:[
                    AVURLAssetReferenceRestrictionsKey:AVAssetReferenceRestrictions.forbidAll.rawValue
                ])
                let audio = try await asset.loadTracks(withMediaType:.audio)
                guard !audio.isEmpty else { throw URLError(.cannotDecodeContentData) }
                let duration = try await asset.load(.duration)
                guard duration.seconds.isFinite, duration.seconds > 0 else { throw URLError(.cannotDecodeContentData) }
                guard let self, !Task.isCancelled else { return }
                self.access = access
                self.duration = duration.seconds
                let item = AVPlayerItem(asset:asset)
                let player = AVPlayer(playerItem:item)
                player.audiovisualBackgroundPlaybackPolicy = .continuesIfPossible
                self.player = player
                self.status = item.observe(\.status,options:[.initial,.new]) { [weak self,weak item] _,_ in
                    DispatchQueue.main.async {
                        guard let self, let item, self.player?.currentItem === item, item.status == .failed else { return }
                        self.finish(failed:true)
                    }
                }
                if self.native { self.start(player) }
            } catch {
                if !Task.isCancelled { self?.finish(failed:true) }
            }
        }
    }

    func background() -> [String:Any]? {
        guard !native, !token.isEmpty, !failed else { return nil }
        native = true
        playing = true
        let elapsed = ProcessInfo.processInfo.systemUptime - reportedAt
        position += min(1.5,max(0,elapsed)) * Double(rate)
        if let player { start(player) }
        return ["url":url,"token":token]
    }

    func foreground() -> [String:Any]? {
        guard native else { return nil }
        defer { stop() }
        return ["url":url,"token":token,"position":elapsed,"playing":playing,"ended":ended,"error":failed]
    }

    private var elapsed: Double {
        if let seconds = player?.currentTime().seconds, seconds.isFinite, seconds > 0 { return seconds }
        return position
    }

    private func start(_ player: AVPlayer) {
        guard position < duration else { finish(ended:true); return }
        let audio = AVAudioSession.sharedInstance()
        do {
            priorAudio = (audio.category,audio.mode,audio.categoryOptions)
            try audio.setCategory(.playback,mode:.default)
        } catch { finish(failed:true); return }
        player.volume = volume
        player.seek(to:CMTime(seconds:position,preferredTimescale:600),toleranceBefore:.zero,toleranceAfter:.zero)
        listen(player)
        play(true)
    }

    private func play(_ active: Bool) {
        guard let player else { return }
        interrupted = false
        playing = active
        if active {
            // A previous interruption may have deactivated the session even
            // when the next play command comes directly from the lock screen.
            do { try AVAudioSession.sharedInstance().setActive(true) }
            catch { finish(failed:true); return }
            player.playImmediately(atRate:rate)
        } else { player.pause() }
        MPNowPlayingInfoCenter.default().nowPlayingInfo = [
            MPMediaItemPropertyTitle:title,
            MPMediaItemPropertyPlaybackDuration:duration,
            MPNowPlayingInfoPropertyElapsedPlaybackTime:elapsed,
            MPNowPlayingInfoPropertyPlaybackRate:active ? rate : 0
        ]
    }

    private func listen(_ player: AVPlayer) {
        // Discard events queued for a previous track, including a second
        // handoff of the same file after the app has returned to WebKit.
        func command(_ command: MPRemoteCommand, _ action: @escaping (LocalSoundtrack) -> Void) {
            command.isEnabled = true
            let handle = command.addTarget { [weak self,weak player] _ in
                DispatchQueue.main.async {
                    guard let self, let player, self.player === player else { return }
                    action(self)
                }
                return .success
            }
            commands.append((command,handle))
        }
        let remote = MPRemoteCommandCenter.shared()
        command(remote.playCommand) { $0.play(true) }
        command(remote.pauseCommand) { $0.play(false) }
        command(remote.togglePlayPauseCommand) { $0.play(!$0.playing) }

        func watch(_ name: Notification.Name, _ object: AnyObject?, _ action: @escaping (LocalSoundtrack,Notification) -> Void) {
            let handle = NotificationCenter.default.addObserver(forName:name,object:object,queue:.main) {
                [weak self,weak player] note in
                DispatchQueue.main.async {
                    guard let self, let player, self.player === player else { return }
                    action(self,note)
                }
            }
            observers.append(handle)
        }
        watch(AVPlayerItem.didPlayToEndTimeNotification,player.currentItem) { owner,_ in owner.finish(ended:true) }
        watch(AVPlayerItem.failedToPlayToEndTimeNotification,player.currentItem) { owner,_ in owner.finish(failed:true) }
        let audio = AVAudioSession.sharedInstance()
        watch(AVAudioSession.mediaServicesWereResetNotification,audio) { owner,_ in owner.finish(failed:true) }
        watch(AVAudioSession.routeChangeNotification,audio) { owner,note in
            if note.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt == AVAudioSession.RouteChangeReason.oldDeviceUnavailable.rawValue {
                owner.play(false)
            }
        }
        watch(AVAudioSession.interruptionNotification,audio) { owner,note in
            guard let raw = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt else { return }
            if raw == AVAudioSession.InterruptionType.began.rawValue {
                let resume = owner.playing
                owner.play(false)
                owner.interrupted = resume
            } else if owner.interrupted {
                let options = note.userInfo?[AVAudioSessionInterruptionOptionKey] as? UInt ?? 0
                owner.interrupted = false
                if AVAudioSession.InterruptionOptions(rawValue:options).contains(.shouldResume) { owner.play(true) }
            }
        }
    }

    func stop(url: String? = nil, token: String? = nil) {
        guard url == nil || url == self.url, token == nil || token == self.token else { return }
        native = false
        finish()
    }

    // Keep just the terminal state until the next foreground notification.
    private func finish(ended: Bool = false, failed: Bool = false) {
        position = ended ? duration : elapsed
        playing = false
        interrupted = false
        self.ended = ended
        self.failed = failed
        if !native && !failed { token = ""; url = "" }
        preparation?.cancel()
        preparation = nil
        status?.invalidate()
        status = nil
        for (command,handle) in commands { command.removeTarget(handle) }
        commands.removeAll()
        for observer in observers { NotificationCenter.default.removeObserver(observer) }
        observers.removeAll()
        player?.pause()
        player?.replaceCurrentItem(with:nil)
        player = nil
        access = nil
        guard let prior = priorAudio else { return }
        priorAudio = nil
        MPNowPlayingInfoCenter.default().nowPlayingInfo = nil
        let audio = AVAudioSession.sharedInstance()
        try? audio.setActive(false,options:.notifyOthersOnDeactivation)
        try? audio.setCategory(prior.0,mode:prior.1,options:prior.2)
    }
}
