import UIKit
import CryptoKit
import WebKit
import AVKit
import AVFoundation
import UniformTypeIdentifiers

// Both the phone app and the separate iPad/iPhone app use this controller.
// Only the bundled catalog can supply IDs. No request can pass a URL or path.
private enum LuCatalog {
    static let folder = Bundle.main.bundleURL.appendingPathComponent("Homestead/lutube", isDirectory:true)
    static let home = folder.appendingPathComponent("index.html")
    private struct Row: Decodable { let id: String; let title: String }
    static let titles: [String:String] = {
        guard let data = try? Data(contentsOf:folder.appendingPathComponent("catalog.json")),
              let rows = try? JSONDecoder().decode([Row].self,from:data) else { return [:] }
        var result: [String:String] = [:]
        let unsafe = CharacterSet(charactersIn:"/\\:*?\"<>|").union(.controlCharacters)
        let edges = CharacterSet.whitespacesAndNewlines.union(CharacterSet(charactersIn:"."))
        for row in rows where row.id.range(of:#"\A[A-Za-z0-9_-]{11}\z"#,options:.regularExpression) != nil {
            let words = row.title.components(separatedBy:unsafe).joined(separator:" ")
            var title = words.split(whereSeparator:{ $0.isWhitespace }).joined(separator:" ")
            while title.utf8.count > 180 { title.removeLast() }
            title = title.trimmingCharacters(in:edges)
            if title.lowercased().hasSuffix(".mp4") { title.removeLast(4) }
            result[row.id] = title.isEmpty ? "Movie" : title
        }
        return result
    }()
    static let ids = Set(titles.keys)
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
    static func isOwned(_ url: URL) -> Bool {
        let documents = URL.documentsDirectory.resolvingSymlinksInPath().path
        let path = url.resolvingSymlinksInPath().path
        return path == documents || path.hasPrefix(documents + "/")
    }
    init(_ bookmark: Data?) throws {
        if let bookmark {
            var stale = false
            guard let url = try? URL(resolvingBookmarkData:bookmark,options:[],relativeTo:nil,
                                     bookmarkDataIsStale:&stale), url.isFileURL else {
                throw LuError("Choose your folder again in Files.")
            }
            let granted = url.startAccessingSecurityScopedResource()
            guard granted || Self.isOwned(url) else { throw LuError("Choose your folder again in Files.") }
            folder = url
            scoped = granted
        } else {
            folder = URL.documentsDirectory.appendingPathComponent("Movies/LuTube",isDirectory:true)
            scoped = false
        }
    }
    deinit { if scoped { folder.stopAccessingSecurityScopedResource() } }
}

private struct LuSaved: Codable, Equatable {
    let bookmark: Data?
    let name: String
    let bytes: Int
    // Optional for the original on-device index. Older entries are inspected once.
    var modified: Date?
    var digest: String?

    func open() throws -> (LuLocation,URL) {
        let access = try LuLocation(bookmark)
        let url = access.folder.appendingPathComponent(name)
        guard let current = LuShelf.localFile(url,bookmark:bookmark),
              current.bytes == bytes, modified == nil || modified == current.modified else {
            throw LuError("This video is no longer on this device.")
        }
        return (access,url)
    }
}

// Matching a title alone is insufficient. Both apps use this hidden, folder-local
// index, which binds a filename to an approved ID and a hash of the entire movie.
// A folder with an unrelated or damaged index is read-only for LuTube writes.
private struct LuIndex: Codable {
    struct Entry: Codable, Equatable {
        let name: String
        let id: String
        let digest: String?
    }
    private var format = "org.rootenterprise.lutube.movies.v1"
    private var entries: [String:Entry] = [:]
    private static let filename = ".lutube-library-v1.json"

    static func load(_ folder: URL) throws -> LuIndex {
        let url = folder.appendingPathComponent(filename)
        guard FileManager.default.fileExists(atPath:url.path) else { return LuIndex() }
        let info = try url.resourceValues(forKeys:[.isRegularFileKey,.isSymbolicLinkKey,.fileSizeKey])
        guard info.isRegularFile == true, info.isSymbolicLink != true, (info.fileSize ?? Int.max) < 2_000_000,
              let index = try? JSONDecoder().decode(LuIndex.self,from:Data(contentsOf:url)),
              index.format == LuIndex().format else {
            throw LuError("The LuTube index can't be read. Choose another folder.")
        }
        return index
    }

    static func safeName(_ name: String) -> Bool {
        !name.hasPrefix(".") && !name.contains("/") && !name.contains("\\") && name.hasSuffix(".mp4")
    }

    func entry(_ name: String) -> Entry? {
        guard Self.safeName(name), let row = entries[name], row.name == name,
              LuCatalog.ids.contains(row.id), row.digest?.count == 64 else { return nil }
        return row
    }

    // Called while holding the enclosing folder's coordinated write grant.
    // FileManager.moveItem never replaces an existing file. On an index failure
    // put the movie back at its previous name and keep the prior association.
    mutating func place(_ source: URL, in folder: URL, id: String, digest: String, bookmark: Data?) throws -> LuSaved {
        guard let title = LuCatalog.titles[id] else { throw LuError("Unknown movie.") }
        let files = FileManager.default
        let occupied = Set(try files.contentsOfDirectory(atPath:folder.path).map { $0.lowercased() })
        var number = 1
        var name = title + ".mp4"
        while occupied.contains(name.lowercased()) || LuShelf.catalogID(name) != nil {
            number += 1
            name = title + " (\(number)).mp4"
        }
        let destination = folder.appendingPathComponent(name)
        try files.moveItem(at:source,to:destination)
        do {
            guard var saved = LuShelf.localFile(destination,bookmark:bookmark) else {
                throw LuError("This video isn't available offline.")
            }
            saved.digest = digest
            entries[name] = Entry(name:name,id:id,digest:digest)
            try JSONEncoder().encode(self).write(to:folder.appendingPathComponent(Self.filename),options:.atomic)
            return saved
        } catch {
            try files.moveItem(at:destination,to:source)
            throw error
        }
    }
}

// A parent can point both apps at the same directory in Files. Only completed
// movies directly inside that grant are considered. Never enumerate other folders.
private enum LuShelf {
    static func catalogID(_ name: String) -> String? {
        guard name.range(of:#"\ALuTube-[A-Za-z0-9_-]{11}(?:-[a-fA-F0-9]{8}-(?:[a-fA-F0-9]{4}-){3}[a-fA-F0-9]{12})?\.mp4\z"#,
                         options:.regularExpression) != nil else { return nil }
        let id = String(name.dropFirst("LuTube-".count).prefix(11))
        return LuCatalog.ids.contains(id) ? id : nil
    }

    static func candidates(in folder: URL, for id: String? = nil) throws -> [LuIndex.Entry] {
        let names = try FileManager.default.contentsOfDirectory(atPath:folder.path)
        let index = try? LuIndex.load(folder)
        var rows = [LuIndex.Entry]()
        for name in names where name.hasSuffix(".mp4") {
            if let registered = index?.entry(name), id == nil || registered.id == id {
                rows.append(registered)
            } else if let key = catalogID(name), id == nil || key == id {
                rows.append(LuIndex.Entry(name:name,id:key,digest:nil))
            }
        }
        return rows.sorted {
            if ($0.digest == nil) != ($1.digest == nil) { return $0.digest != nil }
            return $0.name.count == $1.name.count ? $0.name < $1.name : $0.name.count < $1.name.count
        }
    }

    static func fingerprint(_ url: URL) throws -> String {
        let file = try FileHandle(forReadingFrom:url)
        defer { try? file.close() }
        var hash = SHA256()
        while let block = try file.read(upToCount:1024 * 1024), !block.isEmpty {
            try Task.checkCancellation()
            hash.update(data:block)
        }
        return hash.finalize().map { String(format:"%02x",$0) }.joined()
    }

    static func localFile(_ url: URL, bookmark: Data?) -> LuSaved? {
        let keys: Set<URLResourceKey> = [.isRegularFileKey,.isSymbolicLinkKey,.fileSizeKey,
                                         .contentModificationDateKey,.ubiquitousItemDownloadingStatusKey]
        guard url.isFileURL, let info = try? url.resourceValues(forKeys:keys),
              info.isRegularFile == true, info.isSymbolicLink != true,
              let size = info.fileSize, size > 12,
              info.ubiquitousItemDownloadingStatus != .notDownloaded else { return nil }
        return LuSaved(bookmark:bookmark,name:url.lastPathComponent,bytes:size,modified:info.contentModificationDate)
    }

    static func inspect(_ url: URL, bookmark: Data?, cached: LuSaved? = nil, digest: String? = nil) async throws -> LuSaved {
        guard let record = localFile(url,bookmark:bookmark) else { throw LuError("Choose a local video.") }
        var tagged = record
        tagged.digest = digest
        if tagged.modified != nil && tagged == cached { return tagged }
        let file = try FileHandle(forReadingFrom:url)
        defer { try? file.close() }
        guard let header = try file.read(upToCount:12), header.count == 12,
              header.subdata(in:4..<8) == Data("ftyp".utf8) else { throw LuError("Choose an MP4 movie.") }
        let clip = AVURLAsset(url:url)
        guard url.pathExtension == "mp4", try await clip.load(.isPlayable),
              try await clip.loadTracks(withMediaType:.video).first != nil,
              try await clip.loadTracks(withMediaType:.audio).first != nil,
              let after = localFile(url.deletingLastPathComponent().appendingPathComponent(record.name),bookmark:bookmark),
              after == record else { throw LuError("This video can't play here. Try another.") }
        if let digest, try fingerprint(url) != digest { throw LuError("This isn't the saved movie.") }
        return tagged
    }

    static func scan(bookmark: Data?, previous: [String:LuSaved], only id: String? = nil) async -> [String:LuSaved] {
        var found = [String:LuSaved]()
        // Look in prior grants only for previously saved IDs. Resolve by ID,
        // since the other app may have renamed a movie in the meantime.
        var folders: [Data?] = [bookmark]
        for movie in previous.values where !folders.contains(movie.bookmark) { folders.append(movie.bookmark) }
        for grant in folders {
            guard let access = try? LuLocation(grant) else { continue }
            defer { withExtendedLifetime(access) {} }
            for row in (try? candidates(in:access.folder,for:id)) ?? [] {
                if Task.isCancelled { return [:] }
                guard found[row.id] == nil else { continue }
                if grant != bookmark {
                    guard let prior = previous[row.id], prior.bookmark == grant else { continue }
                }
                let url = access.folder.appendingPathComponent(row.name)
                found[row.id] = try? await inspect(url,bookmark:grant,cached:previous[row.id],digest:row.digest)
            }
            // A Files provider may hide the folder index. Recover only this
            // app's known movies in their recorded folder. Bypass the metadata
            // cache so a matching title, size and date cannot substitute a file.
            for (key, prior) in previous where prior.bookmark == grant && found[key] == nil {
                if Task.isCancelled { return [:] }
                guard id == nil || key == id, LuCatalog.ids.contains(key), LuIndex.safeName(prior.name),
                      let digest = prior.digest, digest.count == 64 else { continue }
                let url = access.folder.appendingPathComponent(prior.name)
                found[key] = try? await inspect(url,bookmark:grant,digest:digest)
            }
        }
        return found
    }

    // Only the explicit parent action calls this. Recheck the snapshot before
    // changing anything and skip a replaced, moved or no-longer-local movie.
    static func renameLegacy(_ movie: LuSaved, id: String) async throws -> LuSaved {
        guard catalogID(movie.name) == id else { throw LuError("Unrecognized movie.") }
        let access = try LuLocation(movie.bookmark)
        defer { withExtendedLifetime(access) {} }
        let source = access.folder.appendingPathComponent(movie.name)
        let confirmed = try await inspect(source,bookmark:movie.bookmark)
        guard confirmed == movie else { throw LuError("The movie changed.") }
        let digest = try fingerprint(source)
        var issue: NSError?
        var renamed: Result<LuSaved,Error>?
        NSFileCoordinator().coordinate(writingItemAt:access.folder,options:[],error:&issue) { folder in
            renamed = Result {
                let current = folder.appendingPathComponent(movie.name)
                guard localFile(current,bookmark:movie.bookmark) == confirmed else {
                    throw LuError("The movie changed.")
                }
                var index = try LuIndex.load(folder)
                return try index.place(current,in:folder,id:id,digest:digest,bookmark:movie.bookmark)
            }
        }
        if let issue { throw issue }
        guard let renamed else { throw LuError("Can't rename this movie.") }
        return try renamed.get()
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
        if let shared = await LuShelf.scan(bookmark:bookmark,previous:[:],only:id)[id] { return shared }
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
        if let shared = await LuShelf.scan(bookmark:bookmark,previous:[:],only:id)[id] { return shared }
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
        let target = try LuLocation(bookmark)
        if bookmark == nil { try files.createDirectory(at:target.folder,withIntermediateDirectories:true) }
        return try await publish(copy,to:target)
    }

    private func publish(_ file: URL, to target: LuLocation) async throws -> LuSaved {
        defer { withExtendedLifetime(target) {} }
        let files = FileManager.default
        _ = try await LuShelf.inspect(file,bookmark:nil)
        // Both apps can finish the same download concurrently. Check before
        // taking the write grant, then compare again inside the coordinated move.
        let existing = try LuShelf.candidates(in:target.folder,for:id)
        for row in existing {
            let url = target.folder.appendingPathComponent(row.name)
            if let movie = try? await LuShelf.inspect(url,bookmark:bookmark,digest:row.digest) { return movie }
        }
        let digest = try LuShelf.fingerprint(file)
        try Task.checkCancellation()
        var issue: NSError?
        var saved: Result<LuSaved, Error>?
        NSFileCoordinator().coordinate(writingItemAt:target.folder,options:[],error:&issue) { folder in
            guard (try? LuShelf.candidates(in:folder,for:id)) == existing else { return }
            saved = Result {
                var index = try LuIndex.load(folder)
                // Cross-volume providers may copy on move. Keep incomplete
                // data under a temporary name until it is safely on disk.
                let part = folder.appendingPathComponent(UUID().uuidString + ".part")
                defer { try? files.removeItem(at:part) }
                try files.moveItem(at:file,to:part)
                return try index.place(part,in:folder,id:id,digest:digest,bookmark:bookmark)
            }
        }
        if let issue { throw issue }
        if let saved { return try saved.get() }
        if let shared = await LuShelf.scan(bookmark:bookmark,previous:[:],only:id)[id] { return shared }
        throw LuError("The folder changed. Please try again.")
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
    private var scan: Task<Void,Never>?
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
        // Make the empty standalone destination selectable in Files on first launch.
        if let home = try? LuLocation(nil) {
            try? FileManager.default.createDirectory(at:home.folder,withIntermediateDirectories:true)
        }
        store.saved = store.saved.filter { pair in
            let movie = pair.value
            return LuShelf.catalogID(movie.name) == pair.key ||
                   (LuCatalog.ids.contains(pair.key) && movie.digest?.count == 64 && LuIndex.safeName(movie.name))
        }
        let complete = store.saved
        store.pending.removeAll { !LuCatalog.ids.contains($0.id) || complete[$0.id] != nil }
        for job in store.pending { items[job.id] = ["status":"queued"] }
        pump()
    }

    func refresh() {
        emit()
        scan?.cancel()
        let previous = store.saved
        let folder = store.bookmark
        scan = Task {
            let found = await LuShelf.scan(bookmark:folder,previous:previous)
            guard !Task.isCancelled, store.bookmark == folder else { return }
            let busy = importing.union(store.pending.map(\.id))
            for id in Set(previous.keys).union(found.keys) where !busy.contains(id) && store.saved[id] == previous[id] {
                if let movie = found[id] {
                    store.saved[id] = movie
                    items[id] = ["status":"ready","progress":100]
                } else {
                    items[id] = ["status":"failed","error":"Missing from this device. Download again."]
                }
            }
            if previous != store.saved { persist() } else { emit() }
        }
    }

    func open(_ id: String) -> (LuLocation,URL,String?)? {
        guard let movie = store.saved[id], let result = try? movie.open() else {
            if store.saved[id] != nil {
                items[id] = ["status":"failed","error":"Check the saved folder or download again."]
                emit()
            }
            return nil
        }
        return (result.0,result.1,movie.digest)
    }

    private func persist() {
        if let data = try? JSONEncoder().encode(store) { UserDefaults.standard.set(data,forKey:key) }
        emit()
    }

    private var cleaning = false
    private var legacy: [String:LuSaved] {
        store.saved.filter { entry in
            (items[entry.key]?["status"] as? String) == "ready" &&
            entry.value.digest == nil && LuShelf.catalogID(entry.value.name) == entry.key
        }
    }

    func cleanNames() {
        guard !cleaning else { return }
        let planned = legacy
        cleaning = true
        scan?.cancel()
        emit()
        Task {
            var count = 0
            for (id,movie) in planned {
                guard store.saved[id] == movie,
                      let changed = try? await LuShelf.renameLegacy(movie,id:id) else { continue }
                if store.saved[id] == movie { store.saved[id] = changed }
                count += 1
            }
            cleaning = false
            persist()
            refresh()
            let skipped = planned.count - count
            let items = count == 1 ? "movie" : "movies"
            let detail = skipped > 0 ? " Skipped \(skipped). Check folder access and try again." : ""
            screen?.notice("Renamed \(count) \(items)." + detail)
        }
    }

    fileprivate func emit() {
        screen?.render(items:items,folder:store.label,customFolder:store.bookmark != nil,
                       legacyNames:cleaning ? 0 : legacy.count, queue:store.pending.map(\.id))
    }

    func choose(_ url: URL?) throws {
        if let url {
            guard url.isFileURL else { throw LuError("Choose a folder in Files.") }
            let granted = url.startAccessingSecurityScopedResource()
            guard granted || LuLocation.isOwned(url) else { throw LuError("Allow access to this folder in Files.") }
            defer { if granted { url.stopAccessingSecurityScopedResource() } }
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
        let began = Date()
        Task {
            do {
                let file = try await job.run { percent in
                    Task { @MainActor in
                        guard self.store.pending.first?.id == job.id else { return }
                        let before = self.items[job.id]?["progress"] as? Int ?? 0
                        guard percent > before else { return }
                        let elapsed=Date().timeIntervalSince(began)
                        let eta=percent >= 5 && percent < 96 && elapsed >= 3 ? Int(min(86400, elapsed * Double(100-percent) / Double(percent))) : -1
                        self.items[job.id] = ["status":"downloading","progress":percent,"eta":eta,"phase":percent>=96 ? "Finishing" : "Downloading"]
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

// Analyze the saved file only. No microphone, network request, or changes to the movie.
private enum LuClipLevel {
    private struct Preferences: Decodable { let normalizeVolume: Bool }
    static var enabled: Bool {
        guard let json = UserDefaults.standard.string(forKey:"lutube-ui-preferences"),
              let settings = try? JSONDecoder().decode(Preferences.self,from:Data(json.utf8)) else { return false }
        return settings.normalizeVolume
    }

    // This nonisolated async function runs away from the main actor. At most five
    // seconds of PCM are measured, regardless of movie length.
    static func measure(_ url: URL) async throws -> Float? {
        guard url.isFileURL else { return nil }
        let asset = AVURLAsset(url:url)
        guard let track = try await asset.loadTracks(withMediaType:.audio).first else { return nil }
        let duration = try await asset.load(.duration).seconds
        guard duration.isFinite, duration > 0 else { return nil }
        let gate = pow(10.0,-55.0 / 20)
        let target = pow(10.0,-24.0 / 20)
        var levels = [Double]()
        let windows = duration > 5 ? 5 : 1
        // 100 ms at 48 kHz, interleaved stereo.
        var pcm = [Int16](repeating:0,count:9600)
        for index in 0..<windows {
            try Task.checkCancellation()
            let start = windows == 1 ? 0 : Double(index) * (duration - 1) / 4
            let span = windows == 1 ? duration : 1
            let reader = try AVAssetReader(asset:asset)
            reader.timeRange = CMTimeRange(start:CMTime(seconds:start,preferredTimescale:48000),
                                           duration:CMTime(seconds:span,preferredTimescale:48000))
            let source = AVAssetReaderAudioMixOutput(audioTracks:[track],audioSettings:[
                AVFormatIDKey:kAudioFormatLinearPCM, AVSampleRateKey:48000.0, AVNumberOfChannelsKey:2,
                AVLinearPCMBitDepthKey:16, AVLinearPCMIsFloatKey:false,
                AVLinearPCMIsBigEndianKey:false, AVLinearPCMIsNonInterleaved:false
            ])
            guard reader.canAdd(source) else { return nil }
            reader.add(source)
            guard reader.startReading() else { return nil }
            defer { if reader.status == .reading { reader.cancelReading() } }
            var used = 0
            func recordBlock() {
                guard used > 0 else { return }
                var energy = 0.0
                for n in 0..<used {
                    let value = Double(pcm[n]) / 32768
                    energy += value * value
                }
                let rms = (energy / Double(used)).squareRoot()
                if rms >= gate { levels.append(rms) }
                used = 0
            }
            while let sample = autoreleasepool(invoking:{ source.copyNextSampleBuffer() }) {
                try Task.checkCancellation()
                let frames = CMSampleBufferGetNumSamples(sample)
                if frames == 0 { continue }
                guard let block = CMSampleBufferGetDataBuffer(sample),
                      CMBlockBufferGetDataLength(block) == frames * 4 else { return nil }
                var offset = 0
                while offset < frames * 2 {
                    let count = min(pcm.count - used,frames * 2 - offset)
                    let status = pcm.withUnsafeMutableBytes { bytes in
                        CMBlockBufferCopyDataBytes(block,atOffset:offset * 2,dataLength:count * 2,
                                                   destination:bytes.baseAddress!.advanced(by:used * 2))
                    }
                    guard status == kCMBlockBufferNoErr else { return nil }
                    used += count
                    offset += count
                    if used == pcm.count { recordBlock() }
                }
            }
            guard reader.status == .completed else { return nil }
            recordBlock()
        }
        guard !levels.isEmpty else { return 1 }
        levels.sort()
        let reference = levels[(levels.count * 9 - 1) / 10]
        return Float(min(1,target / reference))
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
    // A local playback gain, independent of the device volume and other apps.
    private static let volumeKey = "lutube.maxVolume"
    private var maxVolume: Int {
        let stored = UserDefaults.standard.object(forKey:Self.volumeKey) as? Int
        return min(100,max(0,stored ?? 100))
    }
    private var volumeObservation: NSKeyValueObservation?
    private var levelTask: Task<Void,Never>?
    private var levelTimeout: Task<Void,Never>?
    private var clipGains = [String:Float]()
    private var catalog: WKWebView!
    private var remote: WKWebView?
    private var player: AVPlayerViewController?
    private var location: LuLocation?
    private var ended: NSObjectProtocol?
    private var failed: NSObjectProtocol?
    private var embedded: Bool { presentingViewController != nil }
    var openUpdates: (() -> Void)?

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black
        let config = WKWebViewConfiguration()
        // The offline shelf also plays a friend prompt automatically after a video.
        config.mediaTypesRequiringUserActionForPlayback = []
        let messages = LuMessages()
        messages.target = self
        config.userContentController.add(messages,name:"LuTubeNative")
        catalog = WKWebView(frame:.zero,configuration:config)
        attach(catalog)
        downloads.screen = self
        NotificationCenter.default.addObserver(self,selector:#selector(activated),
                                               name:UIApplication.didBecomeActiveNotification,object:nil)
        catalog.loadFileURL(LuCatalog.home,allowingReadAccessTo:LuCatalog.folder)
    }

    @objc private func activated() { downloads.refresh() }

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

    fileprivate func render(items: [String:[String:Any]], folder: String, customFolder: Bool, legacyNames: Int, queue: [String]) {
        let data: [String:Any] = ["folder":folder,"items":items,"embedded":embedded,"queue":queue,
            "platform":"ios","customFolder":customFolder,"legacyNames":legacyNames,"maxVolume":maxVolume,
            "appVersion":Bundle.main.object(forInfoDictionaryKey:"CFBundleShortVersionString") as? String ?? "",
            "uiPreferences":UserDefaults.standard.string(forKey:"lutube-ui-preferences") ?? ""]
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
        case "update":
            voice.stopSpeaking(at:.immediate)
            if embedded {
                dismiss(animated:true, completion:openUpdates)
            } else if let download = URL(string:"https://ld0.org/yhwh/ios/LuTube-unsigned.ipa") {
                UIApplication.shared.open(download, options:[:]) { [weak self] opened in
                    if !opened { self?.notice("Couldn’t open the LuTube download.") }
                }
            }
        case "maxVolume":
            guard let text = request["text"] as? String, let percent = Int(text),
                  (0...100).contains(percent) else { return }
            if percent < maxVolume { voice.stopSpeaking(at:.immediate) }
            UserDefaults.standard.set(percent,forKey:Self.volumeKey)
            downloads.emit()
        case "stopSpeech":
            voice.stopSpeaking(at:.immediate)
        case "speak":
            guard let text = request["text"] as? String, text.count <= 240, maxVolume > 0 else { return }
            voice.stopSpeaking(at:.immediate)
            let line = AVSpeechUtterance(string:text)
            line.voice = AVSpeechSynthesisVoice(language:"en-US")
            line.rate = 0.46
            switch request["speaker"] as? String {
            case "jason": line.pitchMultiplier = 0.87
            case "mei": line.pitchMultiplier = 1.06; line.rate = 0.45
            case "ramya": line.pitchMultiplier = 0.98; line.rate = 0.48
            case "luna": line.pitchMultiplier = 1.24; line.rate = 0.49
            default: break
            }
            line.volume = Float(maxVolume) / 100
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
        case "preferences":
            if let text=request["text"] as? String, text.utf8.count<300 {
                UserDefaults.standard.set(text,forKey:"lutube-ui-preferences")
            }
        case "reset": try? downloads.choose(nil)
        case "cleanNames": downloads.cleanNames()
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

    fileprivate func notice(_ message: String) {
        let warning = UIAlertController(title:"LuTube",message:message,preferredStyle:.alert)
        warning.addAction(UIAlertAction(title:"OK",style:.default))
        present(warning,animated:true)
    }

    private func play(_ id: String) {
        guard let (access,url,digest) = downloads.open(id) else {
            notice("This video is missing. Download it again while online.")
            return
        }
        voice.stopSpeaking(at:.immediate)
        location = access
        let movie = AVPlayerItem(url:url)
        let sheet = AVPlayerViewController()
        let playback = AVPlayer(playerItem:movie)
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
        // Prepare the decoder and present the player while measuring. Attach only
        // after setting the final gain so even the first audible frame is capped.
        var presented = false
        let ready: (Float) -> Void = { [weak self,weak sheet] factor in
            guard let self, let sheet, self.player === sheet, !sheet.isBeingDismissed,
                  sheet.player == nil else { return }
            self.cancelLevelCheck()
            let ceiling = Float(self.maxVolume) / 100 * min(1,max(0,factor))
            playback.allowsExternalPlayback = ceiling == 1
            playback.volume = ceiling
            playback.isMuted = ceiling == 0
            // A player control may turn the volume down. Never raise it to the cap.
            self.volumeObservation = playback.observe(\.volume,options:[.new]) { player, change in
                guard let value = change.newValue, value > ceiling else { return }
                Task { @MainActor [weak player] in
                    if let player, player.volume > ceiling { player.volume = ceiling }
                }
            }
            sheet.player = playback
            if presented && UIApplication.shared.applicationState == .active { playback.play() }
        }
        if maxVolume == 0 || !LuClipLevel.enabled {
            ready(1)
        } else if let digest, let gain = clipGains[digest] {
            ready(gain)
        } else {
            levelTask = Task { [weak self] in
                defer { withExtendedLifetime(access) {} }
                let gain = try? await LuClipLevel.measure(url)
                guard !Task.isCancelled else { return }
                if let digest, let gain { self?.clipGains[digest] = gain }
                ready(gain ?? 1)
            }
            // A slow file provider must never hold up playback indefinitely.
            levelTimeout = Task {
                do { try await Task.sleep(nanoseconds:1_200_000_000) } catch { return }
                if !Task.isCancelled { ready(1) }
            }
        }
        present(sheet,animated:true) { [weak self,weak sheet] in
            presented = true
            guard let sheet, self?.player === sheet, !sheet.isBeingDismissed,
                  UIApplication.shared.applicationState == .active else { return }
            sheet.player?.play()
        }
    }

    private func cancelLevelCheck() {
        levelTask?.cancel()
        levelTask = nil
        levelTimeout?.cancel()
        levelTimeout = nil
    }

    private func finishedMovie() {
        cancelLevelCheck()
        player?.player?.pause()
        volumeObservation?.invalidate()
        volumeObservation = nil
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
        config.allowsAirPlayForMediaPlayback = maxVolume == 100
        config.allowsPictureInPictureMediaPlayback = false
        config.mediaTypesRequiringUserActionForPlayback = []
        let web = WKWebView(frame:.zero,configuration:config)
        streamingID = id
        remote = web
        catalog.isHidden = true
        attach(web)
        let page = template.replacingOccurrences(of:"__VIDEO_ID__",with:id)
            .replacingOccurrences(of:"__MAX_VOLUME__",with:String(maxVolume))
        web.loadHTMLString(page,baseURL:URL(string:identity))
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
