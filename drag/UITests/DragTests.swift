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
        run("page.html?v=win", "page, window listens")
        run("page.html?v=el", "page, tiles listen")
        run("frame.html?v=win", "frame, window listens")
        run("frame.html?v=el", "frame, tiles listen")
        run("frame.html?v=el&s=same", "frame same origin, tiles listen")
        run("frame.html?v=win&s=other", "frame other address, window listens")
        run("frame.html?v=el&s=other", "frame other address, tiles listen")
    }
}
