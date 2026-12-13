import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html";
import type { PropsWithChildren } from "react";

export default function Root({ children }: PropsWithChildren) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();

  return (
    <html lang="id" {...htmlAttributes}>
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
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
