import UIKit
import UserNotifications

/// Local alerts for a single signed-in player. Background checks share the
/// app's existing refresh slot with mail. Neither switch turns on the other.
@MainActor enum FoosballNotifications {
    static let identifier = "family.foosball"
    private static let credential = "foosball.device.v1"
    private static let room = "foosball.room"
    private static let last = "foosball.last"
    private static let defaults = UserDefaults.standard
    private static let center = UNUserNotificationCenter.current()
    private static var revision = 0
    static var enabled: Bool { defaults.string(forKey: room) != nil }

    private static func valid(_ value: String) -> Bool {
        value.utf8.count == 32 && value.range(of:#"\A[a-f0-9]{32}\z"#,options:.regularExpression) != nil
    }

    static func current(_ id: String) -> Bool {
        enabled && valid(id) && defaults.string(forKey:last) == "invite:" + id
    }

    private static func dismiss() {
        center.removePendingNotificationRequests(withIdentifiers:[identifier])
        center.removeDeliveredNotifications(withIdentifiers:[identifier])
    }

    private static func disable() {
        revision += 1
        defaults.removeObject(forKey:room)
        defaults.removeObject(forKey:last)
        try? Secrets.remove(credential)
        dismiss()
        MailNotifications.cancelIfUnused()
    }

    static func configure(key: String, enable: Bool, group: String) async {
        guard enable, group == "family" || valid(group),
              key.utf8.count == 64, key.range(of:#"\A[a-f0-9]{64}\z"#,options:.regularExpression) != nil else {
            disable()
            return
        }
        if defaults.string(forKey:room) == group, (try? Secrets.get(credential)) == key {
            _ = await reconcile()
            return
        }
        disable()
        guard UIApplication.shared.applicationState == .active else { return }
        let ticket = revision
        do {
            let granted = try await center.requestAuthorization(options:[.alert,.sound])
            guard granted, ticket == revision else { return }
            try Secrets.set(credential,key,forBackgroundRefresh:true)
            defaults.set(group,forKey:room)
            MailNotifications.schedule()
        } catch {
            if ticket == revision { disable() }
        }
    }

    static func reconcile() async -> Bool {
        guard enabled else { return false }
        let ticket = revision
        let settings = await center.notificationSettings()
        guard ticket == revision else { return false }
        if settings.authorizationStatus == .denied || (try? Secrets.get(credential)) == nil {
            disable()
            return true
        }
        MailNotifications.schedule()
        return false
    }

    static func notify(id: String, kind action: String) async {
        let game: String
        switch action {
        case "abc-invite", "abc-cancel": game = "abc"
        case "tilt-invite", "tilt-cancel": game = "tilt"
        default: game = ""
        }
        let kind = game.isEmpty ? action : String(action.dropFirst(game.count + 1))
        await display(id:id,kind:kind,game:game)
    }

    private static func display(id: String, kind: String, game: String?) async {
        guard enabled, valid(id) else { return }
        let previous = defaults.string(forKey:last) ?? ""
        let event = kind + ":" + id
        if kind == "clear" {
            if previous.hasSuffix(":" + id) {
                defaults.set(event,forKey:last)
                dismiss()
            }
            return
        }
        guard kind == "invite" || kind == "cancel", previous != event,
              kind != "invite" || !previous.hasSuffix(":" + id) else { return }
        let ticket = revision
        let content = UNMutableNotificationContent()
        content.title = "Ancestral"
        if game == "tilt" {
            content.body = kind == "invite" ? "You’ve been invited to dance at Tilt." : "That Tilt dance invitation ended. Maybe next time."
        } else if game == "abc" {
            content.body = kind == "invite" ? "You’ve been invited to play ABC House." : "That ABC House invitation ended. Maybe next time."
        } else {
            content.body = kind == "invite" ? "You’ve been invited to play foosball." : "Sorry, they walked away. Maybe next time."
        }
        content.sound = .default
        if kind == "invite" { content.userInfo = ["invite":id] }
        defaults.set(event,forKey:last)
        dismiss()
        do {
            try await center.add(UNNotificationRequest(identifier:identifier,content:content,trigger:nil))
            if !enabled || defaults.string(forKey:last) == "clear:" + id { dismiss() }
        } catch {
            if ticket == revision && defaults.string(forKey:last) == event {
                defaults.set(previous,forKey:last)
            }
        }
    }

    static func refresh() async -> Bool {
        guard let group = defaults.string(forKey:room) else { return true }
        let ticket = revision
        let previous = defaults.string(forKey:last)
        let family = group == "family"
        guard let key = try? Secrets.get(credential),
              let body = try? JSONSerialization.data(withJSONObject:[
                "id":family ? String(repeating:"0",count:32) : group, "family":family,
                "key":key, "op":"foosball-alert"
              ] as [String:Any]) else { return false }
        let (code,result) = await HomesteadTransport.shared.porch(String(decoding:body,as:UTF8.self))
        guard !Task.isCancelled, ticket == revision else { return false }
        if [401,403,410].contains(code) { disable(); return true }
        guard code == 200 else { return false }
        guard UIApplication.shared.applicationState == .background, defaults.string(forKey:last) == previous else { return true }
        if let alert = result["alert"] as? [String:Any], let id = alert["id"] as? String,
           let kind = alert["kind"] as? String {
            await display(id:id,kind:kind,game:alert["game"] as? String)
        } else if result["alert"] is NSNull, let previous, previous.hasPrefix("invite:") {
            await notify(id:String(previous.dropFirst(7)),kind:"clear")
        }
        return true
    }
}
