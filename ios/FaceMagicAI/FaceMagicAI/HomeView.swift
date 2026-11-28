import SwiftUI

struct HomeView: View {
    var body: some View {
        NavigationStack {
            VStack(spacing: 18) {
                Image(systemName: "face.smiling.inverse")
                    .font(.system(size: 54))
                    .foregroundStyle(.purple)
                    .padding(.top, 24)

                Text("FaceMagic AI")
                    .font(.largeTitle.bold())

                Text("Use somente fotos e rostos que você tem autorização para utilizar.")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 24)

                NavigationLink {
                    FaceSwapView()
                } label: {
                    Label("Trocar rosto em foto", systemImage: "photo")
                        .font(.headline)
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(.blue)
                        .foregroundStyle(.white)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                }
                .padding(.horizontal, 24)

                NavigationLink {
                    LiveFaceSwapView()
                } label: {
                    Label("Troca de rosto ao vivo", systemImage: "video.fill")
                        .font(.headline)
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(.green)
                        .foregroundStyle(.white)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                }
                .padding(.horizontal, 24)

                Spacer()
            }
            .navigationTitle("FaceMagic AI")
            .navigationBarTitleDisplayMode(.inline)
        }
    }
}
