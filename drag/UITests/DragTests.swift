import XCTest

final class DragTests: XCTestCase {
    func run(_ page: String, _ name: String) {
        let app = XCUIApplication()
        app.launchEnvironment["PAGE"] = "http://127.0.0.1:8123/" + page
        app.launch()
        let web = app.webViews.firstMatch
        let sleep = web.buttons.matching(NSPredicate(format: "label CONTAINS 'Sleep'")).firstMatch
        let first = web.buttons.matching(NSPredicate(format: "label CONTAINS 'My numbers'")).firstMatch
        let out = web.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'ORDER'")).firstMatch
        guard sleep.waitForExistence(timeout: 40) else { print("RESULT \(name) page did not load"); return }
        print("RESULT \(name) start: \(out.label)")
        sleep.press(forDuration: 0.9, thenDragTo: first, withVelocity: .slow, thenHoldForDuration: 0.3)
        Thread.sleep(forTimeInterval: 1.2)
        print("RESULT \(name) after the drag: \(out.label)")
        add(shot(app, name + "-drag"))
        let move = web.buttons.matching(NSPredicate(format: "label CONTAINS 'Ways to move'")).firstMatch
        move.press(forDuration: 0.9)
        Thread.sleep(forTimeInterval: 0.8)
        add(shot(app, name + "-picked"))
        sleep.tap()
        Thread.sleep(forTimeInterval: 1.2)
        print("RESULT \(name) after hold, let go, tap: \(out.label)")
        add(shot(app, name + "-tap"))
        app.terminate()
    }
    func shot(_ app: XCUIApplication, _ name: String) -> XCTAttachment {
        let a = XCTAttachment(screenshot: app.screenshot()); a.name = name; a.lifetime = .keepAlways; return a
    }
    func testAll() {
        run("page.html?v=old", "old page")
        run("page.html?v=new", "new page")
        run("frame.html?v=old", "old frame")
        run("frame.html?v=new", "new frame")
    }
}
