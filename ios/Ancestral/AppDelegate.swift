import UIKit
import UserNotifications

@main
final class AppDelegate: UIResponder, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    var window: UIWindow?

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        MailNotifications.register()
        if application.applicationState != .background { showHomestead() }
        return true
    }

    // A cold background fetch needs the count endpoint only. Leave WebKit
    // and the real-time family connection asleep until a person comes back.
    private func showHomestead() {
        guard self.window == nil else { return }
        let window = UIWindow(frame: UIScreen.main.bounds)
        window.rootViewController = HomesteadViewController()
        window.makeKeyAndVisible()
        self.window = window
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        showHomestead()
    }

    // The website copies the invitation at the recipient's request. The
    // launch URL can only request a blank paste form, including on cold start.
    func application(_ app: UIApplication, open url: URL,
                     options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        guard url.absoluteString == "ancestral-invite://paste" else { return false }
        showHomestead()
        guard let home = window?.rootViewController as? HomesteadViewController else { return false }
        home.openInvitationPaste()
        return true
    }

    func applicationWillResignActive(_ application: UIApplication) {
        (window?.rootViewController as? HomesteadViewController)?.setPorchActive(false)
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        showHomestead()
        (window?.rootViewController as? HomesteadViewController)?.setPorchActive(true)
        Task { @MainActor in
            if await MailNotifications.reconcile() {
                (self.window?.rootViewController as? HomesteadViewController)?.mailChanged()
            }
        }
    }

    nonisolated func userNotificationCenter(_ center: UNUserNotificationCenter,
        willPresent notification: UNNotification,
        withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        completionHandler([.banner,.list,.sound])
    }

    nonisolated func userNotificationCenter(_ center: UNUserNotificationCenter,
        didReceive response: UNNotificationResponse,
        withCompletionHandler completionHandler: @escaping () -> Void) {
        if response.actionIdentifier == UNNotificationDefaultActionIdentifier {
            let identifier = response.notification.request.identifier
            Task { @MainActor in
                self.showHomestead()
                let home = self.window?.rootViewController as? HomesteadViewController
                if identifier.hasPrefix("bedtime.") { home?.openBedtime() }
                if identifier == MailNotifications.identifier { home?.openMail() }
            }
        }
        completionHandler()
    }
}
