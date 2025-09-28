import * as React from "react";
import Document, {
  Html,
  Head,
  Main,
  NextScript,
  DocumentContext,
} from "next/document";
import createEmotionServer from "@emotion/server/create-instance";
import theme from "@/styles/theme";
import createEmotionCache from "@/styles/createEmotionCache";

export default class MyDocument extends Document {
  render() {
    return (
      <Html lang="es">
        <Head>
          {/* PWA primary color */}
          <meta name="theme-color" content={theme.palette.primary.main} />

          {/* ===== FAVICONS & MANIFEST ===== */}
          {/* Favicon clásico (fallback universal) */}
          <link rel="icon" href="/favicon.ico" sizes="any" />
          {/* Favicon SVG (moderno y nítido en alta densidad) */}
          <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
          {/* Apple Touch Icon (iOS home screen) */}
          <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
          {/* Android / PWA icons (si usas manifest) */}
          <link rel="manifest" href="/site.webmanifest" />
          {/* Safari pinned tab (opcional) */}
          <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#2ecc71" />

          {/* Inyectar estilos de Emotion/MUI del SSR */}
          {(this.props as any).emotionStyleTags}
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

MyDocument.getInitialProps = async (ctx: DocumentContext) => {
  const originalRenderPage = ctx.renderPage;
  const cache = createEmotionCache();
  const { extractCriticalToChunks } = createEmotionServer(cache);

  ctx.renderPage = () =>
    originalRenderPage({
      enhanceApp: (App: any) => (props) =>
        <App emotionCache={cache} {...props} />,
    });

  const initialProps = await Document.getInitialProps(ctx);
  const emotionStyles = extractCriticalToChunks(initialProps.html);
  const emotionStyleTags = emotionStyles.styles.map((style) => (
    <style
      data-emotion={`${style.key} ${style.ids.join(" ")}`}
      key={style.key}
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: style.css }}
    />
  ));

  return {
    ...initialProps,
    emotionStyleTags,
  } as any;
};
