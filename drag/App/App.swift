import SwiftUI
import WebKit

struct Web: UIViewRepresentable {
    let url: URL
    func makeUIView(context: Context) -> WKWebView { let w = WKWebView(); w.load(URLRequest(url: url)); return w }
    func updateUIView(_ view: WKWebView, context: Context) {}
}

@main struct TilesApp: App {
    var body: some Scene {
        WindowGroup { Web(url: URL(string: ProcessInfo.processInfo.environment["PAGE"] ?? "http://127.0.0.1:8123/page.html")!) }
    }
}
