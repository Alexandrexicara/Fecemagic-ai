# FaceMagic AI — aplicativo iOS (Amigo SDK)

Este projeto é um **app nativo iOS** para integrar o SDK oficial AmigoFaceSwapSDK. Não é APK e não é um app Android.

## O que já está incluído
- Projeto Xcode nativo (iOS 16+).
- Dependência Swift Package Manager: https://github.com/AmigoAIAdmin/AmigoSDK_iOS.git (branch main).
- Inicialização do SDK uma vez, com progresso de download dos modelos.
- Seleção de foto de origem e foto-alvo para troca facial.
- Tela de câmera ao vivo com escolha de rosto de origem.
- Permissões de câmera e fotos.
- Chave lida do Info.plist; nenhum segredo é versionado no Git.

## Requisitos para compilar e testar
- Mac com macOS 13+ e Xcode 15+.
- iPhone físico com iOS 16+ e câmera para testar a troca ao vivo. O simulador não substitui o teste de câmera real.
- Chave Amigo válida configurada no target Xcode como Info.plist key `AMIGO_API_KEY`. A variável configurada no Render não é automaticamente acessível dentro do app iOS; não copie uma chave secreta para o repositório.

Abra `FaceMagicAI.xcodeproj`, selecione o target FaceMagicAI, configure `AMIGO_API_KEY` no Build Settings/Info.plist, escolha um iPhone conectado e execute.

## Limites importantes
- A integração é baseada no SDK iOS oficial; Android/Web não são incluídos por esse SDK.
- A Amigo informa Android como futuro/coming soon.
- A compilação e o teste físico precisam ser feitos em Mac/Xcode. Este repositório foi preparado, mas não foi compilado nem testado em dispositivo nesta etapa.
- A chave/API não garante licença comercial. A documentação do SDK informa licenciamento comercial; confirme autorização de uso comercial para FaceMagic AI antes de publicar.
- A publicação na App Store depende da conta Apple Developer, metadados, política de privacidade, consentimento/uso responsável de rostos, teste completo e aprovação da Apple. Não há garantia prévia de aprovação.

## Documentação oficial
- SDK iOS: https://github.com/AmigoAIAdmin/amigo_sdk_reference/blob/main/documents/ios/SDK_DOCUMENTATION.md
- Runbook do app exemplo: https://github.com/AmigoAIAdmin/amigo_sdk_reference/blob/main/examples/ios/README.md
- SDK Swift Package: https://github.com/AmigoAIAdmin/AmigoSDK_iOS
- Página do SDK: https://sdk.amigoai.io/
