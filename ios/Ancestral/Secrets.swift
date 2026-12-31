import Foundation
import Security
import CryptoKit

struct HomesteadError: LocalizedError {
    let message: String
    init(_ message: String) { self.message = message }
    var errorDescription: String? { message }
}

enum Secrets {
    private static func query(_ name: String) -> [String: Any] {
        [kSecClass as String:kSecClassGenericPassword,
         kSecAttrService as String:(Bundle.main.bundleIdentifier ?? "Ancestral") + ".homestead",
         kSecAttrAccount as String:name]
    }

    static func get(_ name: String) throws -> String? {
        var request = query(name)
        request[kSecReturnData as String] = true
        var result: CFTypeRef?
        let status = SecItemCopyMatching(request as CFDictionary, &result)
        if status == errSecItemNotFound { return nil }
        guard status == errSecSuccess, let data = result as? Data, let value = String(data: data, encoding: .utf8)
        else { throw HomesteadError("Unlock the device and try opening the saved connection again.") }
        return value
    }

    static func set(_ name: String, _ value: String, forBackgroundRefresh: Bool = false) throws {
        var request = query(name)
        let data = Data(value.utf8)
        var status = SecItemUpdate(request as CFDictionary,[kSecValueData as String:data] as CFDictionary)
        if status == errSecItemNotFound {
            request[kSecAttrAccessible as String] = forBackgroundRefresh
                ? kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly : kSecAttrAccessibleWhenUnlockedThisDeviceOnly
            request[kSecValueData as String] = data
            status = SecItemAdd(request as CFDictionary,nil)
        }
        if status != errSecSuccess { throw HomesteadError("The device could not save your connection to Keychain.") }
    }

    static func remove(_ name: String) throws {
        let status = SecItemDelete(query(name) as CFDictionary)
        if status != errSecSuccess && status != errSecItemNotFound {
            throw HomesteadError("The device could not remove the saved connection.")
        }
    }
}

// A custom WKWebView scheme may have no WebCrypto. Validate the same P-256
// receipt and installation fingerprint natively in that case.
enum SpaceTimeReceipt {
    static func verify(_ args: [String]) -> Bool {
        func coordinate(_ encoded: String) -> Data? {
            guard encoded.utf8.count == 43 else { return nil }
            let raw = encoded.replacingOccurrences(of:"-",with:"+").replacingOccurrences(of:"_",with:"/")
            return Data(base64Encoded:raw+"=")
        }
        guard args.count == 6, args[1].utf8.count <= 1024, args[2].utf8.count == 88,
              args[5].utf8.count == 64, let x = coordinate(args[3]), let y = coordinate(args[4]),
              let raw = Data(base64Encoded:args[2]),
              let signature = try? P256.Signing.ECDSASignature(rawRepresentation:raw),
              let key = try? P256.Signing.PublicKey(x963Representation:Data([0x04]) + x + y) else { return false }
        let grant = Data(args[1].utf8)
        guard key.isValidSignature(signature,for:grant),
              let fields = try? JSONSerialization.jsonObject(with:grant) as? [String:Any],
              fields["scope"] as? String == "space-time/v1" else { return false }
        let fingerprint = SHA256.hash(data:Data(args[5].utf8)).map { String(format:"%02x",$0) }.joined()
        return fields["subject"] as? String == fingerprint
    }
}

// Neither credentials nor response bodies should follow an HTTP redirect to another host.
final class HomesteadTransport: NSObject, URLSessionTaskDelegate {
    static let shared = HomesteadTransport()
    @MainActor private lazy var session: URLSession = {
        let config = URLSessionConfiguration.ephemeral
        config.httpShouldSetCookies = false
        config.urlCredentialStorage = nil
        config.urlCache = nil
        return URLSession(configuration:config,delegate:self,delegateQueue:nil)
    }()

    // Keep frequent porch updates outside both the system cookie jar and the
    // account session. Bound the entire transfer, even on a slow connection.
    @MainActor private lazy var porchSession: URLSession = {
        let config = URLSessionConfiguration.ephemeral
        config.httpShouldSetCookies = false
        config.httpCookieStorage = nil
        config.urlCredentialStorage = nil
        config.urlCache = nil
        config.timeoutIntervalForResource = 12
        return URLSession(configuration:config,delegate:self,delegateQueue:nil)
    }()

    // Only the signed bundle chooses the filename, length and digest. The
    // existing ephemeral transport rejects redirects, including to other hosts.
    func recording(_ name: String, size: Int, sha256: String) async throws -> Data {
        guard name.range(of:#"\A[a-z]+(?:-[a-z]+)*\.opus\z"#,options:.regularExpression) != nil,
              size > 0, size <= 25 * 1024 * 1024,
              let url = URL(string:"https://ld0.org/yhwh/ios/ancestral/six-music/" + name) else {
            throw URLError(.badURL)
        }
        func verified(_ file: URL) -> Data? {
            guard let length = try? file.resourceValues(forKeys:[.fileSizeKey]).fileSize, length == size,
                  let data = try? Data(contentsOf:file,options:.mappedIfSafe), data.count == size,
                  SHA256.hash(data:data).map({String(format:"%02x",$0)}).joined() == sha256 else { return nil }
            return data
        }
        let base = FileManager.default.urls(for:.cachesDirectory,in:.userDomainMask).first
        let folder = base?.appendingPathComponent("SixMusic",isDirectory:true)
        let cached = folder?.appendingPathComponent(name)
        if let cached, let bytes = verified(cached) { return bytes }
        try Task.checkCancellation()
        let request = URLRequest(url:url,cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:20)
        let (temp,response) = try await session.download(for:request)
        defer { try? FileManager.default.removeItem(at:temp) }
        try Task.checkCancellation()
        guard (response as? HTTPURLResponse)?.statusCode == 200, response.url == url,
              let bytes = verified(temp) else { throw URLError(.badServerResponse) }
        if let folder, let cached {
            try? FileManager.default.createDirectory(at:folder,withIntermediateDirectories:true)
            try? bytes.write(to:cached,options:.atomic)
        }
        return bytes
    }

    // The COO publishes the native receipt and the unsigned package at fixed
    // paths. The app can hand a verified file to a signer, never execute it.
    @MainActor func release(download: Bool) async throws -> (String, URL?) {
        let base = URL(string:"https://ld0.org/yhwh/ios/ancestral/")!
        let name = "Ancestral-unsigned.ipa"
        let request = URLRequest(url:base.appendingPathComponent("coo-release.json"),
                                 cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:12)
        let (data,response) = try await porchSession.data(for:request)
        guard (response as? HTTPURLResponse)?.statusCode == 200, data.count <= 512 * 1024,
              let receipt = try JSONSerialization.jsonObject(with:data) as? [String:Any],
              let version = receipt["version"] as? String,
              version.range(of:#"\A[0-9]+([.][0-9]+){2}\z"#,options:.regularExpression) != nil,
              let hashes = receipt["sha256"] as? [String:String], let hash = hashes[name],
              hash.range(of:#"\A[0-9a-f]{64}\z"#,options:.regularExpression) != nil else {
            throw URLError(.badServerResponse)
        }
        let installed = Bundle.main.object(forInfoDictionaryKey:"CFBundleShortVersionString") as? String ?? ""
        guard !installed.isEmpty, version.compare(installed,options:.numeric) == .orderedDescending else {
            return ("",nil)
        }
        guard download else { return (version,nil) }
        // The IPA sits on the COO downloads page, one directory above the web receipt.
        let url = base.deletingLastPathComponent().appendingPathComponent(name)
        let (temp,res) = try await session.download(for:URLRequest(url:url,cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:60))
        defer { try? FileManager.default.removeItem(at:temp) }
        guard (res as? HTTPURLResponse)?.statusCode == 200,
              let count = try temp.resourceValues(forKeys:[.fileSizeKey]).fileSize,
              count > 0, count <= 96 * 1024 * 1024 else { throw URLError(.badServerResponse) }
        let bytes = try Data(contentsOf:temp,options:.mappedIfSafe)
        guard SHA256.hash(data:bytes).map({String(format:"%02x",$0)}).joined() == hash else {
            throw URLError(.cannotDecodeContentData)
        }
        let target = FileManager.default.temporaryDirectory.appendingPathComponent(name)
        try bytes.write(to:target,options:.atomic)
        return (version,target)
    }

    @MainActor func porch(_ raw: String) async -> (Int,[String:Any]) {
        let offline = ["error":"No signal. Try again."]
        guard raw.utf8.count <= 180224,
              let url = URL(string:"https://thedynamiclinker.com/yhwh/ios/ancestral/api/together") else { return (0,offline) }
        let body = Data(raw.utf8)
        guard let packet = (try? JSONSerialization.jsonObject(with:body)) as? [String:Any],
              body.count <= 6144 || (packet["op"] as? String) == "what-send" else { return (0,offline) }
        var request = URLRequest(url:url,cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:12)
        request.httpMethod = "POST"
        request.httpShouldHandleCookies = false
        request.setValue("application/json",forHTTPHeaderField:"Accept")
        request.setValue("application/json",forHTTPHeaderField:"Content-Type")
        request.setValue("no-store",forHTTPHeaderField:"Cache-Control")
        request.httpBody = body
        do {
            let (data,response) = try await porchSession.data(for:request)
            guard let http = response as? HTTPURLResponse, data.count <= 262144,
                  let reply = (try? JSONSerialization.jsonObject(with:data)) as? [String:Any] else { return (0,offline) }
            return (http.statusCode,reply)
        } catch { return (0,offline) }
    }

    // No user-provided URL, method or query text. Reuse the same stateless,
    // redirect-denying transport as the existing account connections.
    @MainActor func githubRead(_ page: Int, token: String) async -> (Int,String) {
        guard (0...9999).contains(page), token.utf8.count <= 256,
              token.range(of:#"^github_pat_[A-Za-z0-9_]{20,230}$"#, options:.regularExpression) != nil
            else { return (401,"") }
        let path = page == 0 ? "/user" : "/user/repos?sort=updated&direction=desc&per_page=30&page=\(page)"
        guard let url = URL(string:"https://api.github.com" + path) else { return (0,"") }
        var request = URLRequest(url:url,cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:16)
        request.setValue("Ancestral",forHTTPHeaderField:"User-Agent")
        request.setValue("Bearer "+token,forHTTPHeaderField:"Authorization")
        request.setValue("application/vnd.github+json",forHTTPHeaderField:"Accept")
        do {
            let (data,response) = try await session.data(for:request)
            guard let http = response as? HTTPURLResponse, data.count <= 1_000_000 else { return (0,"") }
            return (http.statusCode,http.statusCode == 200 ? String(decoding:data,as:UTF8.self) : "")
        } catch { return (0,"") }
    }

    @MainActor func json(_ url: URL, token: String, method: String = "POST", body: [String:Any]? = nil,
              timeout: TimeInterval = 25) async throws -> [String:Any] {
        var request = URLRequest(url:url,cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:timeout)
        request.httpMethod = method
        request.setValue("Bearer "+token,forHTTPHeaderField:"Authorization")
        request.setValue("application/json",forHTTPHeaderField:"Accept")
        if let body {
            request.setValue("application/json",forHTTPHeaderField:"Content-Type")
            request.httpBody = try JSONSerialization.data(withJSONObject:body)
        }
        let (data,response) = try await session.data(for:request)
        guard let http = response as? HTTPURLResponse, data.count <= 4_500_000 else {
            throw HomesteadError("The server returned an unreadable response.")
        }
        let object = (try? JSONSerialization.jsonObject(with:data)) as? [String:Any]
        guard (200..<300).contains(http.statusCode), let object else {
            if http.statusCode == 401 { throw HomesteadError("The saved credential was rejected. Check the key and try again.") }
            if http.statusCode == 429 { throw HomesteadError("The account reached a usage limit. Check its usage and try again.") }
            let reason = object?["error"] as? String ?? (object?["error"] as? [String:Any])?["message"] as? String
            throw HomesteadError(reason.map { String($0.prefix(500)) } ?? "The server returned HTTP \(http.statusCode).")
        }
        return object
    }

    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse,
                    newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) {
        completionHandler(nil)
    }
}

