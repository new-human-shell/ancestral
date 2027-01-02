import UIKit
import WebKit
import Contacts
import ContactsUI
import MessageUI
import UniformTypeIdentifiers
import AVFoundation
import Speech
import Photos
import UserNotifications

@MainActor private final class LocalAssets: NSObject, WKURLSchemeHandler {
    private let tubes: TubeFiles
    init(tubes: TubeFiles) { self.tubes = tubes; super.init() }

    private struct Recording: Decodable {
        let sha256: String
        let size: Int
    }
    private lazy var recordings: [String:Recording] = {
        guard let manifest = Bundle.main.resourceURL?.appendingPathComponent("Homestead/six-music/remote.json"),
              let data = try? Data(contentsOf:manifest) else { return [:] }
        return (try? JSONDecoder().decode([String:Recording].self,from:data)) ?? [:]
    }()
    // No MP3s in the Ancestral download. Only accept these six trimmed tracks.
    private let concert: [String:Recording] = [
        "0.mp3": Recording(sha256:"dfc96118d95d50986ec39c85cc9ea5528c39d18ccf059832dbe1c0cd01f7725d",size:5462756),
        "1.mp3": Recording(sha256:"303064de457b38c62e1bb009db6943d7e94b48788a6a372f4b68614fba544dc2",size:7320284),
        "2.mp3": Recording(sha256:"daf87f5e14bd390dcac0c57ba1fd28201a43d7a0f102405a2b52a8f3af6ec907",size:7390460),
        "3.mp3": Recording(sha256:"0020db7cc170178f287c9755068893ea2fefd4a730029bf75afd9983109d1f8f",size:7887884),
        "4.mp3": Recording(sha256:"e1043144f64f422ddee28c6c2dd4226e55e1b2a7f391a9b105b4e9ece5320e83",size:10948172),
        "5.mp3": Recording(sha256:"ada57edba04f6bee18617d3bcc5c6a71d5ec7a4aa4b7a7be84092944038dca66",size:9338588),
    ]
    private var transfers: [String:Task<Data,Error>] = [:]

    // The Seoul preload and WebKit's first byte-range probe can arrive together.
    // Keep one transfer per recording even if the user changes screens.
    private func fetchConcert(_ name: String, _ track: Recording) async throws -> Data {
        if let transfer = transfers[name] { return try await transfer.value }
        let transfer = Task {
            try await HomesteadTransport.shared.recording(name, size:track.size, sha256:track.sha256)
        }
        transfers[name] = transfer
        defer { transfers.removeValue(forKey:name) }
        return try await transfer.value
    }

    private var pending: [ObjectIdentifier:Task<Void,Never>] = [:]

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, url.host == "homestead",
              let folder = Bundle.main.resourceURL?.appendingPathComponent("Homestead") else {
            task.didFailWithError(URLError(.badURL)); return
        }
        if url.path.hasPrefix("/tube-movies/") {
            guard ["GET","HEAD"].contains(task.request.httpMethod ?? ""),
                  url.absoluteString == "ancestral://homestead" + url.path, let file = tubes.playing[url.path]
            else { task.didFailWithError(URLError(.fileDoesNotExist)); return }
            stream(task,url,file)
            return
        }
        let path = url.path == "/" ? "index.html" : String(url.path.dropFirst())
        let types = ["js":"application/javascript","html":"text/html","css":"text/css","png":"image/png","webp":"image/webp","ttf":"font/ttf","woff":"font/woff","opus":"audio/ogg","mp3":"audio/mpeg","json":"application/json"]
        let file = folder.appendingPathComponent(path)
        guard path.range(of:#"\A(?:(?:art/)?[A-Za-z0-9_.-]+\.(?:html|js|css|png)|art/(?:scarborough/)?[A-Za-z0-9_-]+\.webp|fonts/[A-Za-z0-9_-]+\.(?:ttf|woff)|six-music/[a-z]+(?:-[a-z]+)*\.opus|bts-score/[0-5]\.mp3|lutube/[A-Za-z0-9_.-]+\.(?:js|html|css|png|json|webp|mp3|woff|ttf|opus))\z"#,options:.regularExpression) != nil,
              let mime = types[file.pathExtension] else {
            task.didFailWithError(URLError(.fileDoesNotExist)); return
        }
        if !path.hasPrefix("bts-score/"), let bytes = try? Data(contentsOf:file) {
            respond(task,url,mime,bytes)
            return
        }
        let name = file.lastPathComponent
        let isConcert = path == "bts-score/" + name
        guard task.request.httpMethod == "GET", url.query == nil, url.fragment == nil,
              isConcert || path == "six-music/" + name,
              let track = (isConcert ? concert : recordings)[name] else {
            task.didFailWithError(URLError(.fileDoesNotExist)); return
        }
        // WebKit forbids callbacks after stop. Serialize completion and
        // cancellation on the main actor, including when the cache hits.
        let key = ObjectIdentifier(task)
        pending[key] = Task { @MainActor [weak self] in
            do {
                guard let self else { return }
                let bytes: Data
                if isConcert {
                    bytes = try await self.fetchConcert(name,track)
                } else {
                    bytes = try await HomesteadTransport.shared.recording(name, size:track.size, sha256:track.sha256)
                }
                guard self.pending.removeValue(forKey:key) != nil else { return }
                if isConcert { self.sendTrack(task,url,bytes) }
                else { self.respond(task,url,mime,bytes) }
            } catch {
                guard self?.pending.removeValue(forKey:key) != nil else { return }
                task.didFailWithError(error)
            }
        }
    }

    // WebKit probes the first two bytes, then seeks within the same source.
    // Concert tracks and local files share the same single-range HTTP rules.
    private func mediaResponse(_ task: WKURLSchemeTask, _ url: URL, mime: String, size: Int) -> Range<Int>? {
        var bytes = 0..<size, status = 200
        var headers = ["Content-Type":mime,"Accept-Ranges":"bytes","Cache-Control":"no-store",
                       "X-Content-Type-Options":"nosniff"]
        if let range = task.request.value(forHTTPHeaderField:"Range"), range.lowercased().hasPrefix("bytes=") {
            let pair = range.dropFirst(6).split(separator:"-",omittingEmptySubsequences:false)
            bytes = 0..<0
            if pair.count == 2 {
                if pair[0].isEmpty, let tail = Int(pair[1]), tail > 0 {
                    bytes = max(0,size-tail)..<size
                } else if let first = Int(pair[0]), first >= 0, first < size {
                    let last = pair[1].isEmpty ? size-1 : (Int(pair[1]) ?? -1)
                    if last >= first { bytes = first..<(min(size-1,last)+1) }
                }
            }
            status = bytes.isEmpty ? 416 : 206
            headers["Content-Range"] = bytes.isEmpty ? "bytes */\(size)" :
                "bytes \(bytes.lowerBound)-\(bytes.upperBound-1)/\(size)"
        }
        headers["Content-Length"] = String(bytes.count)
        guard let response = HTTPURLResponse(url:url,statusCode:status,httpVersion:"HTTP/1.1",headerFields:headers) else {
            task.didFailWithError(URLError(.badServerResponse)); return nil
        }
        task.didReceive(response)
        return task.request.httpMethod == "HEAD" ? 0..<0 : bytes
    }

    private func sendTrack(_ task: WKURLSchemeTask, _ url: URL, _ bytes: Data) {
        guard let span = mediaResponse(task,url,mime:"audio/mpeg",size:bytes.count) else { return }
        if !span.isEmpty { task.didReceive(bytes[span]) }
        task.didFinish()
    }

    private func stream(_ task: WKURLSchemeTask, _ url: URL, _ movie: TubeMovie) {
        guard let span = mediaResponse(task,url,mime:movie.mime,size:movie.size) else { return }
        guard !span.isEmpty else { task.didFinish(); return }
        let key = ObjectIdentifier(task)
        pending[key] = Task { @MainActor [weak self] in
            guard let self else { return }
            do {
                let reader = TubeMovie.Stream()
                try await reader.open(movie,offset:span.lowerBound)
                var remaining = span.count
                while remaining > 0 {
                    let data = try await reader.read(remaining)
                    guard self.pending[key] != nil else { return }
                    guard self.tubes.playing[url.path] != nil else { throw URLError(.cancelled) }
                    task.didReceive(data)
                    remaining -= data.count
                }
                guard self.pending.removeValue(forKey:key) != nil else { return }
                task.didFinish()
            } catch {
                guard self.pending.removeValue(forKey:key) != nil else { return }
                task.didFailWithError(URLError(.cannotOpenFile))
            }
        }
    }

    private func respond(_ task: WKURLSchemeTask, _ url: URL, _ mime: String, _ bytes: Data) {
        task.didReceive(URLResponse(url:url,mimeType:mime,expectedContentLength:bytes.count,
                                    textEncodingName:["png","webp","ttf","woff","opus"].contains(url.pathExtension) ? nil : "utf-8"))
        task.didReceive(bytes)
        task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {
        pending.removeValue(forKey:ObjectIdentifier(task))?.cancel()
    }
}

// Encode only the prompt or message body. Destinations and mail headers stay fixed.
private enum GPTDraft {
    private static let plain = CharacterSet(charactersIn:"abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_.!~*'()")
    static func chat(_ text:String, work:Bool = false) -> URL? {
        guard !text.isEmpty, text.utf16.count <= 8000,
              let encoded = text.addingPercentEncoding(withAllowedCharacters:plain) else { return nil }
        let link = "https://chatgpt.com/?prompt=" + encoded + (work ? "&surface=work" : "")
        return link.utf8.count <= 8000 ? URL(string:link) : nil
    }
    static func email(_ address:String, text:String) -> URL? {
        guard !text.isEmpty, text.utf16.count <= 64000, address.utf8.count <= 106, !address.contains(".."),
              address.range(of:#"\A[a-z0-9-](?:[a-z0-9.-]{0,28}[a-z0-9-])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)?dotmail\.com\z"#,options:.regularExpression) != nil,
              let body = text.addingPercentEncoding(withAllowedCharacters:plain) else { return nil }
        return URL(string:"mailto:\(address)?subject=Ancestral%20release&body=\(body)")
    }
}

private struct FamilyStore: Codable {
    var family: String
    var undo: String?
    static func location() throws -> URL {
        let app = try FileManager.default.url(for:.applicationSupportDirectory,in:.userDomainMask,appropriateFor:nil,create:true)
        let folder = app.appendingPathComponent("Ancestral",isDirectory:true)
        try FileManager.default.createDirectory(at:folder,withIntermediateDirectories:true)
        return folder.appendingPathComponent("family-store.json")
    }
    static func read() throws -> FamilyStore {
        let file = try location()
        guard FileManager.default.fileExists(atPath:file.path) else { return FamilyStore(family:"",undo:nil) }
        return try JSONDecoder().decode(FamilyStore.self,from:Data(contentsOf:file))
    }
    func save() throws {
        try JSONEncoder().encode(self).write(to:Self.location(),options:[.atomic,.completeFileProtectionUntilFirstUserAuthentication])
    }
    static func valid(_ raw: String) -> Bool {
        guard raw.utf8.count <= 8_000_000, let value = try? JSONSerialization.jsonObject(with:Data(raw.utf8)) as? [String:Any] else { return false }
        return value["version"] as? Int == 1 && value["members"] is [Any] && value["profile"] is [String:Any] && value["projects"] is [Any]
    }
}

final class HomesteadViewController: UIViewController, WKUIDelegate, WKNavigationDelegate, WKScriptMessageHandler, WKScriptMessageHandlerWithReply,
                                    UIDocumentPickerDelegate, CNContactPickerDelegate, MFMessageComposeViewControllerDelegate, MFMailComposeViewControllerDelegate {
    private var web: WKWebView!
    private var record: RecordPlayer?
    private let agent = Agent()
    private let tubeFiles = TubeFiles()
    private lazy var wobotReader = WobotReader { [weak self] id, speaking, warning in
        self?.call("window.dispatchEvent(new CustomEvent('wobot-speech',{detail:{id,speaking,warning}}))",
                   ["id":id, "speaking":speaking, "warning":warning])
    }
    private let inbox = Inbox()
    private var importing: String?
    private var temporaryExport: URL?
    private var clipStage = Data()
    private var speechID: String?
    private var speechEngine: AVAudioEngine?
    private var speechRequest: SFSpeechAudioBufferRecognitionRequest?
    private var speechTask: SFSpeechRecognitionTask?
    private var speechRecognizer: SFSpeechRecognizer?
    private var speechDeadline: Timer?
    private var priorAudio: (AVAudioSession.Category,AVAudioSession.Mode,AVAudioSession.CategoryOptions)?
    private var handoffSheet: UINavigationController?
    private var navigation: WKNavigation?
    private var startupTimer: Timer?
    private var retriedNavigation = false
    private var documentReady = false
    private var pendingBedtime = false
    private var pendingMail = false
    private var pendingFoosball: String?
    private var changingIcon = false
    private let currentVersion = Bundle.main.object(forInfoDictionaryKey:"CFBundleShortVersionString") as? String ?? ""
    private var openingRelease: Task<(String, URL?), Error>?
    private weak var releaseSender: WKWebView?
    private var requestingGrant = false
    private var bedtimeTask: Task<Void,Never>?
    private let retryButton = UIButton(type:.system)


    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red:0.20,green:0.30,blue:0.25,alpha:1)
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.allowsInlineMediaPlayback = true
        // Resolving a saved movie asynchronously outlasts a tap's activation.
        config.mediaTypesRequiringUserActionForPlayback = []
        config.setURLSchemeHandler(LocalAssets(tubes:tubeFiles),forURLScheme:"ancestral")
        config.userContentController.add(self,name:"homestead")
        config.userContentController.addScriptMessageHandler(self,contentWorld:.page,name:"gameIcon")
        guard let bridgeURL = Bundle.main.url(forResource:"Bridge",withExtension:"js"),
              let source = try? String(contentsOf:bridgeURL,encoding:.utf8) else {
            assertionFailure("Missing native homestead bridge"); return
        }
        config.userContentController.addUserScript(WKUserScript(source:source,injectionTime:.atDocumentStart,forMainFrameOnly:true))
        installWebView(config)
        NotificationCenter.default.addObserver(self,selector:#selector(speechBackground),
            name:UIApplication.didEnterBackgroundNotification,object:nil)
        var retryStyle = UIButton.Configuration.filled()
        retryStyle.title = "Try opening Ancestral again"
        retryStyle.baseBackgroundColor = UIColor(red:0.97,green:0.88,blue:0.68,alpha:1)
        retryStyle.baseForegroundColor = UIColor(red:0.06,green:0.28,blue:0.23,alpha:1)
        retryButton.configuration = retryStyle
        retryButton.isHidden = true
        retryButton.addTarget(self,action:#selector(retryFromButton),for:.touchUpInside)
        view.addSubview(retryButton)
        retryButton.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([retryButton.centerXAnchor.constraint(equalTo:view.centerXAnchor),
                                     retryButton.centerYAnchor.constraint(equalTo:view.centerYAnchor)])
    }

    private func installWebView(_ configuration: WKWebViewConfiguration) {
        inviteSearch?.cancel()
        inviteToken = nil
        stopRecord()
        if let previous = web {
            previous.navigationDelegate = nil
            previous.uiDelegate = nil
            previous.stopLoading()
            previous.removeFromSuperview()
        }
        web = WKWebView(frame:.zero,configuration:configuration)
        web.uiDelegate = self; web.navigationDelegate = self
        web.scrollView.contentInsetAdjustmentBehavior = .never
        view.insertSubview(web, at:0); web.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([web.topAnchor.constraint(equalTo:view.safeAreaLayoutGuide.topAnchor),
            web.bottomAnchor.constraint(equalTo:view.safeAreaLayoutGuide.bottomAnchor),
            web.leadingAnchor.constraint(equalTo:view.leadingAnchor),web.trailingAnchor.constraint(equalTo:view.trailingAnchor)])
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        if let web { record?.place(in:web) }
    }

    private func stopRecord(notify:Bool = false) {
        guard let player = record else { return }
        record = nil
        player.releasePlayer()
        if notify { call("window.dispatchEvent(new Event('record-closed'))",[:]) }
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        if web != nil && navigation == nil { loadHomestead() }
    }

    private func loadHomestead() {
        // Fetch the private catalog and validate the install manifest alongside
        // WebKit startup. iOS handles the package download after confirmation.
        openingRelease?.cancel()
        openingRelease = Task { @MainActor [currentVersion] in
            try await HomesteadTransport.shared.release(current:currentVersion)
        }
        tubeFiles.clearPlayback()
        documentReady = false
        retryButton.isHidden = true
        startupTimer?.invalidate()
        web.stopLoading()
        let address = URL(string:"ancestral://homestead/index.html")!
        let request = web.load(URLRequest(url:address))
        navigation = request
        // A cold WebKit process can stall before sending any delegate callback.
        startupTimer = Timer.scheduledTimer(withTimeInterval:15,repeats:false) { [weak self] _ in
            Task { @MainActor in
                guard let self, self.navigation === request, !self.documentReady else { return }
                if self.web.title == nil { self.recoverNavigation() }
                else { self.checkStartup(request) }
            }
        }
    }

    // Replace a stalled content view while retaining the local asset
    // handler, family bridge and data store. Retrying the same stalled
    // navigation can otherwise leave an empty view on a cold launch.
    private func restartContent() {
        wobotReader.stop()
        finishSpeech()
        navigation = nil
        installWebView(web.configuration)
        loadHomestead()
    }

    @objc private func retryFromButton() {
        retriedNavigation = false
        restartContent()
    }
    private func recoverNavigation() {
        wobotReader.stop()
        stopRecord()
        tubeFiles.clearPlayback()
        documentReady = false
        startupTimer?.invalidate()
        if !retriedNavigation {
            retriedNavigation = true
            restartContent()
        } else {
            // The recovery button is a separate failure screen. Never place
            // a native control on top of the game's interactive content.
            web.isHidden = true
            retryButton.isHidden = false
        }
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        if self.web === webView { recoverNavigation() }
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        if self.navigation === navigation && (error as NSError).code != NSURLErrorCancelled { recoverNavigation() }
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if self.navigation === navigation && (error as NSError).code != NSURLErrorCancelled { recoverNavigation() }
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard webView === web, self.navigation === navigation else { return }
        checkStartup(navigation)
    }

    // A new installation renders only the sign-in dialog. The game controls
    // do not exist until the player has finished verification.
    private static let startupCheck = "Boolean(window.FarmGame && document.querySelector('#farm-settings, nav [aria-current=page], body[data-invite-only] #modal[open] .little-life'))"
    private func checkStartup(_ navigation: WKNavigation?) {
        guard !documentReady else { return }
        web.evaluateJavaScript(Self.startupCheck) { [weak self] result, _ in
            guard let self, self.navigation === navigation, !self.documentReady else { return }
            if (result as? Bool) == true {
                self.documentReady = true
                self.web.isHidden = false
                // Activation can precede the initial load or a WebKit restart.
                self.setPorchActive(UIApplication.shared.applicationState == .active)
                if self.pendingBedtime { self.openBedtime() }
                if self.pendingMail { self.openMail() }
                if let invite = self.pendingFoosball { self.openFoosball(invite) }
                self.retriedNavigation = false
                self.retryButton.isHidden = true
                self.startupTimer?.invalidate()
            } else {
                self.recoverNavigation()
            }
        }
    }
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    func setPorchActive(_ active: Bool) {
        if !active && speechEngine != nil { finishSpeech() }
        if !active && wobotReader.speaking { wobotReader.stop() }
        guard documentReady else { return }
        if active {
            if let detail = tubeFiles.soundtrack.foreground() {
                call("window.dispatchEvent(new CustomEvent('soundtrack-state',{detail}))", ["detail":detail])
            }
            resumeSignIn()
            call("window.FarmSystem?.refresh?.()",[:])
        } else if let detail = tubeFiles.soundtrack.background() {
            call("window.dispatchEvent(new CustomEvent('soundtrack-pause',{detail}))", ["detail":detail])
        }
        call(active ? "window.FarmTogether?.foreground?.()" : "window.FarmTogether?.background?.()", [:])
    }

    func resumeSignIn() {
        guard documentReady else { return }
        call("window.FarmFamilyKeys?.resumeSignIn?.()", [:])
    }

    func openBedtime() {
        pendingBedtime = !documentReady
        if documentReady { call("window.showBedtimeTexts?.()",[:]) }
    }

    func openFoosball(_ id: String) {
        pendingFoosball = nil
        guard FoosballNotifications.current(id) else { return }
        if !documentReady { pendingFoosball = id; return }
        call("window.FarmFoosball?.openInvite(invite)",["invite":id])
    }

    func foosballChanged() {
        if documentReady { call("window.dispatchEvent(new Event('ancestral-foosball-change'))",[:]) }
    }

    func openMail() {
        pendingMail = !documentReady
        if documentReady { call("window.FarmMail?.open?.()",[:]) }
    }

    func mailChanged() {
        if documentReady { call("window.dispatchEvent(new Event('ancestral-mail-change'))",[:]) }
    }

    func whatChanged() {
        if documentReady { call("window.dispatchEvent(new Event('ancestral-what-alerts'))",[:]) }
    }

    private func local(_ frame: WKFrameInfo) -> Bool {
        frame.isMainFrame && frame.request.url?.scheme == "ancestral" && frame.request.url?.host == "homestead"
    }
    private static let btsIdeasSources: Set<String> = {
        guard let path = Bundle.main.resourceURL?.appendingPathComponent("Homestead/farm-bts-ideas-sources.js"),
              let data = try? Data(contentsOf:path) else { return [] }
        return (try? JSONDecoder().decode(Set<String>.self,from:data)) ?? []
    }()
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy)->Void) {
        let url = navigationAction.request.url
        decisionHandler(url?.scheme == "ancestral" && url?.host == "homestead" ? .allow : .cancel)
    }

    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt:String, defaultText:String?,
                 initiatedByFrame frame:WKFrameInfo, completionHandler:@escaping (String?)->Void) {
        guard local(frame), prompt == "ancestral-family-store", let raw = defaultText,
              let args = try? JSONSerialization.jsonObject(with:Data(raw.utf8)) as? [String], let op = args.first else {
            completionHandler(nil); return
        }
        if op == "wobotVoices", webView === web {
            guard args.count == 2, args[1].utf8.count <= 264000 else { completionHandler(nil); return }
            completionHandler(WobotReader.options(args[1]))
            return
        }
        if op == "foosballEnabled", webView === web {
            completionHandler(FoosballNotifications.enabled ? "true" : "false")
            return
        }
        if op == "mailEnabled", webView === web {
            completionHandler(MailNotifications.enabled ? "true" : "false")
            return
        }
        if op == "whatEnabled", args.count == 2, webView === web {
            completionHandler(WhatNotifications.matches(args[1]) ? "true" : "false")
            return
        }
        if op == "spaceReceipt", webView === web {
            completionHandler(SpaceTimeReceipt.verify(args) ? "true" : "false")
            return
        }
        // Keep device sign-in in the local Keychain, independent of saved
        // families and WebKit storage. Only the bundled game has this bridge.
        if (op == "playerRead" || op == "playerWrite"), webView === web,
           args.count >= 2, ["session", "pending", "legacy"].contains(args[1]) {
            let name = "ancestral.player.v1." + args[1]
            do {
                if op == "playerRead", args.count == 2 {
                    // nil means retry after unlock. Only a successful lookup
                    // with no matching item should return the empty string.
                    guard UIApplication.shared.isProtectedDataAvailable else { completionHandler(nil); return }
                    let record = try Secrets.get(name) ?? ""
                    let data = try JSONSerialization.data(withJSONObject:record,options:.fragmentsAllowed)
                    completionHandler(String(decoding:data,as:UTF8.self))
                } else if op == "playerWrite", args.count == 3, args[2].utf8.count <= 8192 {
                    let record = args[2]
                    if record.isEmpty { try Secrets.remove(name) }
                    else {
                        guard let object = try JSONSerialization.jsonObject(with:Data(record.utf8)) as? [String:Any],
                              let key = object["key"] as? String,
                              key.range(of:"^[a-f0-9]{64}$", options:.regularExpression) != nil
                        else { completionHandler("false"); return }
                        try Secrets.set(name,record)
                    }
                    if args[1] != "pending" { WhatNotifications.checkPlayer() }
                    completionHandler("true")
                } else { completionHandler(nil) }
            } catch { completionHandler(nil) }
            return
        }
        do {
            var store = try FamilyStore.read()
            var result: Any = false
            switch op {
            case "load": result = store.family
            case "canUndo": result = store.undo != nil
            case "save" where args.count == 2 && FamilyStore.valid(args[1]):
                if args[1] != store.family { store = FamilyStore(family:args[1],undo:nil); try store.save() }
                result = true
            case "saveAgent" where args.count == 3 && args[1] == store.family && args[2] != store.family && FamilyStore.valid(args[2]):
                store = FamilyStore(family:args[2],undo:store.family); try store.save(); result = true
            case "undo" where args.count == 2 && args[1] == store.family:
                if let before = store.undo { store = FamilyStore(family:before,undo:nil); try store.save(); result = true }
            default: break
            }
            completionHandler(String(decoding:try JSONSerialization.data(withJSONObject:result,options:.fragmentsAllowed),as:UTF8.self))
        } catch { completionHandler(nil) }
    }

    // UIKit owns the selected icon. Only reply to a change after it completes.
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage,
                               replyHandler: @escaping @MainActor @Sendable (Any?, String?) -> Void) {
        guard message.name == "gameIcon", message.webView === web, local(message.frameInfo),
              let request = message.body as? String else { replyHandler(false,nil); return }
        let app = UIApplication.shared
        let names: [String?] = [nil,"Alt1","Alt2","Alt3","Alt4","Alt5","Alt6","Alt7","Alt8","Alt9","Alt10","Alt11"]
        if request == "current" {
            replyHandler(names.firstIndex(of:app.alternateIconName) ?? 0,nil)
            return
        }
        guard let index = Int(request), String(index) == request, names.indices.contains(index),
              !changingIcon, app.applicationState == .active else { replyHandler(false,nil); return }
        let name = names[index]
        if name == app.alternateIconName { replyHandler(true,nil); return }
        guard app.supportsAlternateIcons else { replyHandler(false,nil); return }
        changingIcon = true
        Task { @MainActor in
            defer { self.changingIcon = false }
            do {
                try await app.setAlternateIconName(name)
                replyHandler(true,nil)
            } catch { replyHandler(false,nil) }
        }
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard local(message.frameInfo), let body = message.body as? [String:Any], let op = body["op"] as? String,
              let args = body["args"] as? [String] else { return }
        switch op {
        case "openLuTube" where args.isEmpty && message.webView === web:
            guard presentedViewController == nil else { return }
            let library = LuTubeViewController()
            library.openUpdates = { [weak self] in
                self?.web.evaluateJavaScript("window.FarmUpdates?.open()", completionHandler:nil)
            }
            library.modalPresentationStyle = .fullScreen
            present(library, animated:true)
        case "release" where args.count == 1 && message.webView === web:
            guard releaseSender !== web, ["check","install","family"].contains(args[0]) else { return }
            releaseSender = web
            let sender = web, action = args[0]
            let current = currentVersion, initial = openingRelease
            openingRelease = nil
            Task { @MainActor in
                defer { if releaseSender === sender { releaseSender = nil } }
                var step = "failed", version = ""
                do {
                    let app = UIApplication.shared
                    if action == "family" {
                        guard sender === web, app.applicationState == .active,
                              presentedViewController == nil else { throw URLError(.cancelled) }
                        if await app.open(SignedUpdate.familyPage,options:[:]) { step = "family" }
                    } else {
                        // Only the first check can join startup. Always recheck on Install.
                        let result: (version: String, installer: URL?)
                        if action == "check", let initial {
                            result = try await initial.value
                        } else {
                            result = try await HomesteadTransport.shared.release(current:current)
                        }
                        version = result.version
                        if let installer = result.installer {
                            step = "ready"
                            if action == "install" {
                                guard sender === web, documentReady, app.applicationState == .active,
                                      presentedViewController == nil else { throw URLError(.cancelled) }
                                let opened = await app.open(installer,options:[:])
                                step = opened ? "requested" : "family"
                            }
                        } else { step = "current" }
                    }
                } catch let error as URLError where error.code == .resourceUnavailable {
                    step = "family"
                } catch { step = "failed" }
                // Only display notes matching this signed family offer. The
                // public descriptions never supply an installer or credentials.
                var notes = ""
                if step == "ready", action == "check",
                   let url = URL(string:"https://ld0.org/yhwh/ios/ancestral/ancestral-checkpoint.json") {
                    var request = URLRequest(url:url,cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:4)
                    request.httpShouldHandleCookies = false
                    if let (data,response) = try? await URLSession.shared.data(for:request),
                       (response as? HTTPURLResponse)?.statusCode == 200, data.count <= 98304,
                       let text = String(data:data,encoding:.utf8) { notes = text }
                }
                if sender === web {
                    call("window.FarmUpdates?.reply(step,current,version,0,-1,notes)",
                         ["step":step,"current":current,"version":version,"notes":notes])
                }
            }
        case "foosballConfigure" where args.count == 3 && message.webView === web:
            Task { @MainActor in
                await FoosballNotifications.configure(key:args[0],enable:args[1] == "1",group:args[2])
                self.foosballChanged()
            }
        case "foosballNotify" where args.count == 2 && message.webView === web:
            Task { @MainActor in
                await FoosballNotifications.notify(id:args[0],kind:args[1])
            }
        case "whatConfigure" where args.count == 3 && message.webView === web:
            Task { @MainActor in
                await WhatNotifications.configure(view:args[0],player:args[1],latest:Int(args[2]) ?? -1)
                self.whatChanged()
            }
        case "whatRefresh" where (5...6).contains(args.count) && message.webView === web:
            if WhatNotifications.foreground(view:args[0],player:args[1],latest:Int(args[2]) ?? -1,
                                             unread:args[3]=="1",visible:args[4]=="1",
                                             ids:args.count == 6 ? args[5] : nil) {
                call("window.FarmWhat?.openAlert?.(view,number)",["view":args[0],"number":WhatNotifications.openedMessage])
            }
        case "mailConfigure" where args.count == 3 && message.webView === web:
            Task { @MainActor in
                if await MailNotifications.configure(key:args[0],lastRead:Int(args[1]) ?? -1,enable:args[2] == "1") {
                    self.mailChanged()
                }
            }
        case "bedtime" where args.count == 2:
            // Keep a return from Settings or a roster update behind any permission prompt.
            let previous = bedtimeTask
            bedtimeTask = Task {
                await previous?.value
                let result = await BedtimeNotifications.command(args[0],plan:args[1])
                call("window.BedtimeAlerts?.update(packet)",["packet":result])
            }
        case "porchRequest" where args.count == 2 && message.webView === web:
            let id = args[0], sender = web
            guard id.utf8.count == 16, id.allSatisfy({ $0.isHexDigit && $0.isASCII }) else { return }
            Task {
                let (code,body) = await HomesteadTransport.shared.porch(args[1])
                guard sender === web else { return }
                call("window.porchResult?.(id,code,body)",["id":id,"code":code,"body":body])
            }
        case "porchReview" where args.count == 1 && message.webView === web:
            // The browser holds its own session. Only pass the request number.
            guard UIApplication.shared.applicationState == .active, presentedViewController == nil,
                  args[0].range(of:#"\A[0-9]{8}\z"#,options:.regularExpression) != nil,
                  let url = URL(string:"https://ld0.org/ancestral/approve/#\(args[0])") else { return }
            UIApplication.shared.open(url, options: [:]) { [weak self] opened in
                if !opened {
                    self?.offerDraft("Couldn’t open a browser", recipient:nil, text:url.absoluteString)
                }
            }
        case "porchCheckout" where args.count == 1 && message.webView === web:
            guard UIApplication.shared.applicationState == .active, presentedViewController == nil else { return }
            guard let url = Self.checkoutURL(args[0]) else { toast("Invalid checkout link."); return }
            UIApplication.shared.open(url, options: [:]) { [weak self] opened in
                if !opened { self?.toast("Could not open the browser for checkout.") }
            }
        case "porchEmail" where args.count == 2 && message.webView === web:
            guard UIApplication.shared.applicationState == .active, presentedViewController == nil else { return }
            openEmail(to:args[0], text:args[1])
        case "phonePrompt" where args.count == 1 && message.webView === web:
            let number = args[0]
            guard UIApplication.shared.applicationState == .active, presentedViewController == nil,
                  number.utf8.count <= 16,
                  number.range(of:#"\A[+][1-9][0-9]{6,14}\z"#,options:.regularExpression) != nil,
                  let url = URL(string:"tel:\(number)") else { return }
            let prompt = UIAlertController(title:"Open Phone?",message:number,preferredStyle:.alert)
            prompt.addAction(UIAlertAction(title:"Cancel",style:.cancel))
            prompt.addAction(UIAlertAction(title:"Open Phone",style:.default) { [weak self] _ in
                guard let self, UIApplication.shared.applicationState == .active else { return }
                UIApplication.shared.open(url, options: [:]) { [weak self] opened in
                    if !opened { self?.toast("Phone is unavailable on this device.") }
                }
            })
            present(prompt,animated:true)
        case "porchDraft" where args.count == 2 && message.webView === web:
            guard UIApplication.shared.applicationState == .active, presentedViewController == nil else { return }
            let draft: String? = args[0].isEmpty ? Self.publicDraft(args[1]) : args[1]
            guard args[0].utf8.count <= 16,
                  args[0].isEmpty || args[0].range(of:#"\A[+][1-9][0-9]{6,14}\z"#,options:.regularExpression) != nil,
                  let draft, !draft.isEmpty, draft.utf16.count <= 512 else {
                toast("Check the phone number and message."); return
            }
            compose(to:args[0],body:draft,invitation:true)
        case "appPermissions" where args.count == 1 && message.webView === web:
            let key = args[0]
            if key == "settings" {
                guard UIApplication.shared.applicationState == .active, presentedViewController == nil,
                      let url = URL(string:UIApplication.openSettingsURLString) else { return }
                UIApplication.shared.open(url)
                return
            }
            guard !requestingGrant else { return }
            let sender = web
            requestingGrant = key != "list"
            Task { @MainActor in
                if key != "list", UIApplication.shared.applicationState == .active, presentedViewController == nil {
                    await requestGrant(key)
                }
                let rows = await permissionRows()
                if key != "list" { requestingGrant = false }
                guard sender === web else { return }
                call("window.FarmSystem?.receive?.(rows)",["rows":rows])
            }
        case "camera" where args.isEmpty && message.webView === web:
            openCamera()
        case "catHaptic" where args.isEmpty && message.webView === web:
            guard UIApplication.shared.applicationState == .active, presentedViewController == nil else { return }
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
        case "clipPart" where args.count == 4 && message.webView === web:
            guard let offset = Int(args[1]), let size = Int(args[2]), ["mp4","webm","png","tsv"].contains(args[0]),
                  size > 0, size <= 24 * 1024 * 1024, args[3].utf8.count <= 131072,
                  let bytes = Data(base64Encoded:args[3]), !bytes.isEmpty else { return }
            if offset == 0 { clipStage = Data() }
            guard offset == clipStage.count, offset + bytes.count <= size else {
                clipStage = Data(); toast("Export interrupted. Try saving again."); return
            }
            clipStage.append(bytes)
            if clipStage.count == size {
                defer { clipStage = Data() }
                guard presentedViewController == nil else { toast("Close the open sheet and try saving again."); return }
                let prefix = args[0] == "tsv" ? "What" : "Ancestral"
                exportData(clipStage,name:"\(prefix)-\(Int(Date().timeIntervalSince1970)).\(args[0])")
            }
        case "porchShare" where args.count == 1 && message.webView === web:
            guard presentedViewController == nil, !args[0].isEmpty, args[0].utf8.count <= 4096 else { return }
            shareText(args[0])
        case "openWhatLink" where args.count == 1 && message.webView === web:
            let raw = args[0]
            guard UIApplication.shared.applicationState == .active, presentedViewController == nil,
                  raw.utf8.count <= 2048, raw.hasPrefix("https://"),
                  raw.utf8.allSatisfy({ (33...126).contains($0) && $0 != 92 }),
                  let parts = URLComponents(string:raw), parts.scheme == "https", parts.host?.isEmpty == false,
                  parts.user == nil, parts.password == nil, parts.port == nil || parts.port == 443,
                  let url = parts.url, url.absoluteString == raw else { return }
            UIApplication.shared.open(url)
        case "gptStart" where args.count == 1 && message.webView === web:
            guard args[0].range(of:#"\A[A-Za-z0-9-]{5,96}\z"#,options:.regularExpression) != nil,
                  UIApplication.shared.applicationState == .active else { return }
            requestSpeech(args[0])
        case "gptStop" where args.count == 2 && message.webView === web:
            guard args[0] == speechID else { return }
            if args[1] == "1" || speechEngine == nil { finishSpeech() }
            else {
                stopAudio()
                speechLimit(3)
            }
        case "openEclipse" where message.webView === web && args.isEmpty:
            guard UIApplication.shared.applicationState == .active, presentedViewController == nil,
                  let url = URL(string:"https://en.wikipedia.org/wiki/Solar_eclipse_of_August_21,_2017") else { return }
            UIApplication.shared.open(url)
        case "openFaceLink" where message.webView === web && args.count == 1:
            let links = ["github":"https://github.com/notarealdeveloper", "root":"https://ld0.org/"]
            guard UIApplication.shared.applicationState == .active, presentedViewController == nil,
                  let destination = links[args[0]], let url = URL(string:destination) else { return }
            UIApplication.shared.open(url)
        case "tubes" where args.count == 1 && message.webView === web:
            tubeFiles.request(args[0], from:self) { [weak self, weak sender = message.webView] detail in
                guard let self, let sender, sender === self.web else { return }
                self.call("window.dispatchEvent(new CustomEvent('tubes-reply',{detail}))", ["detail":detail])
            }
        case "playRecord","openRecord":
            guard message.webView === web, args.count == 2,
                  UIApplication.shared.applicationState == .active, presentedViewController == nil,
                  let offset = Int(args[1]), (0...86400).contains(offset),
                  TubeMovie.validSource(args[0]) else {
                toast("Could not start playback."); return
            }
            if op == "openRecord" {
                let link = args[0] == "astounding" ? TubeMovie.movie : "https://www.youtube.com/watch?v=\(args[0])&t=\(offset)s"
                guard let url = URL(string:link) else { return }
                stopRecord(notify:true)
                UIApplication.shared.open(url)
            } else {
                stopRecord()
                record = RecordPlayer(source:args[0],offset:offset)
            }
        case "recordFrame" where message.webView === web && args.count == 4:
            guard let record else { return }
            let values = args.compactMap { Double($0) }.map { CGFloat($0) }
            if values.count == 4, values.allSatisfy({ $0.isFinite && $0 >= 0 }),
               values[0]+values[2] <= 1.001, values[1]+values[3] <= 1.001 {
                record.slot = CGRect(x:values[0],y:values[1],width:values[2],height:values[3])
            } else {
                record.slot = .zero
            }
            record.place(in:web)
        case "stopRecord" where message.webView === web && args.isEmpty:
            stopRecord()
        case "gptCompose" where args.count == 3 && message.webView === web:
            guard UIApplication.shared.applicationState == .active, presentedViewController == nil else {
                toast("Close the open sheet and try again."); return
            }
            let destination: URL?
            switch args[0] {
            case "dots": destination = URL(string:"https://chatgpt.com/dots")
            case "work": destination = GPTDraft.chat(args[1],work:true)
            case "email": destination = GPTDraft.email(args[2],text:args[1])
            case "share":
                guard !args[1].isEmpty, args[1].utf16.count <= 200000 else { toast("Check the draft length."); return }
                shareText(args[1]); return
            default: toast("Choose how to open this draft."); return
            }
            guard let url = destination else {
                toast(args[0] == "email" ? "Check your Dot address or use Share for a long draft." : "Use Share for a long draft.")
                return
            }
            UIApplication.shared.open(url,options:[:]) { [weak self] opened in
                if !opened { self?.toast(args[0] == "email" ? "Could not open email. Try Share." : "Could not open ChatGPT. Try Copy.") }
            }
        case "gptCopy" where args.count == 2 && message.webView === web:
            guard args[0].utf8.count <= 800000 else { return }
            if !args[0].isEmpty {
                UIPasteboard.general.setItems([[UTType.utf8PlainText.identifier:args[0]]],
                    options:[.localOnly:true,.expirationDate:Date().addingTimeInterval(1200)])
            }
            if args[1] == "1" { UIApplication.shared.open(URL(string:"https://chatgpt.com/")!) }
        case "porchCopy" where args.count == 1 && message.webView === web:
            guard !args[0].isEmpty, args[0].utf8.count <= 4096 else { return }
            copyPrivate(args[0])
        case "mail" where args.count == 3:
            Task {
                do {
                    let result = try await inbox.request(args[1],payload(args[2]))
                    call("window.mailResult(id, ok, value)",["id":args[0],"ok":true,"value":result])
                } catch { call("window.mailResult(id, ok, value)",["id":args[0],"ok":false,"value":error.localizedDescription]) }
            }
        case "agent" where args.count == 2 && message.webView === web:
            Task {
                let data = (try? payload(args[1],limit:args[0] == "generateVoice" ? nil : 240000)) ?? [:]
                let packet = await agent.perform(args[0],data,host:self)
                call("window.dispatchEvent(new CustomEvent('plan-result',{detail:packet}))",["packet":packet])
            }
        case "export" where args.count == 2: exportFile(kind:args[0],raw:args[1])
        case "import" where args.count == 1: importFile(kind:args[0])
        case "inviteContacts" where args.count == 4 && message.webView === web:
            inviteContacts(args)
        case "contact": pickContact()
        case "people" where args.count == 1 && message.webView === web:
            guard presentedViewController == nil else { return }
            let picker = CNContactPickerViewController()
            let token = args[0]
            let selection = ContactSelection { [weak self] cards in
                self?.call("window.FarmContactImport.receive(token,cards)",["token":token,"cards":cards])
                self?.selection = nil
            }
            self.selection = selection
            picker.delegate = selection
            picker.predicateForEnablingContact = NSPredicate(format:"phoneNumbers.@count > 0 OR emailAddresses.@count > 0")
            present(picker,animated:true)
        case "emailCompose" where (args.count == 1 || args.count == 4) && message.webView === web:
            guard presentedViewController == nil, UIApplication.shared.applicationState == .active else { return }
            guard MFMailComposeViewController.canSendMail() else {
                toast("Set up an account in Apple Mail, then try again.")
                return
            }
            let composer = MFMailComposeViewController()
            composer.mailComposeDelegate = self
            emailDraftID = nil
            if args.count == 4 {
                guard args[0].utf16.count <= 254,
                      args[0].range(of:#"\A[^@,;\s]+@[^@,;\s]+\z"#, options:.regularExpression) != nil,
                      args[1].utf16.count <= 2048, args[1].rangeOfCharacter(from:.controlCharacters) == nil,
                      args[2].utf16.count <= 120000,
                      args[3].range(of:#"\A[0-9-]{1,40}\z"#, options:.regularExpression) != nil else {
                    toast("Check your email address and message length."); return
                }
                composer.setSubject(args[1])
                composer.setMessageBody(args[2],isHTML:false)
                emailDraftID = args[3]
            }
            if !args[0].isEmpty { composer.setToRecipients([args[0]]) }
            present(composer,animated:true)
        case "sms" where args.count == 2: compose(to:args[0],body:args[1])
        case "openBook" where args.count == 1 && message.webView === web:
            // Match the same signed research allowlist used on Android.
            let ideaSource = args[0].hasPrefix("https://") && Self.btsIdeasSources.contains(args[0])
            let editions = ["B0HNQ23QKT","B0HNTRXTLP","B0HNR3B4MB","B0HVR5ZZS4","B0HVQT2XPZ","0465053734"]
            let portraits = ["original","charles","mickey","garden","jack","archie"]
            let archive = args[0] == "https://history.dog/" || args[0] == "https://history.dog/history-dog.pdf"
                || portraits.contains(where: { "https://history.dog/order?cover=" + $0 == args[0] })
            let download = args[0] == "https://ld0.org/yhwh/ios/ancestral/telepathy/"
                || ["abc-house","bts-house","bts-ideas","go-stroke-yourself"].contains { app in
                    args[0] == "https://ld0.org/" + app + "/"
                        || args[0] == "https://ld0.org/yhwh/android/" + app + ".apk"
                        || args[0] == "https://ld0.org/yhwh/ios/#" + app
                }
            if (archive || ideaSource || download || args[0] == "https://ld0.org/order?book=samuel"
                || editions.contains(where: { "https://www.amazon.com/dp/" + $0 == args[0] })),
               let url = URL(string:args[0]) { UIApplication.shared.open(url) }
        case "maury" where args.isEmpty && message.webView === web:
            UIApplication.shared.open(URL(string:"https://titansoftalk.com/maury/")!)
        case "wobotRead" where args.count == 4 && message.webView === web:
            finishSpeech()
            wobotReader.read(id:args[0], response:args[1], voiceID:args[2], interruptible:args[3] == "1")
        case "wobotStop" where args.count == 1 && message.webView === web:
            wobotReader.stop(id:args[0])
        case "wobot" where args.count == 1 && message.webView === web:
            guard args[0].utf16.count <= 1000, UIApplication.shared.applicationState == .active,
                  let encoded = args[0].addingPercentEncoding(withAllowedCharacters:.alphanumerics),
                  let app = URL(string:"wobot://open" + (encoded.isEmpty ? "" : "?prompt=" + encoded)),
                  let companion = URL(string:"https://ld0.org/wobot/" + (encoded.isEmpty ? "" : "#prompt=" + encoded)) else { return }
            // Opening a draft requires a second tap in Wobot. Fall back to the
            // companion only when iOS couldn't launch the installed app.
            UIApplication.shared.open(app, options:[:]) { opened in
                if !opened { UIApplication.shared.open(companion) }
            }
        case "website": UIApplication.shared.open(URL(string:"https://ld0.org/ancestral/download")!)
        case "githubSetup" where args.isEmpty:
            UIApplication.shared.open(URL(string:"https://github.com/settings/personal-access-tokens/new?name=Ancestral&expires_in=7")!)
        case "githubRead" where args.count == 3 && message.webView === web:
            guard let page = Int(args[1]) else { return }
            let sender = web
            Task {
                let (status,raw) = await HomesteadTransport.shared.githubRead(page,token:args[2])
                guard sender === web else { return }
                call("window.dispatchEvent(new CustomEvent('ancestral-repositories',{detail:{id,status,raw}}))",
                     ["id":args[0],"status":status,"raw":raw])
            }
        case "github" where args.count == 1:
            if let url = URL(string:args[0]),url.scheme == "https",url.host == "github.com",url.user == nil,url.password == nil {
                UIApplication.shared.open(url)
            }
        default: break
        }
    }
    private func call(_ script: String, _ args: [String:Any]) {
        web.callAsyncJavaScript(script,arguments:args,in:nil,in:.page) { _ in }
    }
    // Listing permissions doesn't start a capture session or open the library.
    private func permissionRows() async -> [String:String] {
        func capture(_ media:AVMediaType) -> String {
            switch AVCaptureDevice.authorizationStatus(for:media) {
            case .authorized: return "allowed"
            case .denied: return "blocked"
            case .restricted: return "restricted"
            case .notDetermined: return "ask"
            @unknown default: return "unknown"
            }
        }
        var rows = ["microphone":capture(.audio),"camera":capture(.video),
                    "contacts":InviteDirectory.permission,"sms":"composer"]
        if !UIImagePickerController.isSourceTypeAvailable(.camera) { rows["camera"] = "unavailable" }
        switch SFSpeechRecognizer.authorizationStatus() {
        case .authorized: rows["speech"] = "allowed"
        case .denied: rows["speech"] = "blocked"
        case .restricted: rows["speech"] = "restricted"
        case .notDetermined: rows["speech"] = "ask"
        @unknown default: rows["speech"] = "unknown"
        }
        switch PHPhotoLibrary.authorizationStatus(for:.addOnly) {
        case .authorized: rows["savePhotos"] = "allowed"
        case .limited: rows["savePhotos"] = "limited"
        case .denied: rows["savePhotos"] = "blocked"
        case .restricted: rows["savePhotos"] = "restricted"
        case .notDetermined: rows["savePhotos"] = "ask"
        @unknown default: rows["savePhotos"] = "unknown"
        }
        let settings = await UNUserNotificationCenter.current().notificationSettings()
        switch settings.authorizationStatus {
        case .authorized: rows["notifications"] = "allowed"
        case .provisional, .ephemeral: rows["notifications"] = "limited"
        case .denied: rows["notifications"] = "blocked"
        case .notDetermined: rows["notifications"] = "ask"
        @unknown default: rows["notifications"] = "unknown"
        }
        return rows
    }

    private func requestGrant(_ key:String) async {
        switch key {
        case "camera" where UIImagePickerController.isSourceTypeAvailable(.camera):
            _ = await AVCaptureDevice.requestAccess(for:.video)
        case "contacts" where InviteDirectory.permission == "ask":
            _ = try? await CNContactStore().requestAccess(for:.contacts)
        case "microphone":
            _ = await AVCaptureDevice.requestAccess(for:.audio)
        case "speech":
            await withCheckedContinuation { (continuation:CheckedContinuation<Void,Never>) in
                SFSpeechRecognizer.requestAuthorization { _ in continuation.resume() }
            }
        case "savePhotos":
            _ = await PHPhotoLibrary.requestAuthorization(for:.addOnly)
        case "notifications":
            _ = try? await UNUserNotificationCenter.current().requestAuthorization(options:[.alert,.sound])
        default: break
        }
    }

    // Speech is foreground only. Authorization sheets temporarily resign
    // active, so keep only the permission request alive through that state.
    @objc private func speechBackground() {
        wobotReader.stop()
        finishSpeech()
        stopRecord(notify:true)
        // Only the verified native item may keep playing while we're away.
        web?.pauseAllMediaPlayback(completionHandler:nil)
    }
    private func speechLimit(_ seconds:TimeInterval) {
        let id = speechID
        speechDeadline?.invalidate()
        speechDeadline = Timer.scheduledTimer(withTimeInterval:seconds,repeats:false) { [weak self] _ in
            Task { @MainActor in if self?.speechID == id { self?.finishSpeech() } }
        }
    }
    private func speechEvent(_ id:String,_ event:String,_ text:String) {
        call("window.dispatchEvent(new CustomEvent('gpt-speech',{detail:{id,event,text}}))",
             ["id":id,"event":event,"text":text])
    }
    private func stopAudio() {
        guard let engine = speechEngine else { return }
        speechEngine = nil
        engine.stop()
        engine.inputNode.removeTap(onBus:0)
        speechRequest?.endAudio()
        restoreAudio()
    }
    private func restoreAudio() {
        guard let prior = priorAudio else { return }
        priorAudio = nil
        let session = AVAudioSession.sharedInstance()
        try? session.setActive(false,options:.notifyOthersOnDeactivation)
        try? session.setCategory(prior.0,mode:prior.1,options:prior.2)
    }
    private func finishSpeech(_ error:String = "") {
        guard let id = speechID else { return }
        speechID = nil
        speechDeadline?.invalidate()
        speechDeadline = nil
        stopAudio()
        speechTask?.cancel()
        speechTask = nil
        speechRequest = nil
        speechRecognizer = nil
        speechEvent(id,"done",error)
    }
    private func requestSpeech(_ id:String) {
        wobotReader.stop()
        finishSpeech()
        speechID = id
        SFSpeechRecognizer.requestAuthorization { [weak self] status in
            Task { @MainActor in
                guard let self, self.speechID == id else { return }
                guard status == .authorized else {
                    self.finishSpeech("Enable speech recognition in Settings or use your keyboard."); return
                }
                let ok = await AVCaptureDevice.requestAccess(for:.audio)
                guard self.speechID == id else { return }
                guard ok else { self.finishSpeech("Allow microphone access in Settings."); return }
                // UIKit may return the permission result a few frames before
                // the authorization sheet finishes dismissing.
                for _ in 0..<20 where UIApplication.shared.applicationState == .inactive {
                    try? await Task.sleep(nanoseconds:50_000_000)
                }
                guard self.speechID == id else { return }
                self.beginSpeech(id)
            }
        }
    }
    private func beginSpeech(_ id:String) {
        guard UIApplication.shared.applicationState == .active,
              let recognizer = SFSpeechRecognizer(), recognizer.isAvailable else {
            finishSpeech("Speech recognition is unavailable. Try the keyboard microphone."); return
        }
        let session = AVAudioSession.sharedInstance()
        do {
            priorAudio = (session.category,session.mode,session.categoryOptions)
            try session.setCategory(.record,mode:.measurement)
            try session.setActive(true)
            let engine = AVAudioEngine()
            let input = engine.inputNode
            let format = input.outputFormat(forBus:0)
            guard format.sampleRate > 0, format.channelCount > 0 else {
                throw HomesteadError("Microphone unavailable.")
            }
            let request = SFSpeechAudioBufferRecognitionRequest()
            request.shouldReportPartialResults = true
            request.taskHint = .dictation
            request.addsPunctuation = true
            request.requiresOnDeviceRecognition = recognizer.supportsOnDeviceRecognition
            input.installTap(onBus:0,bufferSize:1024,format:format) { buffer,_ in request.append(buffer) }
            speechEngine = engine
            speechRecognizer = recognizer
            speechRequest = request
            speechTask = recognizer.recognitionTask(with:request) { [weak self] result,error in
                let text = result?.bestTranscription.formattedString ?? ""
                let final = result?.isFinal == true
                Task { @MainActor in
                    guard let self, self.speechID == id else { return }
                    if !text.isEmpty { self.speechEvent(id,final ? "segment" : "partial",text) }
                    if final || error != nil {
                        self.finishSpeech(!final && self.speechEngine != nil ? "Dictation stopped. Check the last words." : "")
                    }
                }
            }
            engine.prepare()
            try engine.start()
            speechLimit(305)
            speechEvent(id,"ready","")
        } catch {
            finishSpeech("Microphone unavailable. Try keyboard dictation.")
            restoreAudio()
        }
    }

    // Do not rewrite the Checkout fragment. Reject ports, user info and
    // encoded path segments even when the platform could normalize them.
    static func checkoutURL(_ raw: String) -> URL? {
        guard raw.utf8.count <= 8192, raw.hasPrefix("https://checkout.stripe.com/c/pay/"),
              raw.utf8.allSatisfy({ (33...126).contains($0) && $0 != 92 }),
              let parts = URLComponents(string:raw), parts.scheme == "https", parts.host == "checkout.stripe.com",
              parts.user == nil, parts.password == nil, parts.port == nil,
              parts.percentEncodedPath.range(of:#"\A/c/pay/[A-Za-z0-9_-]+\z"#,options:.regularExpression) != nil,
              let url = parts.url, url.absoluteString == raw else { return nil }
        return url
    }
    private func toast(_ text:String) { call("toast(message)",["message":text]) }
    private func shareText(_ text:String) {
        let sheet = UIActivityViewController(activityItems:[text],applicationActivities:nil)
        if let popover = sheet.popoverPresentationController {
            popover.sourceView = view
            popover.sourceRect = CGRect(x:view.bounds.midX,y:view.bounds.midY,width:1,height:1)
            popover.permittedArrowDirections = []
        }
        present(sheet,animated:true)
    }
    private func payload(_ raw:String, limit:Int? = 36000) throws -> [String:Any] {
        if let limit = limit, raw.utf8.count > limit { throw HomesteadError("Could not read this request.") }
        guard let object = try JSONSerialization.jsonObject(with:Data(raw.utf8)) as? [String:Any] else {
            throw HomesteadError("Could not read this request.")
        }
        return object
    }

    private func exportFile(kind:String, raw:String) {
        guard presentedViewController == nil, ["family","snippets"].contains(kind), raw.utf8.count < 16_000_000 else { return }
        let familyFile = raw.hasPrefix("{\"ancestralGame\":") ? "ancestral-game.json" : raw.hasPrefix("{\n  \"ancestralKeepsakes\":") ? "ancestral-keepsakes.json" : "ancestral-backup.json"
        exportData(Data(raw.utf8), name:kind == "family" ? familyFile : "Ancestral-snippets.json")
    }
    private func exportData(_ data:Data,name:String) {
        do {
            let dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString,isDirectory:true)
            try FileManager.default.createDirectory(at:dir,withIntermediateDirectories:true)
            temporaryExport = dir
            let url = dir.appendingPathComponent(name)
            try data.write(to:url,options:.atomic)
            let picker = UIDocumentPickerViewController(forExporting:[url],asCopy:true)
            picker.delegate = self
            present(picker,animated:true)
        } catch { cleanupExport();toast("Could not prepare this file for export.") }
    }
    private func cleanupExport() {
        if let dir = temporaryExport { try? FileManager.default.removeItem(at:dir); temporaryExport=nil }
    }
    private func importFile(kind:String) {
        guard presentedViewController == nil, ["family","snippets"].contains(kind) else { return }
        importing = kind
        let picker = UIDocumentPickerViewController(forOpeningContentTypes:[.json,.plainText],asCopy:true)
        picker.delegate=self
        present(picker,animated:true)
    }
    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) { importing=nil;cleanupExport() }
    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls:[URL]) {
        defer { importing=nil;cleanupExport() }
        guard let kind = importing, let url = urls.first else { return }
        do {
            let access=url.startAccessingSecurityScopedResource()
            defer { if access { url.stopAccessingSecurityScopedResource() } }
            let size = try url.resourceValues(forKeys:[.fileSizeKey]).fileSize ?? Int.max
            guard size <= 16_000_000 else { throw HomesteadError("This file is too large to import.") }
            let raw=try String(contentsOf:url,encoding:.utf8)
            if kind == "family" { call("window.receiveBackup(raw)",["raw":raw]) }
            else {call("window.dispatchEvent(new CustomEvent('snippet-file',{detail:{json:raw}}))",["raw":raw])}
        } catch {toast(error.localizedDescription)}
    }

    private var inviteSelection: InviteSelection?
    private var inviteSearch: Task<Void, Never>?
    private var inviteToken: String?
    private func inviteContacts(_ args: [String]) {
        let token = args[0], field = args[1], query = args[2], action = args[3]
        let roster = field == "name"
        guard !token.isEmpty, token.utf16.count <= 80, query.utf16.count <= 320,
              UIApplication.shared.applicationState == .active, presentedViewController == nil else { return }
        if roster {
            guard query.isEmpty, ["roster","allowRoster"].contains(action) else { return }
        } else {
            guard ["phone","email"].contains(field), ["search","allow","pick"].contains(action) else { return }
        }
        inviteSearch?.cancel()
        inviteToken = token
        let sender = web
        let reply: InviteDirectory.Reply = { [weak self] rows, status, more in
            guard let self, self.web === sender, self.inviteToken == token else { return }
            if !more {
                self.inviteToken = nil
                self.inviteSelection = nil
                self.inviteSearch = nil
            }
            if roster {
                self.call("window.FarmDirectory?.contactResults?.(token,rows,status,more)",
                          ["token":token, "rows":rows, "status":status, "more":more])
            } else {
                self.call("window.FarmInvites?.contactResults?.(token,rows,status)",
                          ["token":token, "rows":rows, "status":status])
            }
        }
        if action == "pick" {
            // The system picker discloses one selected value without a book-wide grant.
            let phone = field == "phone"
            let key = phone ? CNContactPhoneNumbersKey : CNContactEmailAddressesKey
            let picker = CNContactPickerViewController()
            inviteSelection = InviteSelection(phone:phone, reply:reply)
            picker.delegate = inviteSelection
            picker.displayedPropertyKeys = [key]
            picker.predicateForEnablingContact = NSPredicate(format:phone ? "phoneNumbers.@count > 0" : "emailAddresses.@count > 0")
            picker.predicateForSelectionOfContact = NSPredicate(format:phone ? "phoneNumbers.@count == 1" : "emailAddresses.@count == 1")
            picker.predicateForSelectionOfProperty = NSPredicate(format:"key == %@",key)
            present(picker,animated:true)
            return
        }
        Task { @MainActor in
            if (action == "allow" || action == "allowRoster") && InviteDirectory.permission == "ask" {
                await requestGrant("contacts")
            }
            guard web === sender, inviteToken == token else { return }
            let permission = InviteDirectory.permission
            guard permission == "allowed" || permission == "limited" else {
                reply([], permission == "ask" ? "permission" : "denied", false)
                return
            }
            let status = permission == "limited" ? "limited" : "ok"
            inviteSearch = Task.detached(priority:.userInitiated) {
                InviteDirectory.search(field:field, query:query, status:status, reply:reply)
            }
        }
    }

    private var selection: ContactSelection?
    private func pickContact() {
        guard presentedViewController == nil else { return }
        let picker = CNContactPickerViewController()
        picker.delegate=self; picker.displayedPropertyKeys=[CNContactPhoneNumbersKey]
        picker.predicateForEnablingContact = NSPredicate(format:"phoneNumbers.@count > 0")
        picker.predicateForSelectionOfContact = NSPredicate(format:"phoneNumbers.@count == 1")
        picker.predicateForSelectionOfProperty = NSPredicate(format:"key == %@",CNContactPhoneNumbersKey)
        present(picker,animated:true)
    }
    func contactPicker(_ picker:CNContactPickerViewController,didSelect contact:CNContact) {
        if let number=contact.phoneNumbers.first?.value { selected(contact,number) }
    }
    func contactPicker(_ picker:CNContactPickerViewController,didSelect contactProperty:CNContactProperty) {
        if let number=contactProperty.value as? CNPhoneNumber { selected(contactProperty.contact,number) }
    }
    private func selected(_ contact:CNContact,_ number:CNPhoneNumber) {
        var card=["name":CNContactFormatter.string(from:contact,style:.fullName) ?? "",
                  "phone":number.stringValue]
        if contact.isKeyAvailable(CNContactThumbnailImageDataKey),
           let data=contact.thumbnailImageData, let image=UIImage(data:data),
           let thumb=image.preparingThumbnail(of:CGSize(width:96,height:96)),
           let bytes=thumb.jpegData(compressionQuality:0.9) {
            card["photo"]="data:image/jpeg;base64,"+bytes.base64EncodedString()
        }
        call("window.receiveContact(JSON.stringify(contact))",["contact":card])
    }
    private func copyPrivate(_ text:String) {
        UIPasteboard.general.setItems([[UTType.utf8PlainText.identifier:text]],
            options:[.localOnly:true,.expirationDate:Date().addingTimeInterval(900)])
    }
    // A parent can supply the address in Mail or Messages. Copy only the
    // public URL into that draft, never a sign-in link or device key.
    static func publicDraft(_ text:String) -> String? {
        guard text.utf16.count <= 512,
              let range = text.range(of:#"(?:^|\s)https://ld0\.org/ancestral/approve/#[0-9]{8}\z"#,options:.regularExpression)
        else { return nil }
        let link = String(text[range]).trimmingCharacters(in:.whitespacesAndNewlines)
        return "Open Ancestral → Invite → Help sign in, or use this link. Approve only if the numbers match. " + link
    }
    private func openEmail(to recipient:String, text:String) {
        let message: String? = recipient.isEmpty ? Self.publicDraft(text) : text
        guard UIApplication.shared.applicationState == .active, recipient.utf8.count <= 254,
              recipient.isEmpty || recipient.range(of:#"\A[A-Za-z0-9_.+'-]{1,64}@[A-Za-z0-9.-]+\.[A-Za-z]{2,63}\z"#,options:.regularExpression) != nil,
              let message, !message.isEmpty, message.utf16.count <= 512,
              let body = message.addingPercentEncoding(withAllowedCharacters:.alphanumerics),
              let address = recipient.addingPercentEncoding(withAllowedCharacters:CharacterSet.alphanumerics.union(CharacterSet(charactersIn:"@.-_"))),
              let url = URL(string:"mailto:\(address)?subject=Ancestral&body=\(body)") else {
            toast("Check the address and message."); return
        }
        UIApplication.shared.open(url, options:[:]) { [weak self] opened in
            if !opened { self?.offerDraft("Couldn’t open email", recipient:recipient.isEmpty ? nil : recipient, text:message) }
        }
    }
    // Keep the draft private until the player explicitly chooses to copy.
    // nil is only for a public URL, never a verification link.
    private func offerDraft(_ title:String, recipient:String?, text:String) {
        guard UIApplication.shared.applicationState == .active, presentedViewController == nil else { return }
        let message = recipient.map { "Copy the message and send it privately to \($0)." }
            ?? "Copy the message and paste it into another app."
        let alert = UIAlertController(title:title, message:message, preferredStyle:.alert)
        if let recipient, recipient.isEmpty || recipient.hasPrefix("+"), let request = Self.publicDraft(text) {
            alert.message = "Email the request to someone who can approve this device."
            alert.addAction(UIAlertAction(title:"Open Mail",style:.default) { [weak self] _ in
                self?.openEmail(to:"", text:request)
            })
        }
        alert.addAction(UIAlertAction(title:"Copy message",style:.default) { [weak self] _ in
            self?.copyPrivate(text)
        })
        alert.addAction(UIAlertAction(title:"Cancel",style:.cancel))
        present(alert,animated:true)
    }
    private var invitationDraft: (recipient:String, text:String)?
    private func compose(to phone:String,body:String,invitation:Bool = false) {
        guard presentedViewController == nil else { return }
        guard MFMessageComposeViewController.canSendText() else {
            if invitation { offerDraft("Couldn’t open Messages", recipient:phone, text:body) }
            else { toast("Messages is unavailable on this device.") }
            return
        }
        let composer=MFMessageComposeViewController()
        invitationDraft = invitation ? (phone, body) : nil
        composer.messageComposeDelegate=self
        if !phone.isEmpty { composer.recipients=[phone] }
        composer.body=body
        present(composer,animated:true)
    }
    private var emailDraftID: String?
    func mailComposeController(_ controller: MFMailComposeViewController, didFinishWith result: MFMailComposeResult, error: Error?) {
        let id = emailDraftID
        emailDraftID = nil
        controller.dismiss(animated:true) { [weak self] in
            if result == .failed { self?.toast("Mail could not send your email.") }
            if result == .sent {
                if let id { self?.call("window.FarmEmail?.mailSent(id)",["id":id]) }
                self?.toast("Queued in Mail.")
            }
            if result == .saved { self?.toast("Draft saved in Mail.") }
        }
    }

    func messageComposeViewController(_ controller:MFMessageComposeViewController,didFinishWith result:MessageComposeResult) {
        let draft = invitationDraft
        invitationDraft = nil
        controller.dismiss(animated:true) { [weak self] in
            if draft == nil {
                let status = result == .sent ? "sent" : (result == .failed ? "failed" : "cancelled")
                self?.call("window.FarmSMS?.composeResult?.(status)", ["status":status])
            }
            if result == .failed, let draft {
                self?.offerDraft("Messages couldn’t send this text", recipient:draft.recipient, text:draft.text)
            } else if result == .failed { self?.toast("Messages could not send this text.") }
            else if result == .sent { self?.toast("Sent with Messages.") }
        }
    }

    func chooseAgent() async throws -> String {
        guard presentedViewController == nil else { throw HomesteadError("Close the open sheet and try again.") }
        return try await withCheckedThrowingContinuation { continuation in
            let alert=UIAlertController(title:"Connect an agent",message:"Use your ChatGPT plan for automatic replies, paste a reply from ChatGPT, or use your separately billed OpenAI API project.",preferredStyle:.alert)
            alert.addAction(UIAlertAction(title:"Continue with ChatGPT",style:.default){ _ in continuation.resume(returning:"plan") })
            alert.addAction(UIAlertAction(title:"Paste a ChatGPT reply",style:.default){ _ in continuation.resume(returning:"handoff") })
            alert.addAction(UIAlertAction(title:"Use an OpenAI API key",style:.default){ _ in continuation.resume(returning:"api") })
            alert.addAction(UIAlertAction(title:"Cancel",style:.cancel){ _ in continuation.resume(throwing:HomesteadError("Connection canceled.")) })
            present(alert,animated:true)
        }
    }

    func finishChoosingAgent() async {
        if let shown = presentedViewController as? UIAlertController {
            await withCheckedContinuation { c in shown.dismiss(animated:false){ c.resume() } }
        }
    }

    func askAPIKey(model:String) async throws -> (String,String) {
        await finishChoosingAgent()
        return try await withCheckedThrowingContinuation { continuation in
            let sheet=UIAlertController(title:"Connect OpenAI API",message:"Enter your project key and a Responses API model it can use. The key is kept in this iPhone’s Keychain. Requests are billed to your API project.",preferredStyle:.alert)
            sheet.addTextField { f in f.placeholder="API key";f.isSecureTextEntry=true;f.autocapitalizationType = .none;f.autocorrectionType = .no }
            sheet.addTextField { f in f.text=model;f.placeholder="Model ID";f.autocapitalizationType = .none;f.autocorrectionType = .no }
            sheet.addAction(UIAlertAction(title:"Cancel",style:.cancel){ _ in continuation.resume(throwing:HomesteadError("Connection canceled.")) })
            sheet.addAction(UIAlertAction(title:"Connect",style:.default){ _ in
                let key=sheet.textFields?[0].text?.trimmingCharacters(in:.whitespacesAndNewlines) ?? ""
                let name=sheet.textFields?[1].text?.trimmingCharacters(in:.whitespacesAndNewlines) ?? ""
                if key.isEmpty || name.isEmpty { continuation.resume(throwing:HomesteadError("Enter both a key and model ID.")) }
                else { continuation.resume(returning:(key,name)) }
            })
            present(sheet,animated:true)
        }
    }
    func cancelHandoff(id: String) {
        guard let editor = handoffSheet?.viewControllers.first as? HandoffEditor, editor.requestID == id else { return }
        editor.cancel()
    }
    func handoff(instructions:String,input:String,requestID:String?,hasImage:Bool) async throws -> String {
        guard presentedViewController == nil else { throw HomesteadError("Close the open sheet and try again.") }
        return try await withCheckedThrowingContinuation { continuation in
            let editor=HandoffEditor()
            let nav=UINavigationController(rootViewController:editor)
            nav.isModalInPresentation=true
            handoffSheet=nav
            editor.requestID = requestID
            editor.hasImage = hasImage
            editor.prompt = instructions + "\n\n" + input
            editor.finish = { [weak self,weak nav] result in
                nav?.dismiss(animated:true)
                self?.handoffSheet=nil
                continuation.resume(with:result)
            }
            present(nav,animated:true)
        }
    }
}

// Keep the full-resolution photo inside UIKit. Neither the game's save
// file nor the shared world receives the image or its metadata.
extension HomesteadViewController: UIImagePickerControllerDelegate, UINavigationControllerDelegate {
    private func openCamera() {
        guard UIApplication.shared.applicationState == .active, presentedViewController == nil else { return }
        guard UIImagePickerController.isSourceTypeAvailable(.camera) else {
            toast("Camera is unavailable on this device."); return
        }
        switch AVCaptureDevice.authorizationStatus(for:.video) {
        case .authorized, .notDetermined:
            let camera = UIImagePickerController()
            camera.sourceType = .camera
            camera.mediaTypes = [UTType.image.identifier]
            camera.cameraCaptureMode = .photo
            camera.delegate = self
            camera.modalPresentationStyle = .fullScreen
            present(camera,animated:true)
        default:
            toast("Allow camera access for Ancestral in Settings to take a photo.")
        }
    }

    func imagePickerControllerDidCancel(_ picker:UIImagePickerController) {
        picker.dismiss(animated:true)
    }

    func imagePickerController(_ picker:UIImagePickerController,
                               didFinishPickingMediaWithInfo info:[UIImagePickerController.InfoKey:Any]) {
        let image = info[.originalImage] as? UIImage
        picker.dismiss(animated:true) {
            guard let image else { self.toast("No photo was captured."); return }
            let alert = UIAlertController(title:"Save to Photos?",message:"Ancestral won’t keep a copy.",preferredStyle:.alert)
            alert.addAction(UIAlertAction(title:"Discard",style:.cancel))
            alert.addAction(UIAlertAction(title:"Save",style:.default) { _ in
                UIImageWriteToSavedPhotosAlbum(image,self,#selector(self.cameraSaved(_:error:context:)),nil)
            })
            self.present(alert,animated:true)
        }
    }

    @objc private func cameraSaved(_ image:UIImage,error:Error?,context:UnsafeMutableRawPointer?) {
        toast(error == nil ? "Saved to Photos." : "Could not save. Check Photos access in Settings.")
    }
}

// A sibling of the game WebView, positioned over the Library's video slot.
// The player receives no game scripts, credentials, storage or native handlers.
@MainActor private final class RecordPlayer {
    private let source: String
    private let offset: Int
    private var video: WKWebView?
    var slot = CGRect.zero

    init(source:String, offset:Int) {
        self.source = source
        self.offset = offset
    }

    func place(in game:WKWebView) {
        let area = game.frame
        guard let parent = game.superview, !area.isEmpty, !slot.isEmpty else {
            video?.isHidden = true
            return
        }
        let box = CGRect(x:area.minX+slot.minX*area.width, y:area.minY+slot.minY*area.height,
                         width:slot.width*area.width, height:slot.height*area.height).intersection(area)
        guard !box.isEmpty else { video?.isHidden = true; return }
        if let video {
            video.frame = box
            video.isHidden = false
            return
        }
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .nonPersistent()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        let player = WKWebView(frame:box,configuration:config)
        player.scrollView.contentInsetAdjustmentBehavior = .never
        player.scrollView.isScrollEnabled = false
        player.isOpaque = false
        player.backgroundColor = .black
        video = player
        parent.insertSubview(player,aboveSubview:game)
        let identity = "https://" + (Bundle.main.bundleIdentifier ?? "org.rootenterprise.ancestral").lowercased() + "/"
        if source == "astounding" {
            player.loadHTMLString("<meta name=viewport content='width=device-width'><body style='margin:0;background:black'><video playsinline controls autoplay style='width:100%;height:100%' src='\(TubeMovie.movie)'></video>",baseURL:URL(string:identity))
        } else {
            var request = URLRequest(url:URL(string:"https://www.youtube-nocookie.com/embed/\(source)?playsinline=1&autoplay=1&start=\(offset)")!)
            request.setValue(identity,forHTTPHeaderField:"Referer")
            player.load(request)
        }
    }
    func releasePlayer() {
        video?.pauseAllMediaPlayback(completionHandler:nil)
        video?.stopLoading()
        video?.removeFromSuperview()
        video = nil
    }
}

private final class HandoffEditor: UIViewController {
    var requestID: String?
    var hasImage = false
    var prompt = ""
    var finish: ((Result<String,Error>)->Void)?
    private let text = UITextView()
    private let tip = UILabel()
    override func viewDidLoad() {
        super.viewDidLoad()
        title="ChatGPT reply"; view.backgroundColor = .systemBackground
        navigationItem.leftBarButtonItem=UIBarButtonItem(barButtonSystemItem:.cancel,target:self,action:#selector(cancel))
        navigationItem.rightBarButtonItem=UIBarButtonItem(title:"Use reply",style:.done,target:self,action:#selector(done))
        let prefill = UIButton(type:.system)
        prefill.setTitle("Open ChatGPT with request",for:.normal)
        prefill.addTarget(self,action:#selector(openDraft),for:.touchUpInside)
        prefill.isHidden = GPTDraft.chat(prompt) == nil
        tip.text = prefill.isHidden
            ? "Copy the request and send it in ChatGPT. Return here to paste the reply."
            : "Opening with the request puts it in a link that may appear in browser history. Review it in ChatGPT, then paste the reply here."
        if hasImage {
            tip.text = "Attach your screenshot in ChatGPT before sending. Only the text transfers here. " + (tip.text ?? "")
        }
        tip.numberOfLines=0
        tip.font = .preferredFont(forTextStyle:.subheadline)
        let open=UIButton(type:.system);open.setTitle("Copy request and open ChatGPT",for:.normal)
        open.addTarget(self,action:#selector(openChat),for:.touchUpInside)
        text.font = .preferredFont(forTextStyle:.body);text.layer.borderWidth=1;text.layer.borderColor=UIColor.separator.cgColor
        text.accessibilityLabel="Paste ChatGPT reply";text.autocorrectionType = .no
        let stack=UIStackView(arrangedSubviews:[tip,prefill,open,text]);stack.axis = .vertical;stack.spacing=8
        view.addSubview(stack);stack.translatesAutoresizingMaskIntoConstraints=false
        NSLayoutConstraint.activate([stack.topAnchor.constraint(equalTo:view.safeAreaLayoutGuide.topAnchor,constant:16),
            stack.leadingAnchor.constraint(equalTo:view.layoutMarginsGuide.leadingAnchor),
            stack.trailingAnchor.constraint(equalTo:view.layoutMarginsGuide.trailingAnchor),
            stack.bottomAnchor.constraint(equalTo:view.keyboardLayoutGuide.topAnchor,constant:-12)])
    }
    @objc private func openDraft() {
        guard let url = GPTDraft.chat(prompt) else { return }
        UIApplication.shared.open(url,options:[:]) { [weak self] opened in
            if !opened { self?.tip.text = "Could not open this link. Use Copy request below." }
        }
    }
    @objc private func openChat() {
        UIPasteboard.general.setItems([[UTType.utf8PlainText.identifier:prompt]],options:[.localOnly:true,.expirationDate:Date().addingTimeInterval(1200)])
        UIApplication.shared.open(URL(string:"https://chatgpt.com/")!)
    }
    @objc func cancel() { complete(.failure(HomesteadError("Handoff canceled."))) }
    @objc private func done() {
        let result=text.text.trimmingCharacters(in:.whitespacesAndNewlines)
        if !result.isEmpty { complete(.success(result)) }
    }
    private func complete(_ result:Result<String,Error>) {let fn=finish;finish=nil;fn?(result)}
}

// Separate delegate so the number picker still allows picking a single property.
private final class ContactSelection: NSObject, CNContactPickerDelegate {
    let done: ([[String:String]]) -> Void
    init(_ done: @escaping ([[String:String]]) -> Void) { self.done = done }
    func contactPickerDidCancel(_ picker: CNContactPickerViewController) { done([]) }
    func contactPicker(_ picker: CNContactPickerViewController, didSelect contacts: [CNContact]) {
        var photoBudget = 750000
        done(contacts.map { contact in
            let mobile = contact.phoneNumbers.first { $0.label == CNLabelPhoneNumberMobile || $0.label == CNLabelPhoneNumberiPhone }
            let email = contact.emailAddresses.first.map { $0.value as String } ?? ""
            var card = ["name":CNContactFormatter.string(from:contact,style:.fullName) ?? "",
                    "phone":(mobile ?? contact.phoneNumbers.first)?.value.stringValue ?? "",
                    "email":email]
            if photoBudget > 0, contact.isKeyAvailable(CNContactThumbnailImageDataKey),
               let data = contact.thumbnailImageData, let image = UIImage(data:data),
               let thumb = image.preparingThumbnail(of:CGSize(width:72,height:72)),
               let bytes = thumb.jpegData(compressionQuality:0.78) {
                let photo = "data:image/jpeg;base64," + bytes.base64EncodedString()
                card["photo"] = photo
                photoBudget -= photo.utf8.count
            }
            return card
        })
    }
}

// Request only names and the address type being filled. Enumerate on a worker,
// return at most eight choices, and release the records as the cursor advances.
private enum InviteDirectory {
    typealias Reply = @MainActor @Sendable ([[String:String]], String, Bool) -> Void

    static var permission: String {
        let status = CNContactStore.authorizationStatus(for:.contacts)
        if #available(iOS 18.0, *), status == .limited { return "limited" }
        switch status {
        case .authorized: return "allowed"
        case .notDetermined: return "ask"
        case .restricted: return "restricted"
        default: return "blocked"
        }
    }

    static func search(field:String, query:String, status:String, reply:@escaping Reply) {
        let roster = field == "name", phone = field == "phone"
        var keys = [CNContactFormatter.descriptorForRequiredKeys(for:.fullName)]
        if roster || phone { keys.append(CNContactPhoneNumbersKey as CNKeyDescriptor) }
        if roster || !phone { keys.append(CNContactEmailAddressesKey as CNKeyDescriptor) }
        let request = CNContactFetchRequest(keysToFetch:keys)
        request.sortOrder = .userDefault
        var matches = InviteMatches(phone:phone, query:query)
        var rows: [[String:String]] = []
        func send(_ batch:[[String:String]], _ result:String, _ more:Bool) {
            DispatchQueue.main.async { reply(batch, result, more) }
        }
        do {
            try CNContactStore().enumerateContacts(with:request) { contact, stop in
                if Task.isCancelled { stop.pointee = true; return }
                let name = CNContactFormatter.string(from:contact,style:.fullName) ?? ""
                guard name.utf16.count <= 512 else { return }
                if roster {
                    guard !name.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty else { return }
                    let mobile = contact.phoneNumbers.first { $0.label == CNLabelPhoneNumberMobile || $0.label == CNLabelPhoneNumberiPhone }
                    let number = (mobile ?? contact.phoneNumbers.first)?.value.stringValue ?? ""
                    let email = contact.emailAddresses.first.map { $0.value as String } ?? ""
                    rows.append(["name":name, "phone":number.utf16.count <= 254 ? number : "",
                                 "email":email.utf16.count <= 254 ? email : ""])
                    if rows.count == 250 { send(rows,status,true); rows = [] }
                    return
                }
                let values = phone ? contact.phoneNumbers.map { $0.value.stringValue } : contact.emailAddresses.map { $0.value as String }
                for raw in values {
                    let value = raw.trimmingCharacters(in:.whitespacesAndNewlines)
                    if matches.add(name:name, value:value) {
                        rows.append(["name":name, "value":value])
                        if rows.count == 8 { stop.pointee = true; return }
                    }
                }
            }
            if !Task.isCancelled { send(rows,status,false) }
        } catch {
            send([], permission == "blocked" || permission == "restricted" ? "denied" : "error", false)
        }
    }
}

private struct InviteMatches {
    private var seen = Set<String>()
    private let phone: Bool, text: String, digits: String
    private static func number(_ value:String) -> String {
        let digits = value.filter { $0.isASCII && $0.isNumber }
        return digits.count == 11 && digits.first == "1" ? String(digits.dropFirst()) : digits
    }
    init(phone:Bool, query:String) {
        self.phone = phone
        let trimmed = query.trimmingCharacters(in:.whitespacesAndNewlines)
        text = trimmed.lowercased()
        digits = phone && trimmed.allSatisfy { "+(). 0123456789-".contains($0) } ? Self.number(trimmed) : ""
    }
    mutating func add(name:String, value:String) -> Bool {
        guard !value.isEmpty, value.utf16.count <= 254 else { return false }
        let key = phone ? Self.number(value) : value.lowercased()
        guard !key.isEmpty else { return false }
        let address = phone ? !digits.isEmpty && value.filter({ $0.isASCII && $0.isNumber }).contains(digits) : key.contains(text)
        guard text.isEmpty || address || name.range(of:text,options:[.caseInsensitive,.diacriticInsensitive]) != nil else { return false }
        return seen.insert(key).inserted
    }
}

@MainActor private final class InviteSelection: NSObject, CNContactPickerDelegate {
    private let phone: Bool, reply: InviteDirectory.Reply
    init(phone:Bool, reply:@escaping InviteDirectory.Reply) { self.phone = phone; self.reply = reply }
    func contactPickerDidCancel(_ picker:CNContactPickerViewController) { reply([],"cancel",false) }
    func contactPicker(_ picker:CNContactPickerViewController, didSelect contact:CNContact) {
        let value = phone ? contact.phoneNumbers.first?.value.stringValue : contact.emailAddresses.first.map { $0.value as String }
        selected(contact, value)
    }
    func contactPicker(_ picker:CNContactPickerViewController, didSelect property:CNContactProperty) {
        let value = phone ? (property.value as? CNPhoneNumber)?.stringValue : (property.value as? String)
        selected(property.contact, value)
    }
    private func selected(_ contact:CNContact, _ raw:String?) {
        guard let value = raw?.trimmingCharacters(in:.whitespacesAndNewlines), !value.isEmpty, value.utf16.count <= 254 else {
            reply([],"error",false); return
        }
        let name = CNContactFormatter.string(from:contact,style:.fullName) ?? ""
        reply([["name":name, "value":value]],"ok",false)
    }
}
