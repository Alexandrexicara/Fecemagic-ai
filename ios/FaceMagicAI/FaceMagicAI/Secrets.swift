import Foundation

enum Secrets {
    // Revyl injects launch configuration values into the app process environment.
    // Xcode/Codemagic builds may instead provide the value through Info.plist.
    // Never log or commit the actual key.
    static var amigoAPIKey: String {
        let environmentValue = ProcessInfo.processInfo.environment["AMIGO_API_KEY"]
        let infoPlistValue = Bundle.main.object(forInfoDictionaryKey: "AMIGO_API_KEY") as? String

        return (environmentValue ?? infoPlistValue ?? "")
            .trimmingCharacters(in: .whitespacesAndNewlines)
    }
}
