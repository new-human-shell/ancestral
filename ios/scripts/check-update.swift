import Foundation

// Run on the packaging Mac without signing, a network or a real invite.
@main
struct CheckUpdate {
    static func main() throws {
        let fixture = String(repeating:"a",count:32)
        let url = try SignedUpdate.catalog(fixture)
        let base = "https://ld0.org/yhwh/ios/family/" + fixture + "/ancestral/42-r1/"
        precondition((try? SignedUpdate.catalog(fixture + "/other")) == nil)
        func read(version: String = "0.100.0", code: String = "42", build: String = "42-r1",
                  expires: String = "2099-01-01T00:00:00Z") throws -> SignedUpdate? {
            let entry = ["version":version,"code":code,"build":build,"expires":expires]
            let data = try JSONSerialization.data(withJSONObject:["apps":["ancestral":entry]])
            return try SignedUpdate.newer(data,catalog:url,installed:"0.99.0",build:"41")
        }
        guard let update = try read() else { fatalError("Expected a newer signed release") }
        let older = try read(version:"0.98.0")
        let same = try read(code:"41")
        precondition(older == nil && same == nil)
        precondition((try? read(build:"../other")) == nil)
        precondition((try? read(expires:"2000-01-01T00:00:00Z")) == nil)
        func install(id: String = SignedUpdate.identifier, code: String = "42", path: String = "app.ipa") throws -> URL {
            let metadata = ["bundle-identifier":id,"bundle-version":code,"kind":"software"]
            let item: [String:Any] = ["metadata":metadata,"assets":[["kind":"software-package","url":base + path]]]
            let data = try PropertyListSerialization.data(fromPropertyList:["items":[item]],format:.xml,options:0)
            return try update.installer(data)
        }
        let handoff = try install()
        precondition(handoff.absoluteString.removingPercentEncoding ==
            "itms-services://?action=download-manifest&url=" + base + "manifest.plist")
        precondition((try? install(id:"org.example.different")) == nil)
        precondition((try? install(code:"41")) == nil)
        precondition((try? install(path:"other.ipa")) == nil)
        print("Verified signed update selection, manifest, and iOS installer URL")
    }
}
