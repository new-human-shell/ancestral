import UIKit
import BackgroundTasks
import UserNotifications

// Opt-in local alerts. iOS decides when to refresh. Only a count and incoming
// sequence are requested. Neither message data nor sender names reach the OS.
@MainActor enum MailNotifications {
    static let identifier = "family.mail"
    private static let taskID = "org.rootenterprise.ancestral.mail"
    private static let credential = "mail.family-device.v1"
    private static let optedIn = "mail.enabled"
    private static let read = "mail.read"
    private static let notified = "mail.notified"
    private static let defaults = UserDefaults.standard
    private static let center = UNUserNotificationCenter.current()
    private static var revision = 0
    static var enabled: Bool {
        defaults.bool(forKey:optedIn) && UIApplication.shared.backgroundRefreshStatus == .available
    }

    static func register() {
        BGTaskScheduler.shared.register(forTaskWithIdentifier:taskID,using:.main) { task in
            let work = Task { @MainActor in
                schedule()
                let games = await FoosballNotifications.refresh()
                let success = await refresh() && games
                task.setTaskCompleted(success:success && !Task.isCancelled)
            }
            task.expirationHandler = { work.cancel() }
        }
    }

    @discardableResult static func schedule() -> Bool {
        guard (enabled || FoosballNotifications.enabled),
              UIApplication.shared.backgroundRefreshStatus == .available else { return false }
        let request = BGAppRefreshTaskRequest(identifier:taskID)
        request.earliestBeginDate = Date(timeIntervalSinceNow:15*60)
        do {
            try BGTaskScheduler.shared.submit(request)
            return true
        } catch { return false }
    }

    static func cancelIfUnused() {
        if !enabled && !FoosballNotifications.enabled {
            BGTaskScheduler.shared.cancel(taskRequestWithIdentifier:taskID)
        }
    }

    private static func clearAlert() {
        center.removePendingNotificationRequests(withIdentifiers:[identifier])
        center.removeDeliveredNotifications(withIdentifiers:[identifier])
    }

    private static func disable() {
        revision += 1
        defaults.removeObject(forKey:optedIn)
        defaults.removeObject(forKey:read)
        defaults.removeObject(forKey:notified)
        try? Secrets.remove(credential)
        cancelIfUnused()
        clearAlert()
    }

    private static func permitted() async -> Bool {
        let settings = await center.notificationSettings()
        switch settings.authorizationStatus {
        case .authorized, .provisional, .ephemeral: return true
        default: return false
        }
    }

    // Refresh permission after a trip to Settings. Never prompt at launch.
    static func reconcile() async -> Bool {
        guard defaults.bool(forKey:optedIn) else { return false }
        let ticket = revision
        let granted = await permitted()
        guard ticket == revision else { return false }
        if !granted || !enabled || (try? Secrets.get(credential)) == nil || !schedule() {
            disable()
            return true
        }
        return false
    }

    static func configure(key: String, lastRead: Int, enable: Bool) async -> Bool {
        guard enable, (0...9_007_199_254_740_991).contains(lastRead), key.utf8.count == 64,
              key.range(of:#"\A[a-f0-9]{64}\z"#,options:.regularExpression) != nil else {
            disable()
            return true
        }
        if enabled, (try? Secrets.get(credential)) == key {
            defaults.set(max(lastRead,defaults.integer(forKey:read)),forKey:read)
            if lastRead >= defaults.integer(forKey:notified) { clearAlert() }
            return false
        }
        disable()
        let ticket = revision
        guard UIApplication.shared.applicationState == .active,
              UIApplication.shared.backgroundRefreshStatus == .available else { return true }
        do {
            let allowed = try await center.requestAuthorization(options:[.alert,.sound])
            guard ticket == revision else { return false }
            guard allowed else { return true }
            try Secrets.set(credential,key,forBackgroundRefresh:true)
            defaults.set(lastRead,forKey:read)
            defaults.set(true,forKey:optedIn)
            if !schedule() { disable() }
        } catch {
            if ticket == revision { disable() }
        }
        return true
    }

    private static func refresh() async -> Bool {
        guard enabled, !Task.isCancelled else { return true }
        let ticket = revision
        let allowed = await permitted()
        guard ticket == revision, !Task.isCancelled else { return false }
        guard allowed else { disable(); return true }
        guard let key = try? Secrets.get(credential),
              let body = try? JSONSerialization.data(withJSONObject:[
                "id":String(repeating:"0",count:32),"key":key,"op":"mail-sync",
                "onlyCount":true,"since":defaults.integer(forKey:read)
              ] as [String:Any]) else { return false }
        let (code,result) = await HomesteadTransport.shared.porch(String(decoding:body,as:UTF8.self))
        guard !Task.isCancelled, ticket == revision, enabled else { return false }
        if code == 401 || code == 403 { disable(); return true }
        guard code == 200, let seq = result["seq"] as? Int, let unread = result["unread"] as? Int,
              seq >= 0, (0...32).contains(unread) else { return false }
        if unread == 0 || seq <= defaults.integer(forKey:read) { clearAlert(); return true }
        guard seq > defaults.integer(forKey:notified), UIApplication.shared.applicationState == .background else { return true }
        let content = UNMutableNotificationContent()
        content.title = "Ancestral"
        content.body = "You have new mail."
        content.sound = .default
        do {
            try await center.add(UNNotificationRequest(identifier:identifier,content:content,trigger:nil))
            if ticket == revision && seq > defaults.integer(forKey:read) {
                defaults.set(seq,forKey:notified)
            } else { clearAlert() }
            return true
        } catch { return false }
    }
}
