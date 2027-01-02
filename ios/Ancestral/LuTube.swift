import UIKit
import WebKit
import AVKit
import AVFoundation
import UniformTypeIdentifiers

// Both the phone app and the separate iPad/iPhone app use this controller.
// Only the bundled catalog can supply IDs. No request can pass a URL or path.
private enum LuCatalog {
    static let folder = Bundle.main.bundleURL.appendingPathComponent("Homestead/lutube", isDirectory:true)
    static let home = folder.appendingPathComponent("index.html")
    private struct Row: Decodable { let id: String }
    static let ids: Set<String> = {
        guard let data = try? Data(contentsOf:folder.appendingPathComponent("catalog.json")),
              let rows = try? JSONDecoder().decode([Row].self,from:data) else { return [] }
        let valid = rows.map(\.id).filter { $0.range(of:#"\A[A-Za-z0-9_-]{11}\z"#,options:.regularExpression) != nil }
        return Set(valid)
    }()
}

private struct LuError: LocalizedError {
    let reason: String
    init(_ reason: String) { self.reason = reason }
    var errorDescription: String? { reason }
}

// A movie keeps its own folder grant when a parent changes the destination.
private final class LuLocation {
    let folder: URL
    private let scoped: Bool
    init(_ bookmark: Data?) throws {
        if let bookmark {
            var stale = false
            guard let url = try? URL(resolvingBookmarkData:bookmark,options:[],relativeTo:nil,
                                     bookmarkDataIsStale:&stale), url.isFileURL,
                  url.startAccessingSecurityScopedResource() else {
                throw LuError("Choose your folder again in Files.")
            }
            folder = url
            scoped = true
        } else {
            folder = URL.documentsDirectory.appendingPathComponent("Movies/LuTube",isDirectory:true)
            scoped = false
        }
    }
    deinit { if scoped { folder.stopAccessingSecurityScopedResource() } }
}

private struct LuSaved: Codable {
    let bookmark: Data?
    let name: String
    let bytes: Int
    func open() throws -> (LuLocation,URL) {
        let access = try LuLocation(bookmark)
        let url = access.folder.appendingPathComponent(name)
        let keys: Set<URLResourceKey> = [.isRegularFileKey,.isSymbolicLinkKey,.fileSizeKey,.ubiquitousItemDownloadingStatusKey]
        let info = try url.resourceValues(forKeys:keys)
        guard info.isRegularFile == true, info.isSymbolicLink != true, bytes > 0, info.fileSize == bytes,
              info.ubiquitousItemDownloadingStatus != .notDownloaded else {
            throw LuError("This video is no longer on this device.")
        }
        return (access,url)
    }
}

private struct LuJob: Codable {
    let id: String
    let bookmark: Data?
    static let staging = FileManager.default.temporaryDirectory.appendingPathComponent("LuTube",isDirectory:true)

    // Run on a worker. The Python bridge wants one call at a time. Each clip
    // gets independent staging, with the final MP4 published only on success.
    func run(progress: @escaping @Sendable (Int) -> Void) async throws -> LuSaved {
        guard LuCatalog.ids.contains(id) else { throw LuError("This video isn't on the list.") }
        let files = FileManager.default
        let temp = Self.staging.appendingPathComponent(UUID().uuidString,isDirectory:true)
        try files.createDirectory(at:temp,withIntermediateDirectories:true)
        defer { try? files.removeItem(at:temp) }
        let target = try LuLocation(bookmark)
        defer { withExtendedLifetime(target) {} }
        if bookmark == nil {
            try files.createDirectory(at:target.folder,withIntermediateDirectories:true)
        }
        // Prefer a single compatible stream for quick offline saves.
        let result = YTDLFetch("https://www.youtube.com/watch?v=" + id,temp.path,"video") { value, _ in
            if value.isFinite && value >= 0 { progress(Int(min(value,1) * 96)) }
            return !Task.isCancelled
        }
        try Task.checkCancellation()
        if let error = result["error"] {
            if error.localizedCaseInsensitiveContains("no space") {
                throw LuError("Free up some space, then try again.")
            }
            throw LuError("Couldn't save this video. Check the connection or try another.")
        }
        func checked(_ path: String?) throws -> URL {
            guard let path else { throw LuError("No video was returned.") }
            let url = URL(fileURLWithPath:path).resolvingSymlinksInPath()
            let info = try url.resourceValues(forKeys:[.isRegularFileKey,.fileSizeKey])
            guard url.deletingLastPathComponent().path == temp.resolvingSymlinksInPath().path,
                  info.isRegularFile == true, (info.fileSize ?? 0) > 0 else { throw LuError("Incomplete download.") }
            return url
        }
        var file = try checked(result["file"])
        if let audio = result["audio"] {
            let output = temp.appendingPathComponent("combined.mp4")
            try await Self.combine(video:file,audio:checked(audio),to:output)
            file = try checked(output.path)
        }
        progress(98)
        return try await publish(file,to:target)
    }

    // The picker supplies a local document, never a path from JavaScript.
    // Stage a copy under our own name. Never move or edit the selected file.
    func copyMovie(from source: URL) async throws -> LuSaved {
        guard LuCatalog.ids.contains(id), source.isFileURL, source.pathExtension.lowercased() == "mp4" else {
            throw LuError("Choose an MP4 from Files.")
        }
        let files = FileManager.default
        let temp = Self.staging.appendingPathComponent(UUID().uuidString,isDirectory:true)
        try files.createDirectory(at:temp,withIntermediateDirectories:true)
        defer { try? files.removeItem(at:temp) }
        let copy = temp.appendingPathComponent("movie.mp4")
        var issue: NSError?
        var staged: Result<Void,Error>?
        NSFileCoordinator().coordinate(readingItemAt:source,options:[],error:&issue) { url in
            staged = Result {
                let attrs = try url.resourceValues(forKeys:[.isRegularFileKey,.isSymbolicLinkKey,.fileSizeKey])
                guard url.isFileURL, attrs.isRegularFile == true, attrs.isSymbolicLink != true,
                      (attrs.fileSize ?? 0) > 12 else { throw LuError("Choose a local MP4 video.") }
                try files.copyItem(at:url,to:copy)
            }
        }
        if let issue { throw issue }
        guard let staged else { throw LuError("Give LuTube access to this movie in Files.") }
        try staged.get()
        let file = try FileHandle(forReadingFrom:copy)
        defer { try? file.close() }
        guard let header = try file.read(upToCount:12), header.count == 12,
              header.subdata(in:4..<8) == Data("ftyp".utf8) else { throw LuError("Choose an MP4 movie.") }
        let target = try LuLocation(bookmark)
        if bookmark == nil { try files.createDirectory(at:target.folder,withIntermediateDirectories:true) }
        return try await publish(copy,to:target)
    }

    private func publish(_ file: URL, to target: LuLocation) async throws -> LuSaved {
        defer { withExtendedLifetime(target) {} }
        let files = FileManager.default
        let clip = AVURLAsset(url:file)
        guard file.pathExtension == "mp4", try await clip.load(.isPlayable),
              try await clip.loadTracks(withMediaType:.video).first != nil,
              try await clip.loadTracks(withMediaType:.audio).first != nil,
              let bytes = try file.resourceValues(forKeys:[.fileSizeKey]).fileSize else {
            throw LuError("This video can't play here. Try another.")
        }
        try Task.checkCancellation()
        var issue: NSError?
        var saved: Result<LuSaved, Error>?
        NSFileCoordinator().coordinate(writingItemAt:target.folder,options:[],error:&issue) { folder in
            saved = Result {
                let base = "LuTube-" + id
                var name = base + ".mp4"
                if files.fileExists(atPath:folder.appendingPathComponent(name).path) {
                    name = base + "-" + UUID().uuidString + ".mp4"
                }
                let destination = folder.appendingPathComponent(name)
                // Cross-volume providers may copy on move. Keep incomplete
                // data under a temporary name until it is safely on disk.
                let part = folder.appendingPathComponent(UUID().uuidString + ".part")
                defer { try? files.removeItem(at:part) }
                try files.moveItem(at:file,to:part)
                try files.moveItem(at:part,to:destination)
                return LuSaved(bookmark:bookmark,name:name,bytes:bytes)
            }
        }
        if let issue { throw issue }
        guard let saved else { throw LuError("Choose a writable folder.") }
        return try saved.get()
    }

    // AVFoundation passthrough for separate tracks, mirroring TubeTransfer.
    static func combine(video: URL, audio: URL, to output: URL) async throws {
        let composition = AVMutableComposition()
        for (url, type) in [(video, AVMediaType.video), (audio, AVMediaType.audio)] {
            try Task.checkCancellation()
            let asset = AVURLAsset(url: url)
            guard let source = try await asset.loadTracks(withMediaType: type).first,
                  let destination = composition.addMutableTrack(withMediaType: type,
                      preferredTrackID: kCMPersistentTrackID_Invalid) else {
                throw LuError("This stream couldn’t be combined.")
            }
            let range = try await source.load(.timeRange)
            try destination.insertTimeRange(range, of: source, at: .zero)
            if type == .video { destination.preferredTransform = try await source.load(.preferredTransform) }
        }
        guard let session = AVAssetExportSession(asset: composition, presetName: AVAssetExportPresetPassthrough),
              session.supportedFileTypes.contains(.mp4) else {
            throw LuError("These streams don’t support MP4.")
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
                throw session.error ?? LuError("Couldn’t combine the audio and video.")
            }
        }
    }
}

// Owned by the process rather than the screen, so closing LuTube in Ancestral
// leaves pending jobs intact. An interrupted job restarts on the next launch.
@MainActor
private final class LuDownloads {
    static let shared = LuDownloads()
    private struct Store: Codable {
        var bookmark: Data?
        var label = "Movies/LuTube"
        var pending: [LuJob] = []
        var saved: [String:LuSaved] = [:]
    }
    private let key = "lutube.transfers.v1"
    private var store = Store()
    private var running = false
    private var importing = Set<String>()
    private var items: [String:[String:Any]] = [:]
    private var wasIdleDisabled = false
    weak var screen: LuTubeViewController?

    private init() {
        if let data = UserDefaults.standard.data(forKey:key),
           let restored = try? JSONDecoder().decode(Store.self,from:data) {
            store = restored
        }
        try? FileManager.default.removeItem(at:LuJob.staging)
        store.saved = store.saved.filter { LuCatalog.ids.contains($0.key) }
        let complete = store.saved
        store.pending.removeAll { !LuCatalog.ids.contains($0.id) || complete[$0.id] != nil }
        for job in store.pending { items[job.id] = ["status":"queued"] }
        pump()
    }

    func refresh() {
        emit()
        let saved = store.saved
        Task.detached(priority:.userInitiated) {
            let results = saved.mapValues { (try? $0.open()) != nil }
            await self.checked(saved,results)
        }
    }

    private func checked(_ saved: [String:LuSaved], _ results: [String:Bool]) {
        for (id, ready) in results where store.saved[id]?.name == saved[id]?.name {
            if ready { items[id] = ["status":"ready","progress":100] }
            else { items[id] = ["status":"failed","error":"Missing from this device. Download again."] }
        }
        emit()
    }

    func open(_ id: String) -> (LuLocation,URL)? {
        guard let movie = store.saved[id], let result = try? movie.open() else {
            if store.saved[id] != nil {
                items[id] = ["status":"failed","error":"Check the saved folder or download again."]
                emit()
            }
            return nil
        }
        return result
    }

    private func persist() {
        if let data = try? JSONEncoder().encode(store) { UserDefaults.standard.set(data,forKey:key) }
        emit()
    }

    private func emit() { screen?.render(items:items,folder:store.label) }

    func choose(_ url: URL?) throws {
        if let url {
            guard url.isFileURL, url.startAccessingSecurityScopedResource() else {
                throw LuError("Allow access to this folder in Files.")
            }
            defer { url.stopAccessingSecurityScopedResource() }
            let info = try url.resourceValues(forKeys:[.isDirectoryKey,.isWritableKey])
            guard info.isDirectory == true, info.isWritable != false else { throw LuError("Choose a writable folder.") }
            store.bookmark = try url.bookmarkData(options:.minimalBookmark,includingResourceValuesForKeys:nil,relativeTo:nil)
            store.label = url.lastPathComponent
        } else {
            store.bookmark = nil
            store.label = "Movies/LuTube"
        }
        persist()
        refresh()
    }

    func canSave(_ id: String) -> Bool {
        LuCatalog.ids.contains(id) && !importing.contains(id) &&
        !store.pending.contains(where:{ $0.id == id }) && (items[id]?["status"] as? String) != "ready"
    }

    func importMovie(_ id: String, from source: URL) {
        guard canSave(id), source.isFileURL else { return }
        if open(id) != nil { items[id] = ["status":"ready","progress":100]; emit(); return }
        let job = LuJob(id:id,bookmark:store.bookmark)
        let scoped = source.startAccessingSecurityScopedResource()
        importing.insert(id)
        store.saved.removeValue(forKey:id)
        items[id] = ["status":"downloading","progress":0]
        emit()
        Task {
            defer {
                if scoped { source.stopAccessingSecurityScopedResource() }
                importing.remove(id)
                persist()
            }
            do {
                let movie = try await job.copyMovie(from:source)
                store.saved[id] = movie
                items[id] = ["status":"ready","progress":100]
            } catch {
                items[id] = ["status":"failed","error":error.localizedDescription]
            }
        }
    }

    func enqueue(_ id: String) {
        guard canSave(id) else { emit(); return }
        if open(id) != nil { items[id] = ["status":"ready","progress":100]; emit(); return }
        store.saved.removeValue(forKey:id)
        items[id] = ["status":"queued","progress":0]
        store.pending.append(LuJob(id:id,bookmark:store.bookmark))
        persist()
        pump()
    }

    private func pump() {
        guard !running, let job = store.pending.first else { return }
        running = true
        let app = UIApplication.shared
        wasIdleDisabled = app.isIdleTimerDisabled
        app.isIdleTimerDisabled = true
        items[job.id] = ["status":"downloading","progress":0]
        emit()
        Task {
            do {
                let file = try await job.run { percent in
                    Task { @MainActor in
                        guard self.store.pending.first?.id == job.id else { return }
                        let before = self.items[job.id]?["progress"] as? Int ?? 0
                        guard percent > before else { return }
                        self.items[job.id] = ["status":"downloading","progress":percent]
                        self.emit()
                    }
                }
                store.saved[job.id] = file
                items[job.id] = ["status":"ready","progress":100]
            } catch {
                items[job.id] = ["status":"failed","error":error.localizedDescription]
            }
            store.pending.removeFirst()
            running = false
            app.isIdleTimerDisabled = wasIdleDisabled
            persist()
            pump()
        }
    }
}

// The catalog and the embedded player have different web views, stores, and
// navigation policies. No script message handler is installed on the player.
@MainActor
private final class LuMessages: NSObject, WKScriptMessageHandler {
    weak var target: LuTubeViewController?
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        target?.receive(message)
    }
}

@MainActor
final class LuTubeViewController: UIViewController, WKNavigationDelegate, UIDocumentPickerDelegate {
    private let downloads = LuDownloads.shared
    private let voice = AVSpeechSynthesizer()
    private var catalog: WKWebView!
    private var remote: WKWebView?
    private var player: AVPlayerViewController?
    private var location: LuLocation?
    private var ended: NSObjectProtocol?
    private var failed: NSObjectProtocol?
    private var embedded: Bool { presentingViewController != nil }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black
        let config = WKWebViewConfiguration()
        let messages = LuMessages()
        messages.target = self
        config.userContentController.add(messages,name:"LuTubeNative")
        catalog = WKWebView(frame:.zero,configuration:config)
        attach(catalog)
        downloads.screen = self
        catalog.loadFileURL(LuCatalog.home,allowingReadAccessTo:LuCatalog.folder)
    }

    private func attach(_ web: WKWebView) {
        web.navigationDelegate = self
        web.allowsLinkPreview = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        let area = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo:area.topAnchor),web.bottomAnchor.constraint(equalTo:area.bottomAnchor),
            web.leadingAnchor.constraint(equalTo:area.leadingAnchor),web.trailingAnchor.constraint(equalTo:area.trailingAnchor)
        ])
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        if player != nil && presentedViewController == nil { finishedMovie() }
        downloads.refresh()
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        if webView === remote { endStream(error:true) }
        if webView === catalog { catalog.loadFileURL(LuCatalog.home,allowingReadAccessTo:LuCatalog.folder) }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        if webView === catalog { downloads.refresh() }
    }

    private var importingID: String?
    private var streamingID: String?
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let frame = action.targetFrame, let url = action.request.url else { decisionHandler(.cancel); return }
        if webView === catalog {
            let local = frame.isMainFrame && url.isFileURL && url.standardizedFileURL.path == LuCatalog.home.standardizedFileURL.path
            decisionHandler(local ? .allow : .cancel)
            return
        }
        guard webView === remote, let id = streamingID else { decisionHandler(.cancel); return }
        if url.scheme == "lutube", frame.isMainFrame {
            decisionHandler(.cancel)
            endStream(error:url.host != "end")
            return
        }
        let base = frame.isMainFrame && (url.absoluteString == identity || url.absoluteString == "about:blank")
        let clip = !frame.isMainFrame && url.scheme == "https" && url.host == "www.youtube-nocookie.com" && url.path == "/embed/" + id
        decisionHandler(base || clip ? .allow : .cancel)
    }

    private var identity: String { "https://" + (Bundle.main.bundleIdentifier ?? "org.rootenterprise.lutube").lowercased() + "/" }

    fileprivate func render(items: [String:[String:Any]], folder: String) {
        let data: [String:Any] = ["folder":folder,"items":items,"embedded":embedded]
        catalog.callAsyncJavaScript("window.luState?.(state)",arguments:["state":data],in:nil,in:.page,completionHandler:nil)
    }

    fileprivate func receive(_ message: WKScriptMessage) {
        guard message.webView === catalog, message.frameInfo.isMainFrame,
              let url = message.frameInfo.request.url, url.isFileURL,
              url.standardizedFileURL.path == LuCatalog.home.standardizedFileURL.path,
              let body = message.body as? String, body.utf8.count < 4096,
              let request = try? JSONSerialization.jsonObject(with:Data(body.utf8)) as? [String:Any],
              let action = request["action"] as? String else { return }
        if action == "state" { downloads.refresh(); return }
        guard presentedViewController == nil, remote == nil else { return }
        let id = request["id"] as? String ?? ""
        switch action {
        case "close":
            voice.stopSpeaking(at:.immediate)
            if embedded { dismiss(animated:true) }
        case "speak":
            guard let text = request["text"] as? String, text.count <= 240 else { return }
            voice.stopSpeaking(at:.immediate)
            let line = AVSpeechUtterance(string:text)
            line.voice = AVSpeechSynthesisVoice(language:"en-US")
            line.rate = 0.46
            voice.speak(line)
        case "import" where downloads.canSave(id):
            importingID = id
            let picker = UIDocumentPickerViewController(forOpeningContentTypes:[.mpeg4Movie],asCopy:false)
            picker.delegate = self
            present(picker,animated:true)
        case "folder":
            importingID = nil
            let picker = UIDocumentPickerViewController(forOpeningContentTypes:[.folder],asCopy:false)
            picker.delegate = self
            present(picker,animated:true)
        case "reset": try? downloads.choose(nil)
        case "download" where LuCatalog.ids.contains(id): downloads.enqueue(id)
        case "play" where LuCatalog.ids.contains(id): play(id)
        case "stream" where LuCatalog.ids.contains(id): stream(id)
        default: break
        }
    }

    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
        importingID = nil
        downloads.refresh()
    }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        defer { importingID = nil }
        guard let url = urls.first else { return }
        if let id = importingID {
            downloads.importMovie(id,from:url)
        } else {
            do { try downloads.choose(url) } catch { notice(error.localizedDescription) }
        }
    }

    private func notice(_ message: String) {
        let warning = UIAlertController(title:"LuTube",message:message,preferredStyle:.alert)
        warning.addAction(UIAlertAction(title:"OK",style:.default))
        present(warning,animated:true)
    }

    private func play(_ id: String) {
        guard let (access,url) = downloads.open(id) else {
            notice("This video is missing. Download it again while online.")
            return
        }
        voice.stopSpeaking(at:.immediate)
        location = access
        let movie = AVPlayerItem(url:url)
        let sheet = AVPlayerViewController()
        sheet.player = AVPlayer(playerItem:movie)
        sheet.allowsPictureInPicturePlayback = false
        sheet.modalPresentationStyle = .fullScreen
        player = sheet
        ended = NotificationCenter.default.addObserver(forName:.AVPlayerItemDidPlayToEndTime,object:movie,queue:.main) { [weak self] _ in
            Task { @MainActor in self?.player?.dismiss(animated:true) }
        }
        failed = NotificationCenter.default.addObserver(forName:.AVPlayerItemFailedToPlayToEndTime,object:movie,queue:.main) { [weak self] _ in
            Task { @MainActor in
                self?.player?.dismiss(animated:true) { self?.notice("This file can't play. Check the saved folder.") }
            }
        }
        present(sheet,animated:true) { sheet.player?.play() }
    }

    private func finishedMovie() {
        player?.player?.pause()
        player?.player = nil
        player = nil
        location = nil
        if let ended { NotificationCenter.default.removeObserver(ended) }
        if let failed { NotificationCenter.default.removeObserver(failed) }
        ended = nil
        failed = nil
        catalog.evaluateJavaScript("window.luEnd?.()",completionHandler:nil)
    }

    private func stream(_ id: String) {
        guard let template = try? String(contentsOf:LuCatalog.folder.appendingPathComponent("player.html"),encoding:.utf8)
        else { notice("The online player isn't available."); return }
        voice.stopSpeaking(at:.immediate)
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .nonPersistent()
        config.allowsInlineMediaPlayback = true
        config.allowsPictureInPictureMediaPlayback = false
        config.mediaTypesRequiringUserActionForPlayback = []
        let web = WKWebView(frame:.zero,configuration:config)
        streamingID = id
        remote = web
        catalog.isHidden = true
        attach(web)
        web.loadHTMLString(template.replacingOccurrences(of:"__VIDEO_ID__",with:id),baseURL:URL(string:identity))
    }

    private func endStream(error: Bool) {
        remote?.pauseAllMediaPlayback(completionHandler:nil)
        remote?.stopLoading()
        remote?.removeFromSuperview()
        remote = nil
        streamingID = nil
        catalog.isHidden = false
        if error { notice("This video couldn't play online. Check your connection or try another.") }
        else { catalog.evaluateJavaScript("window.luEnd?.()",completionHandler:nil) }
    }
}
