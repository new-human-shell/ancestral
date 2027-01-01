import Foundation

// The family signer adds the Ancestral-only feed to the private device
// package. Neither the feed nor its installer URL crosses the web bridge.
struct SignedUpdate {
    static let identifier = "org.rootenterprise.ancestral"
    static let familyPage = URL(string:"https://ld0.org/yhwh/ios/#ancestral-title")!

    let version: String
    let code: String
    let manifest: URL

    static func catalog(_ token: String) throws -> URL {
        guard token.range(of:#"\A[0-9a-f]{32}\z"#, options:.regularExpression) != nil else {
            throw URLError(.badURL)
        }
        return URL(string:"https://ld0.org/yhwh/ios/family/" + token + "/releases.json")!
    }

    // Only a signed delivery with a newer Apple build can be offered.
    static func newer(_ data: Data, catalog: URL, installed: String, build: String,
                      now: Date = Date()) throws -> SignedUpdate? {
        struct Entry: Decodable {
            let version, code, build, expires: String
        }
        struct Catalog: Decodable { let apps: [String:Entry] }
        let releases = try JSONDecoder().decode(Catalog.self,from:data).apps
        guard releases.count == 1, let entry = releases["ancestral"],
              entry.build.range(of:#"\A[1-9][0-9]{0,19}-r[1-9][0-9]{0,9}\z"#,options:.regularExpression) != nil,
              entry.version.range(of:#"\A[0-9]{1,9}(\.[0-9]{1,9}){2}\z"#,options:.regularExpression) != nil,
              !installed.isEmpty, let current = Int(build), let target = Int(entry.code),
              current > 0, target > 0, String(target) == entry.code,
              let expiry = ISO8601DateFormatter().date(from:entry.expires), expiry > now else {
            throw URLError(.badServerResponse)
        }
        guard target > current, entry.version.compare(installed,options:.numeric) != .orderedAscending else {
            return nil
        }
        let manifest = catalog.deletingLastPathComponent().appendingPathComponent("ancestral")
            .appendingPathComponent(entry.build).appendingPathComponent("manifest.plist")
        return SignedUpdate(version:entry.version,code:entry.code,manifest:manifest)
    }

    // Validate the same immutable manifest iOS will fetch. Never follow a
    // package URL supplied by the feed or a game message.
    func installer(_ data: Data) throws -> URL {
        let plist = try PropertyListSerialization.propertyList(from:data,options:[],format:nil)
        let package = manifest.deletingLastPathComponent().appendingPathComponent("app.ipa")
        guard let root = plist as? [String:Any], let items = root["items"] as? [[String:Any]],
              items.count == 1, let metadata = items[0]["metadata"] as? [String:Any],
              metadata["bundle-identifier"] as? String == Self.identifier,
              metadata["bundle-version"] as? String == code,
              metadata["kind"] as? String == "software",
              let assets = items[0]["assets"] as? [[String:String]],
              assets == [["kind":"software-package","url":package.absoluteString]],
              let encoded = manifest.absoluteString.addingPercentEncoding(
                withAllowedCharacters:CharacterSet.alphanumerics.union(CharacterSet(charactersIn:"-._~"))),
              let url = URL(string:"itms-services://?action=download-manifest&url=" + encoded) else {
            throw URLError(.badServerResponse)
        }
        return url
    }
}
