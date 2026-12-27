import Script from "next/script";

export default function Cats() {
  return (
    <>
      <div id="floor" />
      <canvas id="c" aria-hidden="true" />
      <button id="feed" type="button">feed</button>
      <Script src="/cats.js" strategy="afterInteractive" />
    </>
  );
}