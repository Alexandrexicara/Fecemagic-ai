import Foundation

enum Secrets {
    // Configure AMIGO_API_KEY in the Xcode target's Info.plist/build settings.
    // Do not commit the actual key into this repository.
    static var amigoAPIKey: String {
        (Bundle.main.object(forInfoDictionaryKey: "AMIGO_API_KEY") as? String)?
            .trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
    }
}
