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
