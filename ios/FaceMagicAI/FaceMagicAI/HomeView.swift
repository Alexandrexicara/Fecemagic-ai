import SwiftUI
import WebKit
import UIKit

struct HomeView: View {
    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                VStack(alignment: .leading, spacing: 14) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("FaceMagic AI")
                            .font(.title2.bold())
                        Text("Recursos de troca facial com o SDK Amigo")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }

                    HStack(spacing: 12) {
                        NavigationLink {
                            FaceSwapView()
                        } label: {
                            NativeFeatureButton(
                                title: "Trocar rosto em foto",
                                subtitle: "Escolher rosto e imagem",
                                symbol: "person.crop.square"
                            )
                        }
                        .buttonStyle(.plain)
                        .accessibilityIdentifier("amigoPhotoSwapButton")

                        NavigationLink {
                            LiveFaceSwapView()
                        } label: {
                            NativeFeatureButton(
                                title: "Câmera ao vivo",
                                subtitle: "Abrir troca facial Amigo",
                                symbol: "video.badge.waveform"
                            )
                        }
                        .buttonStyle(.plain)
                        .accessibilityIdentifier("amigoLiveSwapButton")
                    }
                }
                .padding(16)

                Divider()

                HStack {
                    Text("Plataforma FaceMagic")
                        .font(.headline)
                    Spacer()
                    Text("Web")
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(.secondary)
                }
                .padding(.horizontal, 16)
                .padding(.top, 12)
                .padding(.bottom, 8)

                FaceMagicWebView(url: URL(string: "https://fecemagic-ai.netlify.app")!)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
            .navigationTitle("FaceMagic AI")
            .navigationBarTitleDisplayMode(.inline)
        }
    }
}

private struct NativeFeatureButton: View {
    let title: String
    let subtitle: String
    let symbol: String

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Image(systemName: symbol)
                .font(.title2)
                .foregroundStyle(.white)
            Text(title)
                .font(.subheadline.bold())
                .foregroundStyle(.white)
                .multilineTextAlignment(.leading)
            Text(subtitle)
                .font(.caption)
                .foregroundStyle(.white.opacity(0.82))
                .multilineTextAlignment(.leading)
        }
        .frame(maxWidth: .infinity, minHeight: 112, alignment: .leading)
        .padding(12)
        .background(Color(red: 0.08, green: 0.42, blue: 0.28), in: RoundedRectangle(cornerRadius: 14))
        .contentShape(RoundedRectangle(cornerRadius: 14))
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
        func webView(
            _ webView: WKWebView,
            requestMediaCapturePermissionFor origin: WKSecurityOrigin,
            initiatedByFrame frame: WKFrameInfo,
            type: WKMediaCaptureType,
            decisionHandler: @escaping (WKPermissionDecision) -> Void
        ) {
            decisionHandler(.grant)
        }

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
