import UIKit

@main
final class LuTubeApp: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey:Any]?) -> Bool {
        let root = UIWindow(frame:UIScreen.main.bounds)
        root.rootViewController = LuTubeViewController()
        window = root
        root.makeKeyAndVisible()
        return true
    }
}
