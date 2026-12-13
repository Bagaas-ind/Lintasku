import { ScrollViewStyleReset } from "expo-router/html";
import type { PropsWithChildren } from "react";

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="id">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta name="theme-color" content="#B7F34A" />
        <meta name="description" content="Lintasku — catat aktivitas lari, bersepeda, trail run, dan renang secara gratis." />
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/lintasku-icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/lintasku-icon.svg" />
        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  );
}
