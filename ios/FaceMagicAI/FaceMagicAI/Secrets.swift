import Foundation

enum Secrets {
    static var amigoAPIKey: String {
        // Revyl iOS launch configurations are delivered as "-KEY value" arguments.
        let arguments = ProcessInfo.processInfo.arguments
        if let keyIndex = arguments.firstIndex(of: "-AMIGO_API_KEY"),
           arguments.indices.contains(keyIndex + 1) {
            let launchValue = arguments[keyIndex + 1]
                .trimmingCharacters(in: .whitespacesAndNewlines)
            if !launchValue.isEmpty {
                return launchValue
            }
        }

        // Keep support for Xcode/Codemagic builds that inject the key in Info.plist.
        let plistValue = (Bundle.main.object(forInfoDictionaryKey: "AMIGO_API_KEY") as? String)?
            .trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        if !plistValue.isEmpty, plistValue != "$(AMIGO_API_KEY)" {
            return plistValue
        }

        return ""
    }
}
