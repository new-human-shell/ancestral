import UIKit
import UserNotifications

@main
final class AppDelegate: UIResponder, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    // A cold background fetch must not start WebKit or connect to the family.
    private var homestead: HomesteadViewController?
    private var pending: (identifier: String, invite: String?)?
    private var lastOpened: (id: String, date: Date)?

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        MailNotifications.register()
        NotificationCenter.default.addObserver(self, selector:#selector(refreshAvailabilityChanged(_:)),
            name:UIApplication.backgroundRefreshStatusDidChangeNotification, object:application)
        return true
    }

    @objc private func refreshAvailabilityChanged(_ notification: Notification) {
        guard WhatNotifications.enabled, UIApplication.shared.backgroundRefreshStatus == .available else { return }
        MailNotifications.schedule()
    }

    func connectHome() -> HomesteadViewController {
        if let homestead { return homestead }
        let home = HomesteadViewController()
        homestead = home
        return home
    }

    func applicationProtectedDataDidBecomeAvailable(_ application: UIApplication) {
        homestead?.resumeSignIn()
    }

    func setActive(_ active: Bool) {
        homestead?.setPorchActive(active)
        guard active else { return }
        deliverTap()
        Task { @MainActor in
            if await WhatNotifications.reconcile() {
                self.homestead?.whatChanged()
            }
            if await FoosballNotifications.reconcile() {
                self.homestead?.foosballChanged()
            }
            if await MailNotifications.reconcile() {
                self.homestead?.mailChanged()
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
            let notification = response.notification
            let identifier = notification.request.identifier
            let date = notification.date
            let invite = notification.request.content.userInfo["invite"] as? String
            Task { @MainActor in self.open(identifier, date: date, invite: invite) }
        }
        completionHandler()
    }

    func open(_ identifier: String, date: Date, invite: String?) {
        // A cold launch can deliver the same tap in both connection options
        // and the notification delegate. Keep it until the window is visible.
        if lastOpened?.id == identifier && lastOpened?.date == date { return }
        lastOpened = (identifier, date)
        pending = (identifier, invite)
        deliverTap()
    }

    private func deliverTap() {
        guard let home = homestead, home.viewIfLoaded?.window != nil,
              let tap = pending else { return }
        pending = nil
        WhatNotifications.tap(tap.identifier)
        if tap.identifier.hasPrefix("bedtime.") { home.openBedtime() }
        if tap.identifier == MailNotifications.identifier { home.openMail() }
        if tap.identifier == FoosballNotifications.identifier, let invite = tap.invite {
            home.openFoosball(invite)
        }
    }
}

final class HomesteadScene: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private var app: AppDelegate? { UIApplication.shared.delegate as? AppDelegate }

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession,
               options connectionOptions: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene, let app else { return }
        let window = UIWindow(windowScene: scene)
        window.rootViewController = app.connectHome()
        self.window = window
        window.makeKeyAndVisible()
        if let tap = connectionOptions.notificationResponse,
           tap.actionIdentifier == UNNotificationDefaultActionIdentifier {
            let notification = tap.notification
            app.open(notification.request.identifier, date: notification.date,
                     invite: notification.request.content.userInfo["invite"] as? String)
        }
    }

    func sceneDidBecomeActive(_ scene: UIScene) { app?.setActive(true) }
    func sceneWillResignActive(_ scene: UIScene) { app?.setActive(false) }

    // The link only brings this installation back. Its pending key stays in
    // Keychain and the service confirms it. A cold launch checks on startup.
    func scene(_ scene: UIScene, openURLContexts contexts: Set<UIOpenURLContext>) {
        guard contexts.contains(where: { $0.url.absoluteString == "ancestral-home://return/" }) else { return }
        (window?.rootViewController as? HomesteadViewController)?.resumeSignIn()
    }

    func sceneDidDisconnect(_ scene: UIScene) {
        window?.rootViewController = nil
        window = nil
    }
}
