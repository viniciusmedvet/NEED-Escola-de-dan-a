import type { CapacitorConfig } from '@capacitor/cli';

// App nativo (Android) — empacota o build da pasta dist dentro do APK.
// Tudo roda no aparelho, sem servidor e sem internet.
const config: CapacitorConfig = {
  appId: 'br.com.nadiaessada.need',
  appName: 'NEED Passos',
  webDir: 'dist',
  backgroundColor: '#F6F9F3',
  android: {
    // o app não carrega nada de fora; impede conteúdo http misturado
    allowMixedContent: false
  }
};

export default config;
