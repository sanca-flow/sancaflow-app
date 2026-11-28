# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

## Mapa e API

A aba Explorar usa as atividades reais da API, agrupa atividades próximas no mesmo marcador e oferece lista no navegador. A posição solicitada por “Minha localização” só é usada no aparelho para exibir a posição e ordenar os resultados por distância em linha reta.

No Windows, faça instalações e compilação em um checkout local em NTFS se a unidade sincronizada apresentar erros de extração do npm. Abra a raiz do app nesse checkout antes de executar npm ci.
### Google Maps em um build Android próprio

1. No Google Cloud, associe faturamento ao projeto e habilite o **Maps SDK for Android**.
2. Defina o identificador definitivo do app em `SANCAFLOW_ANDROID_PACKAGE`.
3. Crie uma chave com restrição de aplicativo **Apps Android**, usando o identificador e o SHA-1 do certificado que assina o binário instalado. Use o SHA-1 de debug para builds locais e o de assinatura do app no Play Console para builds distribuídos pela Play Store. Prefira chaves separadas por ambiente.
4. Restrinja a chave à API **Maps SDK for Android**. A chave incorporada ao binário pode ser extraída e deve permanecer restrita no Google Cloud.
5. Copie `.env.example` para `.env.local` e preencha `GOOGLE_MAPS_ANDROID_API_KEY` e `SANCAFLOW_ANDROID_PACKAGE`. Em CI/EAS, configure as mesmas variáveis no ambiente do build. Gere e instale um novo binário com `npx expo run:android` ou com o pipeline de distribuição. Se a pasta `android` já existir, rode `npx expo prebuild --platform android` para reaplicar a configuração antes de compilar. Confirme o carregamento do mapa nesse binário.

Essa integração usa o SDK do mapa e Maps URLs. Places API, Routes API e Geolocation API ficam desabilitadas.

### Google Maps no iOS em uma etapa futura

Defina `ios.bundleIdentifier`, habilite faturamento e o **Maps SDK for iOS**, e crie uma chave separada com restrição ao bundle ID e à API. Passe a chave ao plugin `react-native-maps` em `iosGoogleMapsApiKey`, use `PROVIDER_GOOGLE` no iOS e gere um novo binário. A integração atual usa Apple Maps.

[Expo SDK 58 — react-native-maps](https://docs.expo.dev/versions/v58.0.0/sdk/map-view/) · [Expo SDK 58 — expo-location](https://docs.expo.dev/versions/v58.0.0/sdk/location/) · [Restrições de chaves do Google Maps](https://developers.google.com/maps/api-security-best-practices) · [Maps URLs](https://developers.google.com/maps/documentation/urls/get-started)
