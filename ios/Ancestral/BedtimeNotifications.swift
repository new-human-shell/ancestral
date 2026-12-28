import UIKit
import UserNotifications

// Local calendar requests keep working when the game is closed or offline.
@MainActor enum BedtimeNotifications {
    private struct Note: Decodable {
        let id, name, body: String
        let minute: Int
        var identifier: String { "bedtime." + id }
        var time: DateComponents { DateComponents(hour:20,minute:minute) }
        func content(test: Bool = false) -> UNNotificationContent {
            let text = UNMutableNotificationContent()
            text.title = name + (test ? " · Test" : "")
            text.body = body
            text.sound = .default
            return text
        }
    }

    private static func day(_ date: Date) -> String {
        let d = Calendar.current.dateComponents([.year,.month,.day],from:date)
        return "\(d.year ?? 0)-\(d.month ?? 0)-\(d.day ?? 0)"
    }

    private static func evening(_ now: Date) -> String {
        let cal = Calendar.current
        let minutes = cal.component(.hour,from:now)*60 + cal.component(.minute,from:now)
        if minutes < 405, let yesterday = cal.date(byAdding:.day,value:-1,to:now) { return day(yesterday) }
        return day(now)
    }

    private static func requests(_ note: Note, now: Date, skipToday: Bool) -> [UNNotificationRequest] {
        func request(_ suffix: String, _ time: DateComponents, repeats: Bool = true) -> UNNotificationRequest {
            let trigger = UNCalendarNotificationTrigger(dateMatching:time,repeats:repeats)
            return UNNotificationRequest(identifier:note.identifier+suffix,content:note.content(),trigger:trigger)
        }
        let cal = Calendar.current
        let minutes = cal.component(.hour,from:now)*60 + cal.component(.minute,from:now)
        if !skipToday || minutes >= 1200 + note.minute { return [request("",note.time)] }

        // iOS daily repeats can't skip a single occurrence. Until the next app
        // visit restores the daily pair, repeat on the other six weekdays and
        // cover this weekday with dated requests (60 of 64 slots at most).
        var result: [UNNotificationRequest] = []
        let weekday = cal.component(.weekday,from:now)
        for offset in 1...6 {
            var time = note.time
            let next = (weekday+offset-1)%7+1
            time.weekday = next
            result.append(request(".week\(next)",time))
        }
        for week in 1...24 {
            guard let date = cal.date(byAdding:.day,value:7*week,to:now) else { continue }
            var time = cal.dateComponents([.year,.month,.day],from:date)
            time.hour = 20
            time.minute = note.minute
            result.append(request(".date"+day(date),time,repeats:false))
        }
        return result
    }

    static func command(_ action: String, plan: String) async -> [String:Any] {
        let center = UNUserNotificationCenter.current()
        let setting = "bedtime.enabled"
        let defaults = UserDefaults.standard
        if action == "enable" || action == "disable" {
            defaults.set(action == "enable",forKey:setting)
        }
        let enabled = defaults.bool(forKey:setting)
        let now = Date()
        if action == "goodnight" { defaults.set(evening(now),forKey:"bedtime.quietNight") }
        let quietNight = defaults.string(forKey:"bedtime.quietNight")
        let quiet = quietNight == evening(now)
        var response: [String:Any] = ["enabled":enabled,"quiet":quiet]
        do {
            if action == "settings", let url = URL(string:UIApplication.openNotificationSettingsURLString) {
                if !(await UIApplication.shared.open(url)) {
                    response["error"] = "Open Settings → Notifications → Ancestral."
                }
            }
            if action == "enable" {
                _ = try await center.requestAuthorization(options:[.alert,.sound])
            }
            let settings = await center.notificationSettings()
            let allowed = settings.authorizationStatus == .authorized ||
                settings.authorizationStatus == .provisional || settings.authorizationStatus == .ephemeral
            response["allowed"] = allowed
            let notes = try JSONDecoder().decode([Note].self,from:Data(plan.utf8)).filter {
                enabled && allowed && (($0.id == "mei" && $0.minute == 30) || ($0.id == "ramya" && $0.minute == 40))
            }
            let pending = await center.pendingNotificationRequests()
            let wanted = notes.flatMap { requests($0,now:now,skipToday:quietNight == day(now)) }
            let identifiers = Set(wanted.map { $0.identifier })
            let obsolete = pending.map { $0.identifier }.filter { $0.hasPrefix("bedtime.") && !identifiers.contains($0) }
            center.removePendingNotificationRequests(withIdentifiers:obsolete)
            let delivered = await center.deliveredNotifications()
            let dismissed = delivered.map { $0.request.identifier }.filter { id in
                id.hasPrefix("bedtime.") && (quiet || !notes.contains { id.hasPrefix($0.identifier) })
            }
            center.removeDeliveredNotifications(withIdentifiers:dismissed)
            for request in wanted {
                if let old = pending.first(where:{ $0.identifier == request.identifier }),
                    old.content.title == request.content.title, old.content.body == request.content.body { continue }
                try await center.add(request)
            }
            if action == "test", let note = notes.first {
                try await center.add(UNNotificationRequest(identifier:"bedtime.test",content:note.content(test:true),trigger:nil))
                response["tested"] = true
            }
        } catch {
            response["error"] = "Could not update notifications. " + error.localizedDescription
        }
        return response
    }
}
