import Foundation
import Security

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

    static func set(_ name: String, _ value: String) throws {
        var request = query(name)
        let data = Data(value.utf8)
        var status = SecItemUpdate(request as CFDictionary,[kSecValueData as String:data] as CFDictionary)
        if status == errSecItemNotFound {
            request[kSecAttrAccessible as String] = kSecAttrAccessibleWhenUnlockedThisDeviceOnly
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

    @MainActor func porch(_ raw: String) async -> (Int,[String:Any]) {
        let offline = ["error":"No signal. Try again."]
        guard raw.utf8.count <= 6144,
              let url = URL(string:"https://thedynamiclinker.com/yhwh/ios/ancestral/api/together") else { return (0,offline) }
        let body = Data(raw.utf8)
        guard (try? JSONSerialization.jsonObject(with:body)) is [String:Any] else { return (0,offline) }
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
