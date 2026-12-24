import Foundation
import Security

@MainActor
final class Inbox {
    private let endpoint = URL(string:"https://thedynamiclinker.com/api/ancestral/v1/")!
    private let activeKey = "inbox-active"
    private var claiming = false

    func request(_ operation: String, _ input: [String:Any]) async throws -> [String:Any] {
        let active = try Secrets.get(activeKey) ?? ""
        if operation == "status" { return ["phone":active] }
        if operation == "claim" {
            guard !claiming, let phone = input["phone"] as? String,
                  phone.range(of:#"^\+[1-9][0-9]{6,14}$"#,options:.regularExpression) != nil else {
                throw HomesteadError("Enter a phone number with its country code and try again.")
            }
            guard active.isEmpty || phone == active else { throw HomesteadError("This device is already connected to another inbox.") }
            claiming = true
            defer { claiming = false }
            let stored = try Secrets.get("mail."+phone)
            var key = input["recoveryKey"] as? String ?? ""
            if key.isEmpty { key = stored ?? "" }
            if key.isEmpty {
                var bytes = [UInt8](repeating:0,count:32)
                guard SecRandomCopyBytes(kSecRandomDefault,bytes.count,&bytes) == errSecSuccess else {
                    throw HomesteadError("Could not create your inbox credential.")
                }
                key = Data(bytes).base64EncodedString().replacingOccurrences(of:"+",with:"-")
                    .replacingOccurrences(of:"/",with:"_").replacingOccurrences(of:"=",with:"")
            }
            guard key.range(of:#"^[a-zA-Z0-9_-]{32,128}$"#,options:.regularExpression) != nil else {
                throw HomesteadError("Check the inbox recovery key.")
            }
            if stored == nil { try Secrets.set("mail."+phone,key) }
            let result = try await HomesteadTransport.shared.json(endpoint.appendingPathComponent("claim"),token:key,body:["phone":phone])
            guard result["phone"] as? String == phone else { throw HomesteadError("The inbox did not confirm this number.") }
            try Secrets.set("mail."+phone,key)
            try Secrets.set(activeKey,phone)
            return result
        }
        guard !active.isEmpty, let key = try Secrets.get("mail."+active) else {
            throw HomesteadError("Set up your number in Messages.")
        }
        if operation == "recovery" { return ["recoveryKey":key] }
        guard ["inbox","peer","thread","send"].contains(operation) else { throw HomesteadError("Unknown inbox request.") }
        return try await HomesteadTransport.shared.json(endpoint.appendingPathComponent(operation),token:key,body:input)
    }
}
