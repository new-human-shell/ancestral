import UIKit
import PhotosUI
import Darwin
import UniformTypeIdentifiers
import AVFoundation
import CryptoKit

private struct TubeFailure: LocalizedError {
    let message: String
    init(_ message: String) { self.message = message }
    var errorDescription: String? { message }
}

// This inventory never accepts a path or a file URL from JavaScript. A save
// destination doesn't grant Videos permission to list the other files there.
struct TubeMovie: Sendable {
    static let movie = "https://raw.githubusercontent.com/new-human-shell/yhwh-el/521d2a00725f71b4e46d2e853aa1070aee309704/share/yhwh/assets/songs/spread-sheet-music.mp4"
    static func validSource(_ source: String) -> Bool {
        source == "astounding" || source.range(of:#"\A[A-Za-z0-9_-]{11}\z"#,options:.regularExpression) != nil
    }

    // Only the download and inventory operations recognize the alternate cuts.
    // The standard player still accepts exactly its original recording IDs.
    struct Animation: Sendable {
        let recording: String
        let name: String
        let root: String
        let size: Int
        let sha256: String
    }
    static let animations = [
        "pixel-chandelier": Animation(recording:"2vjPBrBU-TM",name:"Chandelier-Yahweh.mp4",
                                      root:"https://ld0.org/ancestral/tubes/v4/",
                                      size:193535684,sha256:"27a92bb800b18796a7c5d930d7eba17338a1823293f154f7b2812ff87f0e0feb"),
        "pixel-chandelier-v2": Animation(recording:"2vjPBrBU-TM",name:"Chandelier-Yahweh-V2.mp4",
                                         root:"https://ld0.org/ancestral/tubes/v5/",
                                         size:247832995,sha256:"5ae49441ec45f9aaeceec161e5f8b13a0fb8a129843f155a5724bfe7594f8380"),
        "pixel-chandelier-v3": Animation(recording:"2vjPBrBU-TM",name:"Chandelier-Yahweh-V3.mp4",
                                         root:"https://ld0.org/ancestral/tubes/v12/",
                                         size:245724426,sha256:"231cf6e3e37ab00b9efab356be83120db5f452c0dbf72b6aab7a49e581be002e"),
        "pixel-church": Animation(recording:"PVjiKRfKpPI",name:"Take-Me-to-Church-Yahweh.mp4",
                                  root:"https://ld0.org/ancestral/tubes/v4/",
                                  size:50870485,sha256:"82938902d9b0c3564592dab27c183fcf1ea9c04424eba62febef6861f6b7bb90"),
        "pixel-church-v2": Animation(recording:"PVjiKRfKpPI",name:"Take-Me-to-Church-Yahweh-V2.mp4",
                                     root:"https://ld0.org/ancestral/tubes/v5/",
                                     size:115424940,sha256:"59531ad0f2f5b358a4a25f7f872b3b448330422e3ca7d9bc697e737a1e0d2065"),
        "pixel-church-v3": Animation(recording:"PVjiKRfKpPI",name:"Take-Me-to-Church-Yahweh-V3.mp4",
                                     root:"https://ld0.org/ancestral/tubes/v12/",
                                     size:120706889,sha256:"d095bb4eb716620f3a686595648b4974d800306619a2feeac2ee3176cc970f60"),
        "pixel-bound-2": Animation(recording:"BBAtAM7vtgc",name:"Bound-2-Yahweh.mp4",
                                   root:"https://ld0.org/ancestral/tubes/v6/",
                                   size:187858481,sha256:"cc9f8e966b7551d58cd7d6748f3f97f61d9781cb0df6cec2c21f908bf2552cf0"),
        "pixel-milk-honey": Animation(recording:"YHWH_SHORT1",name:"Milk-and-Honey-Yahweh.mp4",
                                      root:"https://ld0.org/ancestral/tubes/v7/",
                                      size:58205859,sha256:"c3f0c0c7e7041a4c27954f01028d1f8d227a00230dc5706964ca3e82ea47cb88"),
        "pixel-milk-honey-v2": Animation(recording:"YHWH_SHORT1",name:"Milk-and-Honey-Yahweh-V2.mp4",
                                         root:"https://ld0.org/ancestral/tubes/v15/",
                                         size:67516261,sha256:"dbc6b966ac57c53f45fcb8051409a632b4f9bf84d939e625a8089008f143bf29"),
        "pixel-milk-honey-v3": Animation(recording:"YHWH_SHORT1",name:"Milk-and-Honey-Yahweh-V3.mp4",
                                         root:"https://ld0.org/ancestral/tubes/v19/",
                                         size:67519339,sha256:"b30f97e161268ea7cf1c78580412012a683107519d5ceb1d28075ffbeb0f1e3c"),
        "pixel-milk-honey-v4": Animation(recording:"YHWH_SHORT1",name:"Milk-and-Honey-Yahweh-V4.mp4",
                                         root:"https://ld0.org/ancestral/tubes/v20/",
                                         size:71629066,sha256:"fecb0c37eddd79c37752e0a8cc434717008d5debcc0e791b11f43eaec9afc9a4"),
        "pixel-100-years": Animation(recording:"YHWH_SHORT2",name:"100-Years-Yahweh.mp4",
                                     root:"https://ld0.org/ancestral/tubes/v7/",
                                     size:59380169,sha256:"271e9c185f939a71f6ad4255e06dc9fcc1f6003c79a36ccd46bba650eca70eda"),
        "pixel-100-years-v2": Animation(recording:"YHWH_SHORT2",name:"100-Years-Yahweh-V2.mp4",
                                        root:"https://ld0.org/ancestral/tubes/v15/",
                                        size:69774593,sha256:"33c1a7cfdd67933a42d670620fa5ffd9bf635d6f837e860e0326da8f80e6ed9e"),
        "pixel-elastic-heart": Animation(recording:"KWZGAExj-es",name:"Elastic-Heart-Yahweh.mp4",
                                          root:"https://ld0.org/ancestral/tubes/v8/",
                                          size:178990560,sha256:"2823d38c0352be579f74c58742383ac59e7edca73b83212b04b0b5a0bc800c79"),
        "pixel-elastic-heart-v2": Animation(recording:"KWZGAExj-es",name:"Elastic-Heart-YHWH-Abraham-V2.mp4",
                                             root:"https://ld0.org/ancestral/tubes/v11/",
                                             size:302155075,sha256:"1932b85236438b25156cd2131e9d82571f3d1d41bd4cf0448d4414f422cd05ad"),
        "pixel-gods-perspective": Animation(recording:"YHWH_PIANO1",name:"From-Gods-Perspective-YHWH.mp4",
                                            root:"https://ld0.org/ancestral/tubes/v9/",
                                            size:204210610,sha256:"e850a0b6d4f049ebd0b8bb839623a686b58c84e4eb895016dcb96f8ecf743bbe"),
        "pixel-my-eyes": Animation(recording:"YHWH_EYES01",name:"My-Eyes.mp4",
                                   root:"https://ld0.org/ancestral/tubes/v14/",
                                   size:147043447,sha256:"a32c6ee5815da74ca9041708b26ca050bbfadcd48206e5ae0964d52f28aa59bd"),
        "pixel-my-eyes-v2": Animation(recording:"YHWH_EYES01",name:"My-Eyes-V2.mp4",
                                      root:"https://ld0.org/ancestral/tubes/v18/",
                                      size:161135484,sha256:"f6c70b1169a4b548fd973d4620991a73edebff47d41bd2e4ff2a2c212aba161e"),
        "pixel-milkshake": Animation(recording:"YHWH_SHAKE1",name:"I-Drink-Your-Milkshake-YHWH.mp4",
                                     root:"https://ld0.org/ancestral/tubes/v10/",
                                     size:55746533,sha256:"c4413a652071794411095e2fa628d60948dcf6286301476570048276a325fa68"),
        "pixel-milkshake-v2": Animation(recording:"YHWH_SHAKE1",name:"I-Drink-Your-Milkshake-YHWH-V2.mp4",
                                        root:"https://ld0.org/ancestral/tubes/v16/",
                                        size:107619378,sha256:"318a83ec841c45f30b2bc52fbebfab5c35eda8be408d9d2c3087e6ade912c0a4")
    ]
    private static func baseName(_ name: String) -> String {
        name.lowercased().replacingOccurrences(of:#"\s*\(\d+\)(?=\.[a-z0-9]+$)"#,with:"",options:.regularExpression)
    }
    private static let retired = ["chandelier-starlight.mp4","take-me-to-church-reanimated.mp4","chandelier-reanimated.mp4","chandelier-reanimated.webm","chandelier-ancestral.webm"]
    static func reserved(_ name: String) -> Bool {
        let base = baseName(name)
        return retired.contains(base) || animations.values.contains { $0.name.lowercased() == base }
    }

    static func validDownload(_ source: String) -> Bool {
        animations[source] != nil || validSource(source)
    }

    static let locations = ["movies":"Movies/Ancestral", "music":"Music/Ancestral", "downloads":"Downloads"]
    static func location(_ key: String) -> URL? {
        guard let path = locations[key] else { return nil }
        let url = URL.documentsDirectory.resolvingSymlinksInPath().appendingPathComponent(path,isDirectory:true)
        guard url.resolvingSymlinksInPath().path == url.path else { return nil }
        return url
    }

    private struct Receipt: Codable, Equatable, Sendable {
        let source, folder, name: String
        let size: Int
        let modified: Date?
    }
    private static var receipts: [Receipt] {
        get {
            guard let data = UserDefaults.standard.data(forKey:"tubes.saved.v1") else { return [] }
            return (try? PropertyListDecoder().decode([Receipt].self,from:data)) ?? []
        }
        set {
            if let data = try? PropertyListEncoder().encode(newValue) {
                UserDefaults.standard.set(data,forKey:"tubes.saved.v1")
            }
        }
    }
    static func remember(_ file: URL, source: String, folder: String) {
        guard let info = try? file.resourceValues(forKeys:[.fileSizeKey,.contentModificationDateKey]),
              let size = info.fileSize, size > 0 else { return }
        let saved = Receipt(source:source,folder:folder,name:file.lastPathComponent,
                            size:size,modified:info.contentModificationDate)
        let previous = receipts.filter { $0.folder != folder || $0.name != saved.name }
        receipts = [saved] + Array(previous.prefix(511))
    }

    let url: URL
    let scope: URL?
    let size: Int
    let modified: Date?
    let source: String?
    var temporary: LocalCopy?
    private var receipt: Receipt?
    var removable: Bool { receipt?.modified != nil }
    var stale = false
    var format: String { url.pathExtension.lowercased() }
    var mime: String {
        switch format {
        case "mp3": return "audio/mpeg"
        case "mov": return "video/quicktime"
        case "webm": return "video/webm"
        default: return "video/mp4"
        }
    }

    private static let keys: Set<URLResourceKey> = [.isRegularFileKey,.isSymbolicLinkKey,.isReadableKey,
        .fileSizeKey,.contentModificationDateKey,.ubiquitousItemDownloadingStatusKey]
    private static func attributes(_ file: URL) -> URLResourceValues? {
        guard file.isFileURL, ["mp4","mp3","mov","m4v","webm"].contains(file.pathExtension.lowercased()),
              !file.lastPathComponent.hasPrefix("."),
              let info = try? file.resourceValues(forKeys:keys), info.isRegularFile == true,
              info.isSymbolicLink != true, info.isReadable != false, (info.fileSize ?? 0) > 0,
              info.ubiquitousItemDownloadingStatus != .notDownloaded else { return nil }
        return info
    }

    // Files returns security-scoped URLs. Keep them in memory only for the
    // current Videos queue, and never turn a cloud placeholder into a stream.
    static func picked(_ urls: [URL]) async -> [TubeMovie] {
        urls.compactMap { url in
            guard url.isFileURL, ["mp4","mov","m4v"].contains(url.pathExtension.lowercased()) else { return nil }
            let scoped = url.startAccessingSecurityScopedResource()
            defer { if scoped { url.stopAccessingSecurityScopedResource() } }
            let file = url.resolvingSymlinksInPath()
            // A selection from Ancestral's own Documents needs no extra grant.
            guard scoped || file.path.hasPrefix(URL.documentsDirectory.resolvingSymlinksInPath().path + "/") else { return nil }
            guard let info = attributes(url), let size = info.fileSize else { return nil }
            return TubeMovie(url:file,scope:scoped ? url : nil,size:size,
                             modified:info.contentModificationDate,source:nil)
        }
    }

    // The Photos picker lends its file only until the provider callback
    // returns. Keep a private copy until the last handle or reader goes away.
    final class LocalCopy: Sendable {
        private static let directory: URL = {
            let root = FileManager.default.temporaryDirectory.resolvingSymlinksInPath()
                .appendingPathComponent("HomeMovies",isDirectory:true)
            try? FileManager.default.removeItem(at:root) // Left over after a process kill.
            return root
        }()
        let file: URL
        let name: String
        init(_ source: URL) throws {
            name = source.lastPathComponent
            file = Self.directory.appendingPathComponent(UUID().uuidString).appendingPathExtension(source.pathExtension)
            try FileManager.default.createDirectory(at:Self.directory,withIntermediateDirectories:true)
            try FileManager.default.copyItem(at:source,to:file)
        }
        deinit { try? FileManager.default.removeItem(at:file) }
    }

    static func photoVideo(_ provider: NSItemProvider) async -> TubeMovie? {
        await withCheckedContinuation { continuation in
            provider.loadFileRepresentation(forTypeIdentifier:UTType.movie.identifier) { url,_ in
                guard let url, ["mp4","mov","m4v"].contains(url.pathExtension.lowercased()),
                      let original = attributes(url), let copy = try? LocalCopy(url),
                      let info = attributes(copy.file), let size = info.fileSize, original.fileSize == size else {
                    continuation.resume(returning:nil)
                    return
                }
                continuation.resume(returning:TubeMovie(url:copy.file,scope:nil,size:size,
                    modified:info.contentModificationDate,source:nil,temporary:copy))
            }
        }
    }

    // A folder explicitly chosen in Videos grants read access to its tree.
    // Rebuild from disk on each visit. Keep only metadata until playback.
    struct VideoFolder: Sendable {
        let label: String
        var renewed: Data?
        var movies = [String:TubeMovie]()
        var rows = [[String:String]]()
    }

    static func scanVideoFolder(_ key: String, bookmark: Data) async -> VideoFolder? {
        var stale = false
        guard let folder = try? URL(resolvingBookmarkData:bookmark,options:[],relativeTo:nil,
                                    bookmarkDataIsStale:&stale), folder.isFileURL else { return nil }
        let scoped = folder.startAccessingSecurityScopedResource()
        defer { if scoped { folder.stopAccessingSecurityScopedResource() } }
        let root = folder.resolvingSymlinksInPath()
        let documents = URL.documentsDirectory.resolvingSymlinksInPath().path
        guard scoped || root.path == documents || root.path.hasPrefix(documents + "/"),
              let info = try? root.resourceValues(forKeys:[.isDirectoryKey,.isReadableKey]),
              info.isDirectory == true, info.isReadable != false,
              let entries = FileManager.default.enumerator(at:root,
                  includingPropertiesForKeys:Array(keys), options:[.skipsHiddenFiles,.skipsPackageDescendants],
                  errorHandler:{ _,_ in !Task.isCancelled }) // Skip unreadable children, keep their siblings.
        else { return nil }
        var result = VideoFolder(label:folder.lastPathComponent)
        if stale {
            result.renewed = try? folder.bookmarkData(options:.minimalBookmark,
                                                      includingResourceValuesForKeys:nil,relativeTo:nil)
        }
        let prefix = root.path + "/"
        for case let file as URL in entries {
            if Task.isCancelled { return nil }
            guard file.path.hasPrefix(prefix), ["mp4","mov","m4v","webm"].contains(file.pathExtension.lowercased()),
                  let metadata = attributes(file), let size = metadata.fileSize else { continue }
            // The relative path distinguishes equal names in different subfolders.
            // Only the digest and the display name leave the native process.
            let identity = key + "/" + String(file.path.dropFirst(prefix.count))
            let id = SHA256.hash(data:Data(identity.utf8)).map { String(format:"%02x",$0) }.joined()
            result.movies[id] = TubeMovie(url:file,scope:scoped ? folder : nil,size:size,
                                          modified:metadata.contentModificationDate,source:nil)
            result.rows.append(["key":id,"name":file.lastPathComponent])
        }
        result.rows.sort { ($0["name"] ?? "").localizedStandardCompare($1["name"] ?? "") == .orderedAscending }
        return result
    }

    // An async non-actor function keeps directory and provider I/O off the UI.
    static func scan(_ sources: Set<String>, grants: [String:Data]) async -> [TubeMovie] {
        let saved = receipts
        var index = [String:Receipt]()
        for item in saved { index[item.folder + "/" + item.name] = item }
        var found = [TubeMovie](), seen = Set<String>()
        func add(_ file: URL, key: String, scope: URL? = nil) {
            guard ["mp4","mp3","webm"].contains(file.pathExtension.lowercased()), !seen.contains(file.path),
                  let info = attributes(file), let size = info.fileSize else { return }
            let saved = index[key + "/" + file.lastPathComponent]
            let receipt = saved?.size == size && saved?.modified == info.contentModificationDate ? saved : nil
            let owner = receipt?.source
            let requested = owner.map { sources.contains($0) } ?? false
            if scope != nil && !requested { return }
            // An older receipt can identify a removable copy, never the new cut.
            // Ignore unmanaged older files without deleting them from Files.
            let base = baseName(file.lastPathComponent)
            var outdated = false
            if let owner, let film = animations[owner] {
                outdated = film.name.lowercased() != base || film.size != size
            } else if owner == nil {
                if retired.contains(base) { return }
                if let film = animations.values.first(where:{ $0.name.lowercased() == base }), film.size != size { return }
            }
            seen.insert(file.path)
            found.append(TubeMovie(url:file,scope:scope,size:size,modified:info.contentModificationDate,
                                   source:owner,receipt:requested ? receipt : nil,stale:outdated))
        }
        // Look up known names directly, even in folders too large to enumerate.
        var checked = [String:Int]()
        for item in saved where sources.contains(item.source) {
            guard !Task.isCancelled else { return [] }
            guard checked[item.source,default:0] < 16, item.name == (item.name as NSString).lastPathComponent,
                  !item.name.contains("/") else { continue }
            checked[item.source,default:0] += 1
            if let folder = location(item.folder) {
                add(folder.appendingPathComponent(item.name), key:item.folder)
            } else if let bookmark = grants[item.folder] {
                var stale = false
                guard let folder = try? URL(resolvingBookmarkData:bookmark,options:[],
                                             relativeTo:nil,bookmarkDataIsStale:&stale),
                      folder.isFileURL, folder.startAccessingSecurityScopedResource() else { continue }
                defer { folder.stopAccessingSecurityScopedResource() }
                let root = folder.resolvingSymlinksInPath()
                add(root.appendingPathComponent(item.name),key:item.folder,scope:folder)
            }
        }
        for key in ["movies","music","downloads"] {
            guard !Task.isCancelled, let folder = location(key),
                  let entries = FileManager.default.enumerator(at:folder,includingPropertiesForKeys:Array(keys),
                      options:[.skipsHiddenFiles,.skipsSubdirectoryDescendants,.skipsPackageDescendants]) else { continue }
            let limit = found.count + 512
            for case let file as URL in entries.prefix(2048) {
                if Task.isCancelled || found.count >= limit { break }
                add(file,key:key)
            }
        }
        return found
    }

    // Only the one-use native movies handle and our original receipt authorize
    // removal. A folder listing, a picked video or a matching name never does.
    func removeDownload() async -> Bool {
        guard let receipt, let modified, receipt.modified == modified,
              source == receipt.source, url.lastPathComponent == receipt.name else { return false }
        if let scope, !scope.startAccessingSecurityScopedResource() { return false }
        defer { scope?.stopAccessingSecurityScopedResource() }
        guard let root = scope?.resolvingSymlinksInPath() ?? Self.location(receipt.folder),
              url.deletingLastPathComponent().path == root.path else { return false }
        var issue: NSError?
        var removed = false
        NSFileCoordinator().coordinate(writingItemAt:url,options:.forDeleting,error:&issue) { target in
            // New URL avoids prefetched directory metadata. Never recursively
            // remove a directory or follow a substituted symlink.
            let file = URL(fileURLWithPath:target.path)
            guard target.path == url.path, file.resolvingSymlinksInPath().path == url.path,
                  Self.receipts.contains(receipt), let info = Self.attributes(file),
                  info.fileSize == receipt.size, info.contentModificationDate == modified else { return }
            removed = Darwin.unlink(file.path) == 0
        }
        guard removed else { return false }
        Self.receipts = Self.receipts.filter { $0 != receipt }
        return true
    }

    // Open a fresh descriptor per WebKit range. Never hold a Files permission
    // between requests or read an entire movie into memory.
    actor Stream {
        private var scope: URL?
        private var temporary: LocalCopy?
        private var file: FileHandle?
        // The background player keeps one access grant for the life of
        // its AVPlayerItem. It gets the same validation as a WebKit range.
        func localURL(_ movie: TubeMovie) throws -> URL {
            try Task.checkCancellation()
            temporary = movie.temporary
            if let folder = movie.scope {
                guard folder.startAccessingSecurityScopedResource() else { throw URLError(.noPermissionsToReadFile) }
                scope = folder
            }
            let url = URL(fileURLWithPath:movie.url.path)
            guard let info = TubeMovie.attributes(url), info.fileSize == movie.size,
                  info.contentModificationDate == movie.modified,
                  url.deletingLastPathComponent().resolvingSymlinksInPath().path ==
                      movie.url.deletingLastPathComponent().path else { throw URLError(.fileDoesNotExist) }
            return url
        }
        func open(_ movie: TubeMovie, offset: Int) throws {
            let url = try localURL(movie)
            let fd = Darwin.open(url.path, O_RDONLY | O_CLOEXEC | O_NOFOLLOW | O_NONBLOCK)
            guard fd >= 0 else { throw URLError(.cannotOpenFile) }
            let handle = FileHandle(fileDescriptor:fd,closeOnDealloc:true)
            file = handle
            guard try handle.seekToEnd() == UInt64(movie.size) else { throw URLError(.cannotOpenFile) }
            try handle.seek(toOffset:UInt64(offset))
        }
        func read(_ count: Int) throws -> Data {
            try Task.checkCancellation()
            guard let chunk = try file?.read(upToCount:min(count,256 * 1024)), !chunk.isEmpty
            else { throw URLError(.cannotDecodeContentData) }
            return chunk
        }
        deinit {
            try? file?.close()
            scope?.stopAccessingSecurityScopedResource()
        }
    }
}

// Keep Files bookmarks and paths on this device. Only a display label and
// random handle cross the bridge. The system picker grants each new location.
@MainActor
final class TubeFiles: NSObject, UIDocumentPickerDelegate, PHPickerViewControllerDelegate {
    private typealias Reply = ([String:Any]) -> Void
    private var picking: Reply?
    private weak var videoPicker: UIDocumentPickerViewController?
    private weak var videoFolderPicker: UIDocumentPickerViewController?
    private var selection: Task<Void,Never>?
    private let settings = "tubes.folders.v1"
    private var folders: [String:[String:Any]] {
        get { UserDefaults.standard.dictionary(forKey:settings) as? [String:[String:Any]] ?? [:] }
        set { UserDefaults.standard.set(newValue, forKey:settings) }
    }
    private let videoSettings = "videos.folders.v1"
    private var videoFolders: [String:[String:Any]] {
        get { UserDefaults.standard.dictionary(forKey:videoSettings) as? [String:[String:Any]] ?? [:] }
        set { UserDefaults.standard.set(newValue,forKey:videoSettings) }
    }
    private var folderScan: Task<Void,Never>?
    private var folderMovies = [String:[String:TubeMovie]]()
    // A search or a long press can overlap an open version chooser. Keep a
    // bounded set of independent lookups and consume each handle at most once.
    private let lookupLimit = 4
    private var scans = [Task<Void,Never>]()
    private var inventory: Task<Void,Never>?
    private var choices = [[String:TubeMovie]]()
    private func consume(_ key: String) -> TubeMovie? {
        for index in choices.indices {
            if let file = choices[index].removeValue(forKey:key) { return file }
        }
        return nil
    }
    private(set) var playing = [String:TubeMovie]()
    private var videoHandles = Set<String>()
    let soundtrack = LocalSoundtrack()
    func clearPlayback() {
        for scan in scans { scan.cancel() }
        scans.removeAll()
        inventory?.cancel()
        selection?.cancel()
        folderScan?.cancel()
        folderMovies.removeAll()
        picking = nil
        soundtrack.stop()
        choices.removeAll()
        playing.removeAll()
        videoHandles.removeAll()
    }
    private func release(_ path: String) {
        soundtrack.stop(url:path)
        playing.removeValue(forKey:path)
        videoHandles.remove(path)
    }
    private func register(_ file: TubeMovie) -> String {
        let path = "/tube-movies/" + UUID().uuidString.lowercased() + "." + file.format
        playing[path] = file
        return path
    }
    private var task: Task<Void,Never>?
    private var removing = false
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
        case "movies", "inventory":
            let shelf = op == "inventory"
            let requested = shelf ? (body["sources"] as? [String]) : (body["source"] as? String).map { [$0] }
            guard let sources = requested, (1...128).contains(sources.count),
                  sources.allSatisfy(TubeMovie.validDownload)
            else { send(["movies":[]]); return }
            if shelf { inventory?.cancel() }
            else if scans.count >= lookupLimit { scans.removeFirst().cancel() }
            let grants = folders.compactMapValues { $0["bookmark"] as? Data }
            let lookup = Task {
                var ids = Set(sources)
                // Include the original and every cut even in external folders.
                ids.formUnion(sources.compactMap { TubeMovie.animations[$0]?.recording })
                for (source,film) in TubeMovie.animations where ids.contains(film.recording) {
                    ids.insert(source)
                }
                let files = await TubeMovie.scan(ids,grants:grants)
                guard !Task.isCancelled else { send(["movies":[]]); return }
                var batch = [String:TubeMovie]()
                let result = files.enumerated().map { index, file -> [String:Any] in
                    let key = shelf ? String(index) : UUID().uuidString
                    if !shelf { batch[key] = file }
                    var row: [String:Any] = ["key":key,"name":file.url.lastPathComponent]
                    if let source = file.source { row["source"] = source }
                    if file.removable { row["removable"] = true }
                    if file.stale { row["stale"] = true }
                    return row
                }
                if !shelf {
                    if choices.count >= lookupLimit { choices.removeFirst() }
                    choices.append(batch)
                }
                send(["movies":result])
            }
            if shelf { inventory = lookup } else { scans.append(lookup) }
        case "removeTubeDownload":
            guard task == nil, !removing else { send(["error":"Finish the current download first."]); return }
            guard UIApplication.shared.applicationState == .active,
                  let source = body["source"] as? String, TubeMovie.validDownload(source),
                  let key = body["key"] as? String, let file = consume(key),
                  file.removable, file.source == source
            else { send(["error":"Choose the download again in Tubes."]); return }
            removing = true
            Task {
                defer { removing = false }
                guard await file.removeDownload() else {
                    send(["error":"Couldn’t remove this download. Check the file in Files."]); return
                }
                for (path, item) in playing where item.url == file.url { release(path) }
                choices = choices.map { batch in batch.filter { $0.value.url != file.url } }
                send(["removed":true])
            }
        case "videoFolders":
            listVideoFolders(send)
        case "removeVideoFolder":
            guard let key = body["folder"] as? String else { send(["removed":false]); return }
            folderScan?.cancel()
            videoFolders.removeValue(forKey:key)
            folderMovies.removeValue(forKey:key)
            send(["removed":true])
        case "play", "openVideo":
            guard let key = body["key"] as? String else { send(["error":"File unavailable."]); return }
            let item = op == "openVideo" ? folderMovies.values.lazy.compactMap { $0[key] }.first
                                         : consume(key)
            guard let file = item, !file.stale else { send(["error":"File unavailable."]); return }
            if playing.count - videoHandles.count >= 4,
               let old = playing.keys.first(where:{ !videoHandles.contains($0) }) { release(old) }
            send(["url":register(file)])
        case "soundtrack", "soundtrackStop":
            guard let path = body["url"] as? String, let file = playing[path],
                  let token = body["token"] as? String, (1...128).contains(token.utf8.count)
            else { return }
            if op == "soundtrackStop" { soundtrack.stop(url:path,token:token) }
            else { soundtrack.update(body,url:path,token:token,movie:file) }
        case "release":
            if let path = body["url"] as? String { release(path) }
            send(["released":true])
        case "folders":
            let saved = folders.compactMap { (key, row) -> [String:String]? in
                guard let label = row["label"] as? String else { return nil }
                return ["key":key, "label":label]
            }.sorted { ($0["label"] ?? "") < ($1["label"] ?? "") }
            send(["folders":[["key":"downloads", "label":"Downloads"]] + saved, "browse":false])
        case "pick", "pickVideos", "addVideoFolder":
            guard picking == nil, host.presentedViewController == nil, UIApplication.shared.applicationState == .active
            else { send(["error":"Close the other window and try again."]); return }
            picking = send
            if op == "pickVideos" { chooseVideos(from:host) }
            else { openFiles(from:host,videos:false,videoFolder:op == "addVideoFolder") }
        case "start":
            guard task == nil, !removing else { send(["error":"Finish the current download first."]); return }
            guard UIApplication.shared.applicationState == .active,
                  let source = body["source"] as? String, TubeMovie.validDownload(source),
                  let format = body["format"] as? String,
                  let name = body["name"] as? String, name.utf8.count <= 184, !name.hasPrefix("."),
                  name.hasSuffix("." + format), name == (name as NSString).lastPathComponent,
                  name.rangeOfCharacter(from:CharacterSet(charactersIn:"/:\\").union(.controlCharacters)) == nil,
                  let folder = body["folder"] as? String
            else { send(["error":"Check the file name and format."]); return }
            if let film = TubeMovie.animations[source] {
                guard format == (film.name as NSString).pathExtension, name == film.name, folder == "movies" else {
                    send(["error":"Choose the animation again in Tubes."]); return
                }
            } else if !["mp3","mp4"].contains(format) {
                send(["error":"Choose MP3 or MP4."]); return
            } else if TubeMovie.reserved(name) {
                send(["error":"That name is reserved for an animation. Choose another name."]); return
            }
            let bookmark = folders[folder]?["bookmark"] as? Data
            guard TubeMovie.locations[folder] != nil || bookmark != nil else {
                send(["error":"Choose this folder again in Files."]); return
            }
            start(source, format:format, name:name, folder:folder, bookmark:bookmark)
            send(["state":state])
        case "state": send(["state":state])
        case "cancel":
            task?.cancel()
            if task != nil { state["message"] = "Canceling…" }
            send(["state":state])
        default: send(["error":"Unknown download request."])
        }
    }

    private func listVideoFolders(_ reply: @escaping Reply) {
        folderScan?.cancel()
        folderScan = Task {
            var saved = videoFolders
            var changed = false
            var movies = [String:[String:TubeMovie]]()
            var rows = [[String:Any]]()
            for (key,grant) in saved {
                guard let bookmark = grant["bookmark"] as? Data, let label = grant["label"] as? String else { continue }
                let folder = await TubeMovie.scanVideoFolder(key,bookmark:bookmark)
                guard !Task.isCancelled else { reply(["folders":[]]); return }
                guard let folder else {
                    rows.append(["key":key,"label":label,"unavailable":true,"files":[]])
                    continue
                }
                if folder.renewed != nil || folder.label != label {
                    saved[key] = ["bookmark":folder.renewed ?? bookmark,"label":folder.label]
                    changed = true
                }
                movies[key] = folder.movies
                rows.append(["key":key,"label":folder.label,"files":folder.rows])
            }
            guard !Task.isCancelled else { reply(["folders":[]]); return }
            if changed { videoFolders = saved }
            folderMovies = movies
            rows.sort { ($0["label"] as? String ?? "") < ($1["label"] as? String ?? "") }
            reply(["folders":rows])
        }
    }

    private func openFiles(from host: UIViewController, videos: Bool, videoFolder: Bool = false) {
        let types: [UTType] = videos ? [.mpeg4Movie,.quickTimeMovie,UTType(filenameExtension:"m4v") ?? .mpeg4Movie] : [.folder]
        let picker = UIDocumentPickerViewController(forOpeningContentTypes:types,asCopy:false)
        if videos { videoPicker = picker }
        if videoFolder { videoFolderPicker = picker }
        picker.allowsMultipleSelection = videos
        picker.delegate = self
        host.present(picker,animated:true)
    }

    private func chooseVideos(from host: UIViewController) {
        let sheet = UIAlertController(title:"Choose videos",message:nil,preferredStyle:.actionSheet)
        sheet.addAction(UIAlertAction(title:"Photos",style:.default) { _ in
            var config = PHPickerConfiguration()
            config.filter = .videos
            config.selectionLimit = 32
            config.preferredAssetRepresentationMode = .current
            let picker = PHPickerViewController(configuration:config)
            picker.delegate = self
            host.present(picker,animated:true)
        })
        sheet.addAction(UIAlertAction(title:"Files",style:.default) { _ in self.openFiles(from:host,videos:true) })
        sheet.addAction(UIAlertAction(title:"Cancel",style:.cancel) { _ in self.cancelPicker() })
        if let popover = sheet.popoverPresentationController {
            popover.sourceView = host.view
            popover.sourceRect = CGRect(x:host.view.bounds.midX,y:host.view.bounds.midY,width:1,height:1)
            popover.permittedArrowDirections = []
        }
        host.present(sheet,animated:true)
    }

    private func cancelPicker() {
        picking?(["cancelled":true])
        picking = nil
    }

    private func acceptVideos(_ files: [TubeMovie], expected: Int, reply: Reply) {
        guard !Task.isCancelled else { return }
        guard !files.isEmpty, files.count == expected else {
            reply(["error":"Choose MP4, MOV or M4V videos already downloaded to this device."]); return
        }
        for path in videoHandles { release(path) }
        let rows = files.map { file -> [String:String] in
            let path = register(file)
            videoHandles.insert(path)
            return ["url":path,"name":file.temporary?.name ?? file.url.lastPathComponent]
        }
        reply(["files":rows])
    }

    func picker(_ picker: PHPickerViewController, didFinishPicking results: [PHPickerResult]) {
        picker.dismiss(animated:true)
        guard let reply = picking else { return }
        guard !results.isEmpty else { cancelPicker(); return }
        picking = nil
        selection?.cancel()
        selection = Task {
            var files = [TubeMovie]()
            for result in results {
                guard !Task.isCancelled, let movie = await TubeMovie.photoVideo(result.itemProvider) else { break }
                files.append(movie)
            }
            acceptVideos(files,expected:results.count,reply:reply)
        }
    }

    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
        cancelPicker()
    }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        defer { picking = nil }
        guard let respond = picking else { return }
        if controller === videoPicker {
            guard urls.count <= 32 else { respond(["error":"Choose up to 32 videos at a time."]); return }
            selection?.cancel()
            selection = Task {
                let files = await TubeMovie.picked(urls)
                acceptVideos(files,expected:urls.count,reply:respond)
            }
            return
        }
        let readOnly = controller === videoFolderPicker
        guard let url = urls.first, url.isFileURL else {
            picking?(["error":"Allow access to this folder in Files."]); return
        }
        let scoped = url.startAccessingSecurityScopedResource()
        defer { if scoped { url.stopAccessingSecurityScopedResource() } }
        let path = url.resolvingSymlinksInPath().path
        let documents = URL.documentsDirectory.resolvingSymlinksInPath().path
        guard scoped || (readOnly && (path == documents || path.hasPrefix(documents + "/"))) else {
            respond(["error":"Allow access to this folder in Files."]); return
        }
        do {
            let info = try url.resourceValues(forKeys:[.isDirectoryKey,.isWritableKey,.isReadableKey])
            guard info.isDirectory == true, (readOnly ? info.isReadable : info.isWritable) != false else {
                respond(["error":readOnly ? "Choose a folder you can read." : "Choose a folder you can write to."]); return
            }
            let data = try url.bookmarkData(options:.minimalBookmark, includingResourceValuesForKeys:nil, relativeTo:nil)
            var saved = readOnly ? videoFolders : folders
            // A repeated selection refreshes a grant without breaking the default.
            let key = saved.first { item in
                guard let old = item.value["bookmark"] as? Data else { return false }
                var stale = false
                let existing = try? URL(resolvingBookmarkData:old, options:[], relativeTo:nil, bookmarkDataIsStale:&stale)
                return existing?.standardizedFileURL == url.standardizedFileURL
            }?.key ?? UUID().uuidString
            saved[key] = ["bookmark":data, "label":url.lastPathComponent]
            if readOnly { folderScan?.cancel(); videoFolders = saved }
            else { folders = saved }
            picking?(["folder":["key":key,"label":url.lastPathComponent]])
        } catch { picking?(["error":"Couldn’t remember this folder. Choose another in Files."]) }
    }

    private func start(_ source: String, format: String, name: String, folder: String, bookmark: Data?) {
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
                let file = try await TubeTransfer.save(source, format:format, name:name, key:folder, bookmark:bookmark) { [weak self] value, message in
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
    // Each gold download is a complete movie. Publish the verified bytes as-is.
    private static func download(_ film: TubeMovie.Animation, to directory: URL) async throws -> URL {
        guard let url = URL(string:film.root + film.name) else { throw URLError(.badURL) }
        var request = URLRequest(url:url,cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:30)
        request.httpShouldHandleCookies = false
        let (temp, response) = try await URLSession.shared.download(for:request,delegate:HomesteadTransport.shared)
        defer { try? FileManager.default.removeItem(at:temp) }
        try Task.checkCancellation()
        guard (response as? HTTPURLResponse)?.statusCode == 200, response.url == url,
              try temp.resourceValues(forKeys:[.fileSizeKey]).fileSize == film.size,
              let data = try? Data(contentsOf:temp,options:.mappedIfSafe),
              SHA256.hash(data:data).map({String(format:"%02x",$0)}).joined() == film.sha256
        else { throw TubeFailure("Couldn’t verify this animation. Try downloading it again.") }
        return try publish(temp, name:film.name, to:directory)
    }

    static func save(_ source: String, format: String, name: String, key: String, bookmark: Data?,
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
            guard let destination = TubeMovie.location(key) else { throw TubeFailure("Choose another folder.") }
            folder = destination
            try files.createDirectory(at:folder, withIntermediateDirectories:true)
        }
        defer { if bookmark != nil { folder.stopAccessingSecurityScopedResource() } }
        if let film = TubeMovie.animations[source] {
            update(-1, "Downloading 16-bit video…")
            let published = try await download(film,to:folder)
            TubeMovie.remember(published,source:source,folder:key)
            return published
        }
        let directory = files.temporaryDirectory.appendingPathComponent("Tubes", isDirectory:true)
        if files.fileExists(atPath:directory.path) { try files.removeItem(at:directory) }
        try files.createDirectory(at:directory, withIntermediateDirectories:true)
        defer { try? files.removeItem(at:directory) }
        try Task.checkCancellation()
        let link = source == "astounding" ? TubeMovie.movie : "https://www.youtube.com/watch?v=" + source
        let result = YTDLFetch(link, directory.path,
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
        let published: URL
        if bookmark == nil {
            published = try publish(file, name:name, to:folder)
        } else {
            var issue: NSError?
            var saved: Result<URL,Error>?
            NSFileCoordinator().coordinate(writingItemAt:folder, options:[], error:&issue) { destination in
                saved = Result { try publish(file, name:name, to:destination) }
            }
            if let issue { throw issue }
            guard let saved else { throw TubeFailure("Choose this folder again in Files.") }
            published = try saved.get()
        }
        TubeMovie.remember(published,source:source,folder:key)
        return published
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
