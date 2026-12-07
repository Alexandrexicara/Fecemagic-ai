import SwiftUI
import WebKit
import UIKit

struct HomeView: View {
    var body: some View {
        NavigationStack {
            FaceMagicWebView(url: URL(string: "https://fecemagic-ai.netlify.app")!)
                .navigationTitle("FaceMagic AI")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItemGroup(placement: .topBarTrailing) {
                        NavigationLink {
                            FaceSwapView()
                        } label: {
                            Image(systemName: "person.crop.square")
                        }
                        .accessibilityLabel("Troca de rosto em foto")

                        NavigationLink {
                            LiveFaceSwapView()
                        } label: {
                            Image(systemName: "video.badge.waveform")
                        }
                        .accessibilityLabel("Troca de rosto ao vivo")
                    }
                }
        }
    }
}

private struct FaceMagicWebView: UIViewRepresentable {
    let url: URL

    func makeCoordinator() -> Coordinator {
        Coordinator()
    }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []

        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.uiDelegate = context.coordinator
        webView.navigationDelegate = context.coordinator
        webView.allowsBackForwardNavigationGestures = true
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.load(URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 30))
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate {
        // The website is HTTPS. iOS still asks the app for camera/microphone permission.
        // The app-level usage descriptions are supplied in Info.plist.
        func webView(
            _ webView: WKWebView,
            requestMediaCapturePermissionFor origin: WKSecurityOrigin,
            initiatedByFrame frame: WKFrameInfo,
            type: WKMediaCaptureType,
            decisionHandler: @escaping (WKPermissionDecision) -> Void
        ) {
            decisionHandler(.grant)
        }

        // Open links that request a new window in the normal system browser.
        func webView(
            _ webView: WKWebView,
            createWebViewWith configuration: WKWebViewConfiguration,
            for navigationAction: WKNavigationAction,
            windowFeatures: WKWindowFeatures
        ) -> WKWebView? {
            guard navigationAction.targetFrame == nil,
                  let destination = navigationAction.request.url else {
                return nil
            }
            UIApplication.shared.open(destination)
            return nil
        }
    }
}
