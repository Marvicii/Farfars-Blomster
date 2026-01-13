import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html>
      <Head>
        {" "}
        {/* Favicon */}
        <link rel='icon' href='/favicon.ico' />
        {/* Material Symbols Icon Font */}
        <link
          href='https://fonts.googleapis.com/icon?family=Material+Symbols+Outlined'
          rel='stylesheet'
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
