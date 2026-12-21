import { continueRender, delayRender, staticFile } from "remotion";

const FONT_FAMILY_AR = "Alexandria";
const FONT_FAMILY_LATIN = "Plus Jakarta Sans";

let started = false;

export function ensureFontsLoaded() {
  if (started || typeof document === "undefined") {
    return;
  }
  started = true;
  const handle = delayRender("Loading Qadirin Arabic and Latin fonts");

  const arFont = new FontFace(
    FONT_FAMILY_AR,
    `url(${staticFile("fonts/alexandria.woff2")}) format("woff2")`,
    {
      weight: "100 900",
      style: "normal",
      display: "block",
    },
  );

  const latinFont = new FontFace(
    FONT_FAMILY_LATIN,
    `url(${staticFile("fonts/plus-jakarta-sans.woff2")}) format("woff2")`,
    {
      weight: "200 800",
      style: "normal",
      display: "block",
    },
  );

  Promise.all([arFont.load(), latinFont.load()])
    .then((loaded) => {
      loaded.forEach((f) => document.fonts.add(f));
      continueRender(handle);
    })
    .catch((err) => {
      console.error("Failed to load local fonts:", err);
      continueRender(handle);
    });
}

export const AR_FONT = `'${FONT_FAMILY_AR}', '${FONT_FAMILY_LATIN}', sans-serif`;
export const LATIN_FONT = `'${FONT_FAMILY_LATIN}', '${FONT_FAMILY_AR}', sans-serif`;
