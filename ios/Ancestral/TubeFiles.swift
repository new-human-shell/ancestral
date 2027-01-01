import UIKit
import UniformTypeIdentifiers
import AVFoundation

private struct TubeFailure: LocalizedError {
    let message: String
    init(_ message: String) { self.message = message }
    var errorDescription: String? { message }
}

// Keep Files bookmarks and paths on this device. Only a display label and
// random handle cross the bridge. The system picker grants each new location.
@MainActor
final class TubeFiles: NSObject, UIDocumentPickerDelegate {
    private typealias Reply = ([String:Any]) -> Void
    private var picking: Reply?
    private let settings = "tubes.folders.v1"
    private var folders: [String:[String:Any]] {
        get { UserDefaults.standard.dictionary(forKey:settings) as? [String:[String:Any]] ?? [:] }
        set { UserDefaults.standard.set(newValue, forKey:settings) }
    }
    private var task: Task<Void,Never>?
    private var transfer: UUID?
    private var state: [String:Any] = [
        "busy":false, "done":false, "error":false, "message":"", "percent":-1, "name":"", "source":""
    ]

    func request(_ raw: String, from host: UIViewController, reply: @escaping ([String:Any]) -> Void) {
        guard raw.utf8.count < 4096,
              let body = try? JSONSerialization.jsonObject(with:Data(raw.utf8)) as? [String:Any],
              let id = body["id"] as? String, let op = body["op"] as? String else { return }
        let send: Reply = { fields in
            var result = fields
            result["id"] = id
            reply(result)
        }
        switch op {
        case "folders":
            let saved = folders.compactMap { (key, row) -> [String:String]? in
                guard let label = row["label"] as? String else { return nil }
                return ["key":key, "label":label]
            }.sorted { ($0["label"] ?? "") < ($1["label"] ?? "") }
            send(["folders":[["key":"downloads", "label":"Downloads"]] + saved, "browse":false])
        case "pick":
            guard picking == nil, host.presentedViewController == nil, UIApplication.shared.applicationState == .active
            else { send(["error":"Close the other window and try again."]); return }
            picking = send
            let picker = UIDocumentPickerViewController(forOpeningContentTypes:[.folder], asCopy:false)
            picker.allowsMultipleSelection = false
            picker.delegate = self
            host.present(picker, animated:true)
        case "start":
            guard task == nil else { send(["error":"Finish the current download first."]); return }
            guard UIApplication.shared.applicationState == .active,
                  let source = body["source"] as? String,
                  source.range(of:#"\A[A-Za-z0-9_-]{11}\z"#, options:.regularExpression) != nil,
                  let format = body["format"] as? String, ["mp3", "mp4"].contains(format),
                  let name = body["name"] as? String, name.utf8.count <= 184, !name.hasPrefix("."),
                  name.hasSuffix("." + format), name == (name as NSString).lastPathComponent,
                  name.rangeOfCharacter(from:CharacterSet(charactersIn:"/:\\").union(.controlCharacters)) == nil,
                  let folder = body["folder"] as? String
            else { send(["error":"Check the file name and format."]); return }
            let bookmark = folders[folder]?["bookmark"] as? Data
            guard folder == "downloads" || bookmark != nil else {
                send(["error":"Choose this folder again in Files."]); return
            }
            start(source, format:format, name:name, bookmark:folder == "downloads" ? nil : bookmark)
            send(["state":state])
        case "state": send(["state":state])
        case "cancel":
            task?.cancel()
            if task != nil { state["message"] = "Canceling…" }
            send(["state":state])
        default: send(["error":"Unknown download request."])
        }
    }

    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
        picking?(["cancelled":true])
        picking = nil
    }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        defer { picking = nil }
        guard let url = urls.first, url.isFileURL, url.startAccessingSecurityScopedResource() else {
            picking?(["error":"Allow access to this folder in Files."]); return
        }
        defer { url.stopAccessingSecurityScopedResource() }
        do {
            let info = try url.resourceValues(forKeys:[.isDirectoryKey,.isWritableKey])
            guard info.isDirectory == true, info.isWritable != false else {
                picking?(["error":"Choose a folder you can write to."]); return
            }
            let data = try url.bookmarkData(options:.minimalBookmark, includingResourceValuesForKeys:nil, relativeTo:nil)
            var saved = folders
            // A repeated selection refreshes a grant without breaking the default.
            let key = saved.first { item in
                guard let old = item.value["bookmark"] as? Data else { return false }
                var stale = false
                let existing = try? URL(resolvingBookmarkData:old, options:[], relativeTo:nil, bookmarkDataIsStale:&stale)
                return existing?.standardizedFileURL == url.standardizedFileURL
            }?.key ?? UUID().uuidString
            saved[key] = ["bookmark":data, "label":url.lastPathComponent]
            folders = saved
            picking?(["folder":["key":key,"label":url.lastPathComponent]])
        } catch { picking?(["error":"Couldn’t remember this folder. Choose another in Files."]) }
    }

    private func start(_ source: String, format: String, name: String, bookmark: Data?) {
        let token = UUID()
        transfer = token
        state = ["busy":true, "done":false, "error":false, "message":"Finding media…",
                 "percent":-1, "name":name, "source":source]
        let app = UIApplication.shared
        let idle = app.isIdleTimerDisabled
        app.isIdleTimerDisabled = true
        let background = app.beginBackgroundTask(withName:"Tubes") { [weak self] in
            Task { @MainActor in
                guard let self, self.transfer == token else { return }
                self.task?.cancel()
            }
        }
        task = Task {
            defer {
                task = nil
                transfer = nil
                state["busy"] = false
                app.isIdleTimerDisabled = idle
                if background != .invalid { app.endBackgroundTask(background) }
            }
            do {
                let file = try await TubeTransfer.save(source, format:format, name:name, bookmark:bookmark) { [weak self] value, message in
                    Task { @MainActor in
                        guard let self, self.transfer == token, self.task?.isCancelled == false else { return }
                        self.state["percent"] = value.isFinite && value >= 0 ? Int(min(value, 1) * 100) : -1
                        self.state["message"] = message
                    }
                }
                state["name"] = file.lastPathComponent
                state["message"] = "Saved " + file.lastPathComponent
                state["done"] = true
                state["percent"] = 100
            } catch {
                state["error"] = true
                state["percent"] = -1
                state["message"] = Task.isCancelled ? "Download canceled." : error.localizedDescription
            }
        }
    }
}

// Adapted from native/ytdl-ios/Downloader.swift in thedynamiclinker.com.
// Run extraction, conversion and coordinated writes off the main actor.
private enum TubeTransfer {
    static func save(_ source: String, format: String, name: String, bookmark: Data?,
                     update: @escaping @Sendable (Double, String) -> Void) async throws -> URL {
        let files = FileManager.default
        let folder: URL
        if let bookmark {
            var stale = false
            guard let resolved = try? URL(resolvingBookmarkData:bookmark, options:[], relativeTo:nil,
                                          bookmarkDataIsStale:&stale),
                  resolved.isFileURL, resolved.startAccessingSecurityScopedResource()
            else { throw TubeFailure("Choose this folder again in Files.") }
            folder = resolved
        } else {
            folder = URL.documentsDirectory.appendingPathComponent("Downloads", isDirectory:true)
            try files.createDirectory(at:folder, withIntermediateDirectories:true)
        }
        defer { if bookmark != nil { folder.stopAccessingSecurityScopedResource() } }
        let directory = files.temporaryDirectory.appendingPathComponent("Tubes", isDirectory:true)
        if files.fileExists(atPath:directory.path) { try files.removeItem(at:directory) }
        try files.createDirectory(at:directory, withIntermediateDirectories:true)
        defer { try? files.removeItem(at:directory) }
        try Task.checkCancellation()
        let result = YTDLFetch("https://www.youtube.com/watch?v=" + source, directory.path,
                               format == "mp3" ? "mp3" : "best") { value, message in
            guard !Task.isCancelled else { return false }
            update(value, message)
            return true
        }
        try Task.checkCancellation()
        if result["error"] != nil {
            throw TubeFailure("Couldn’t download this recording. Check your connection or try another public video.")
        }
        func validated(_ path: String?) throws -> URL {
            guard let path else { throw TubeFailure("No playable file was returned.") }
            let url = URL(fileURLWithPath:path).resolvingSymlinksInPath()
            let attrs = try url.resourceValues(forKeys:[.isRegularFileKey,.fileSizeKey])
            guard url.deletingLastPathComponent().path == directory.resolvingSymlinksInPath().path,
                  attrs.isRegularFile == true, (attrs.fileSize ?? 0) > 0 else {
                throw TubeFailure("The download was incomplete.")
            }
            return url
        }
        var file = try validated(result["file"])
        if format == "mp3" {
            let output = directory.appendingPathComponent("converted.mp3")
            update(0, "Converting to MP3…")
            try await MP3.encode(from:file, to:output) { fraction in
                guard !Task.isCancelled else { return false }
                update(fraction, "Converting to MP3…")
                return true
            }
            file = try validated(output.path)
        } else if let second = result["audio"] {
            update(-1, "Combining video and audio…")
            let output = directory.appendingPathComponent("combined.mp4")
            try await combine(video:file, audio:validated(second), to:output)
            file = try validated(output.path)
        }
        try Task.checkCancellation()
        guard file.pathExtension == format else { throw TubeFailure("This recording isn’t available in that format.") }
        update(-1, "Saving…")
        if bookmark == nil { return try publish(file, name:name, to:folder) }
        var issue: NSError?
        var saved: Result<URL,Error>?
        NSFileCoordinator().coordinate(writingItemAt:folder, options:[], error:&issue) { destination in
            saved = Result { try publish(file, name:name, to:destination) }
        }
        if let issue { throw issue }
        guard let saved else { throw TubeFailure("Choose this folder again in Files.") }
        return try saved.get()
    }

    static func publish(_ source: URL, name: String, to folder: URL) throws -> URL {
        let base = folder.appendingPathComponent(name)
        for index in 1...10000 {
            try Task.checkCancellation()
            let target = index == 1 ? base : folder.appendingPathComponent(
                base.deletingPathExtension().lastPathComponent + " (\(index))." + base.pathExtension)
            // FileManager never overwrites an existing destination, including
            // a file added by Files between the name choice and the move.
            do {
                try FileManager.default.moveItem(at: source, to: target)
                return target
            } catch CocoaError.fileWriteFileExists { continue }
        }
        throw TubeFailure("Choose a different file name and try again.")
    }

    static func combine(video: URL, audio: URL, to output: URL) async throws {
        let composition = AVMutableComposition()
        for (url, type) in [(video, AVMediaType.video), (audio, AVMediaType.audio)] {
            try Task.checkCancellation()
            let asset = AVURLAsset(url: url)
            guard let source = try await asset.loadTracks(withMediaType: type).first,
                  let destination = composition.addMutableTrack(withMediaType: type,
                      preferredTrackID: kCMPersistentTrackID_Invalid) else {
                throw TubeFailure("This stream couldn’t be combined.")
            }
            let range = try await source.load(.timeRange)
            try destination.insertTimeRange(range, of: source, at: .zero)
            if type == .video { destination.preferredTransform = try await source.load(.preferredTransform) }
        }
        guard let session = AVAssetExportSession(asset: composition, presetName: AVAssetExportPresetPassthrough),
              session.supportedFileTypes.contains(.mp4) else {
            throw TubeFailure("These streams don’t support MP4.")
        }
        session.shouldOptimizeForNetworkUse = true
        if #available(iOS 18, *) {
            try await session.export(to: output, as: .mp4)
        } else {
            session.outputFileType = .mp4
            session.outputURL = output
            await withTaskCancellationHandler {
                await session.export()
            } onCancel: { session.cancelExport() }
            guard session.status == .completed else {
                throw session.error ?? TubeFailure("Couldn’t combine the audio and video.")
            }
        }
    }
}
