import CryptoKit
import UIKit
import UserNotifications

/// One explicit opt-in per installation and signed-in player. The grant is a
/// random group ID. No sender, message or key is sent to iOS banners.
@MainActor enum WhatNotifications {
    private static let credential = "what.background.v1"
    private static let grant = "what.grant"
    private static let noticed = "what.noticed"
    private static let active = "what.notificationIDs"
    private static let limit = 512
    private static let defaults = UserDefaults.standard
    private static let center = UNUserNotificationCenter.current()
    private static let safe = 0...9_007_199_254_740_991
    private static var revision = 0
    private static var pendingTap: String?
    private(set) static var openedMessage = 0
    private static var posting: Task<Bool,Never>?
    private static var identifier: String? { defaults.string(forKey:grant) }
    static var enabled: Bool { identifier != nil }

    private struct Account: Codable {
        let view: String
        let player: String
        let key: String
        var fields: [String] { view.components(separatedBy:".") }
    }

    private static func account() -> Account? {
        guard enabled, let raw = try? Secrets.get(credential) else { return nil }
        return try? JSONDecoder().decode(Account.self,from:Data(raw.utf8))
    }

    // Match the account fingerprint supplied by the authenticated family sync
    // to a local Keychain record, never to a key supplied by the UI.
    private static func playerKey(_ view: String) -> String? {
        guard view.utf8.count < 208,
              view.range(of:#"\Afamily\.[a-f0-9]{32}\.[a-z][a-z0-9_-]{0,63}\.(?:jason|legacy-mei|legacy-ramya|[a-f0-9]{32})\.[a-f0-9]{64}\z"#,options:.regularExpression) != nil
        else { return nil }
        let fields = view.components(separatedBy:".")
        for slot in ["session","legacy"] {
            let record: String?
            do { record = try Secrets.get("ancestral.player.v1." + slot) } catch { return nil }
            guard let raw = record, !raw.isEmpty else { continue }
            guard let person = try? JSONSerialization.jsonObject(with:Data(raw.utf8)) as? [String:Any],
                  person[slot == "session" ? "role" : "as"] as? String == fields[2],
                  person["paused"] as? Bool != true, let key = person["key"] as? String,
                  key.range(of:#"\A[a-f0-9]{64}\z"#,options:.regularExpression) != nil else { return nil }
            let fingerprint = SHA256.hash(data:Data(key.utf8)).map { String(format:"%02x",$0) }.joined()
            return fingerprint == fields[4] ? key : nil
        }
        return nil
    }

    static func checkPlayer() {
        guard enabled else { return }
        guard let user = account(), playerKey(user.view) == user.key else { disable(); return }
    }

    static func matches(_ view: String) -> Bool { account()?.view == view }

    private static var activeIDs: [Int] { defaults.array(forKey:active) as? [Int] ?? [] }

    private static func dismiss(_ ids: [String]) {
        guard !ids.isEmpty else { return }
        center.removePendingNotificationRequests(withIdentifiers:ids)
        center.removeDeliveredNotifications(withIdentifiers:ids)
    }

    private static func disable() {
        revision += 1
        pendingTap = nil
        openedMessage = 0
        posting?.cancel()
        posting = nil
        if let id = identifier { dismiss([id] + activeIDs.map { "\(id).\($0)" }) }
        defaults.removeObject(forKey:active)
        defaults.removeObject(forKey:grant)
        defaults.removeObject(forKey:noticed)
        try? Secrets.remove(credential)
        MailNotifications.cancelIfUnused()
    }

    static func configure(view: String, player: String, latest: Int) async {
        disable()
        guard safe.contains(latest), let key = playerKey(view),
              player.range(of:#"\A[a-f0-9]{32}\z"#,options:.regularExpression) != nil,
              UIApplication.shared.applicationState == .active,
              UIApplication.shared.backgroundRefreshStatus == .available else { return }
        let ticket = revision
        do {
            guard try await center.requestAuthorization(options:[.alert,.sound]),
                  ticket == revision, playerKey(view) == key else { return }
            let data = try JSONEncoder().encode(Account(view:view,player:player,key:key))
            try Secrets.set(credential,String(decoding:data,as:UTF8.self),forBackgroundRefresh:true)
            defaults.set(latest,forKey:noticed)
            defaults.set("family.what." + UUID().uuidString,forKey:grant)
            MailNotifications.schedule()
        } catch { if ticket == revision { disable() } }
    }

    static func reconcile() async -> Bool {
        guard let id = identifier else { return false }
        let granted = await MailNotifications.permitted()
        guard id == identifier else { return false }
        checkPlayer()
        guard enabled else { return true }
        guard granted else { disable(); return true }
        // A temporary pause in background refresh doesn't revoke permission.
        // Keep the opt-in and message cursor for the next scheduling attempt.
        MailNotifications.schedule()
        return false
    }

    static func tap(_ request: String) {
        guard let id = identifier else { return }
        // Accept a per-message tap as well as an older single notification.
        if request == id { pendingTap = id; openedMessage = 0; return }
        guard request.hasPrefix(id + "."),
              let number = Int(request.dropFirst(id.count + 1)),
              safe.contains(number), number > 0 else { return }
        pendingTap = id
        openedMessage = number
    }

    private static func validated(_ ids: [Int]) -> [Int]? {
        guard ids.count <= limit, ids.allSatisfy({ $0 > 0 && safe.contains($0) }) else { return nil }
        return Set(ids).sorted()
    }

    // Wait for the next authenticated list before delivering even a cold tap.
    // The foreground chat alone handles delivery and read receipts.
    static func foreground(view: String, player: String, latest: Int, unread: Bool, visible: Bool, ids: String?) -> Bool {
        guard let id = identifier, safe.contains(latest) else { return false }
        guard let user = account(), user.view == view, user.player == player else { disable(); return false }
        let incoming: [Int]
        let complete: Bool
        if let ids, ids != "null" {
            guard ids.utf8.count <= 16_384,
                  let raw = try? JSONDecoder().decode([Int].self,from:Data(ids.utf8)),
                  let list = validated(raw) else { return false }
            incoming = list
            complete = true
        } else {
            // Compatibility with a previous WebView that only reported a maximum.
            incoming = unread && latest > 0 ? [latest] : []
            complete = !unread
        }
        let open = pendingTap == id
        pendingTap = nil
        if visible || open { dismiss([id]) } // Previous single-alert format only.
        _ = enqueue(id,incoming,complete:complete)
        return open
    }

    // A background check and the first foreground poll can overlap. Serialise
    // requests across await points and only commit each successful message.
    private static func enqueue(_ id: String, _ incoming: [Int], complete: Bool) -> Task<Bool,Never> {
        let previous = posting
        let work = Task<Bool,Never> { @MainActor in
            _ = await previous?.value
            guard id == identifier, !Task.isCancelled else { return false }
            let old = Set(activeIDs)
            let cursor = defaults.integer(forKey:noticed)
            let fresh = incoming.filter { $0 > cursor }
            let keep = complete ? old.intersection(incoming) : old
            let current = Array(keep.union(fresh).sorted().suffix(limit))
            let gone = old.subtracting(current)
            if !gone.isEmpty { dismiss(gone.map { "\(id).\($0)" }) }
            if !fresh.isEmpty || (complete && incoming.isEmpty) { dismiss([id]) }
            // Register before posting so sign-out can clear in-flight requests.
            if !fresh.isEmpty || !gone.isEmpty { defaults.set(current,forKey:active) }
            for number in fresh {
                guard id == identifier, !Task.isCancelled else { return false }
                let request = "\(id).\(number)"
                do { try await PixelLetter.what.post(request,thread:id) }
                catch { return false }
                guard id == identifier else { dismiss([request]); return false }
                defaults.set(number,forKey:noticed)
            }
            return true
        }
        posting = work
        return work
    }

    static func refresh() async -> Bool {
        guard let id = identifier, !Task.isCancelled else { return true }
        let granted = await MailNotifications.permitted()
        guard id == identifier, !Task.isCancelled else { return false }
        guard granted else { disable(); return true }
        guard let user = account(), user.fields.count == 5 else { return false }
        let fields = user.fields
        let tab = UUID().uuidString.replacingOccurrences(of:"-",with:"").lowercased().prefix(24)
        let request: [String:Any] = [
            "op":"what-list","alertsOnly":true,"id":fields[1],"as":fields[2],"accountId":fields[3],
            "session":String(tab),"family":true,"key":user.key
        ]
        guard let data = try? JSONSerialization.data(withJSONObject:request) else { return false }
        let (code,result) = await HomesteadTransport.shared.porch(String(decoding:data,as:UTF8.self))
        guard !Task.isCancelled, id == identifier else { return false }
        if [401,403,410].contains(code) { disable(); return true }
        guard code == 200, let player = result["self"] as? String,
              let threads = result["threads"] as? [[String:Any]] else { return false }
        guard player == user.player else { disable(); return true }
        guard UIApplication.shared.applicationState == .background else { return true }
        let incoming: [Int]
        let complete: Bool
        if let value = result["unreadIds"] {
            guard let raw = value as? [Int], let list = validated(raw) else { return false }
            incoming = list
            complete = true
        } else {
            // Older servers offer only the delivery batch and thread summaries.
            var ids = Set<Int>()
            for row in result["pending"] as? [[String:Any]] ?? [] {
                if let sender = row["sender"] as? String, sender != player,
                   let number = row["id"] as? Int { ids.insert(number) }
            }
            let unread = threads.filter { ($0["unread"] as? Int ?? 0) > 0 }
            for thread in unread {
                if let sender = thread["sender"] as? String, sender != player,
                   let number = thread["latest"] as? Int { ids.insert(number) }
            }
            guard let list = validated(Array(ids)) else { return false }
            incoming = list
            complete = unread.isEmpty && list.isEmpty
        }
        let work = enqueue(id,incoming,complete:complete)
        return await withTaskCancellationHandler(operation:{ await work.value },onCancel:{ work.cancel() })
    }
}

/// Match the 18-pixel phone sprite and the postbox envelope. iOS owns the
/// banner layout and type, so the only attachment is a locally drawn tile.
@MainActor enum PixelLetter {
    case what, mail

    func post(_ identifier: String, thread: String? = nil) async throws {
        let content = UNMutableNotificationContent()
        content.title = self == .what ? "What?" : "Ancestral"
        content.body = self == .what ? "You have a new message." : "You have new mail."
        if let thread { content.threadIdentifier = thread }
        content.sound = .default
        let file = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + ".png")
        defer { try? FileManager.default.removeItem(at:file) }
        if (try? sprite().write(to:file,options:.atomic)) != nil,
           let icon = try? UNNotificationAttachment(identifier:"sprite",url:file,options:nil) {
            content.attachments = [icon]
        }
        let center = UNUserNotificationCenter.current()
        do {
            try await center.add(UNNotificationRequest(identifier:identifier,content:content,trigger:nil))
        } catch {
            guard !content.attachments.isEmpty, !Task.isCancelled else { throw error }
            // An attachment quota should not cost someone an alert.
            content.attachments = []
            try await center.add(UNNotificationRequest(identifier:identifier,content:content,trigger:nil))
        }
    }

    private func sprite() -> Data {
        let format = UIGraphicsImageRendererFormat()
        format.scale = 10
        let renderer = UIGraphicsImageRenderer(size:CGSize(width:18,height:18),format:format)
        return renderer.pngData { context in
            func fill(_ x: Int, _ y: Int, _ w: Int, _ h: Int, _ rgb: Int) {
                UIColor(red:CGFloat(rgb >> 16)/255,green:CGFloat(rgb >> 8 & 255)/255,
                        blue:CGFloat(rgb & 255)/255,alpha:1).setFill()
                context.fill(CGRect(x:x,y:y,width:w,height:h))
            }
            if self == .what {
                fill(2,1,14,16,0x172336)
                fill(1,3,16,12,0x172336)
                fill(2,1,14,15,0x14b968)
                fill(1,3,16,11,0x14b968)
                fill(3,1,12,1,0x72d5a4)
                fill(3,15,12,1,0x109654)
                let rows = ["...*****...","..*.....*..",".*.**....*.","*..**.....*","*..*......*",
                            "*...*.....*","*....*.**.*",".*....***.*",".*.......*.",".*..*...*..","****.***..."]
                for (y,row) in rows.enumerated() {
                    for (x,c) in row.enumerated() where c == "*" { fill(3+x,3+y,1,1,0xffffff) }
                }
            } else {
                fill(1,3,16,12,0x31233a)
                fill(2,4,14,10,0xffe4a7)
                fill(2,13,14,1,0xe4a059)
                for i in 0..<7 {
                    for x in [2+i,15-i] {
                        fill(x,13-i*5/6,1,1,0xc3834b)
                        fill(x,5+i*5/6,1,1,0x895135)
                        fill(x,4+i*5/6,1,1,0xfff8da)
                    }
                }
            }
        }
    }
}
