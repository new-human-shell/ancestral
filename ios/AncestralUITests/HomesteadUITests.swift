import XCTest

final class HomesteadUITests: XCTestCase {
    @MainActor
    func testHouseholdVoiceAndSettings() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launch()

        let settings = app.buttons["Settings"].firstMatch
        XCTAssertTrue(settings.waitForExistence(timeout: 50), app.debugDescription)
        let guide = app.buttons["Select · Controls"].firstMatch
        XCTAssertTrue(guide.waitForExistence(timeout: 5), app.debugDescription)
        guide.tap()
        let closeGuide = app.buttons["Close"].firstMatch
        XCTAssertTrue(closeGuide.waitForExistence(timeout: 5), app.debugDescription)
        closeGuide.tap()
        let enter = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Enter ·")).firstMatch
        XCTAssertTrue(enter.waitForExistence(timeout: 8))
        enter.tap()

        let resident = app.buttons["Walk to Rowan"].firstMatch
        XCTAssertTrue(resident.waitForExistence(timeout: 15), app.debugDescription)
        resident.tap()
        let teach = app.buttons["Teach their voice"].firstMatch
        XCTAssertTrue(teach.waitForExistence(timeout: 15), app.debugDescription)
        let spoken = app.webViews.descendants(matching: .staticText)
            .matching(NSPredicate(format: "label BEGINSWITH %@", "Finch,")).firstMatch
        XCTAssertTrue(spoken.waitForExistence(timeout: 5), app.debugDescription)
        teach.tap()
        let back = app.buttons["Back to conversation"].firstMatch
        XCTAssertTrue(back.waitForExistence(timeout: 8), app.debugDescription)
        let connect = app.buttons["Connect agent"].firstMatch
        XCTAssertTrue(connect.waitForExistence(timeout: 8), app.debugDescription)
        connect.tap()
        let chooser = app.alerts["Connect an agent"]
        XCTAssertTrue(chooser.buttons["Continue with ChatGPT"].waitForExistence(timeout: 8))
        XCTAssertTrue(chooser.buttons["Paste a ChatGPT reply"].exists)
        XCTAssertTrue(chooser.buttons["Use an OpenAI API key"].exists)
        chooser.buttons["Cancel"].tap()
        back.tap()
        XCTAssertTrue(teach.waitForExistence(timeout: 8))

        let close = app.buttons["Close"].firstMatch
        XCTAssertTrue(close.waitForExistence(timeout: 5))
        close.tap()
        app.buttons["Start · Settings"].firstMatch.tap()
        let family = app.buttons["Profile & family"].firstMatch
        XCTAssertTrue(family.waitForExistence(timeout: 8), app.debugDescription)
        family.tap()
        let farm = app.buttons["Back to farm"].firstMatch
        XCTAssertTrue(farm.waitForExistence(timeout: 8), app.debugDescription)
        app.buttons["Messages"].firstMatch.tap()
        XCTAssertTrue(app.buttons["My keys & invitations"].firstMatch.waitForExistence(timeout: 8), app.debugDescription)
        farm.tap()
        XCTAssertTrue(resident.waitForExistence(timeout: 8))

        app.terminate()
        app.launch()
        XCTAssertTrue(settings.waitForExistence(timeout: 50), app.debugDescription)
        XCTAssertTrue(enter.waitForExistence(timeout: 8), app.debugDescription)
    }
}
