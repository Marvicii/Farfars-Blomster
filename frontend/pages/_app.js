import Head from "next/head";
import "../assets/styles/globals.css";
import Header from "../compontents/header";
import Footer from "../compontents/footer";

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <link
          href='https://fonts.googleapis.com/icon?family=Material+Symbols+Outlined'
          rel='stylesheet'
        />
      </Head>
      <Header />
      <main>
        <Component {...pageProps} />
      </main>
      <Footer />
    </>
  );
}
