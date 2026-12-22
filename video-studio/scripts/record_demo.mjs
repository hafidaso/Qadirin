// Films the site for the demo video, one clip per scene, timed on the voice.
// First: (in the repository root) bun run build && bunx vite preview --port 5198
// Then:  node scripts/record_demo.mjs [scene…]
// Accounts and complaints are answered by this script: nothing is sent to the real database or by e-mail.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";

const SITE = process.env.DEMO_SITE ?? "http://127.0.0.1:5198/";
const ZOOM = 1.5;
const SIZE = { width: 1440 * ZOOM, height: 810 * ZOOM };
const voice = JSON.parse(readFileSync("src/data/demoVoice.json", "utf8"));
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

const complaint = {
  id: "c1", place_id: "coaph-59", category: "access", phone: "", status: "sent", reply: "", created_at: new Date().toISOString(),
  message: "Le 18 décembre, la porte était trop étroite pour mon fauteuil. Je n’ai pas pu entrer.",
};

/** A signed-in account whose answers come from here. */
async function signIn(context, role, complaints) {
  const part = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const user = { id: "00000000-0000-0000-0000-000000000001", email: "demo@exemple.invalid" };
  const session = { access_token: `${part({ alg: "HS256" })}.${part({ sub: user.id, exp: 4e9 })}.x`, refresh_token: "x", expires_at: 4e9, expires_in: 1e9, token_type: "bearer", user };
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
  await context.route(/\.supabase\.co\//, (route) => {
    const url = new URL(route.request().url());
    const json = (body) => route.fulfill({ json: body, headers: cors });
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    const name = url.pathname.split("/").pop();
    if (name === "accounts") return json({ role, org_name: role === "person" ? "" : "Ministère (exemple)", region_code: "", approved: true });
    if (name === "file_complaint") {
      const sent = route.request().postDataJSON();
      complaints.unshift({ ...complaint, place_id: sent.place, category: sent.kind, message: sent.note });
      return json(true);
    }
    if (name === "answer_complaint") return json(true);
    return json(name.endsWith("complaints") ? complaints : []);
  });
  // The complaint is invented: it must not name a real centre.
  await context.route(/\/assets\/.*\.js$/, async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace('"nameFr":"COAPH Tan-Tan"', '"nameFr":"Centre d’exemple"').replace(/("nameFr":"Centre d’exemple".*?"city":)"Tan-Tan"/, '$1""') });
  });
  await context.addInitScript((value) => {
    const key = "sb-joshcpfpcvppvhtjllyo-auth-token";
    localStorage.setItem(key, value);
  }, JSON.stringify(session));
}

const SCENES = {
  accueil: { path: "#/", play: async (d) => {
    await d.at(3.2); await d.move(d.page.getByRole("link", { name: "Explorer les opportunités" }));
    await d.at(5.6); await d.scroll(620, 1800);
    await d.at(9.2); await d.scroll(-620, 1000);
    await d.at(11.4); await d.lang("ar");
    await d.at(13.2); await d.lang("en");
    await d.at(14.8); await d.lang("fr");
  } },
  espace: { path: "#/jeune", play: async (d) => {
    await d.at(1.6); await d.move(d.page.getByRole("heading", { name: "Bonjour Hiba" }));
    await d.at(2.9); await d.show(d.page.getByRole("heading", { name: "Offres pour vous" }), 1300, 150);
    await d.at(5); await d.move(d.page.locator(".candidate-opportunities li a").first());
    await d.at(6.9); await d.click(d.page.locator(".candidate-opportunities li a").first());
  } },
  offre: { path: "#/jeune/offres?offre=off-1", ready: (d) => d.show(d.page.getByRole("heading", { name: "Assistant(e) administratif(ve)" }).first(), 1, 120), play: async (d) => {
    await d.at(1.5); await d.move(d.page.getByText("Compétences demandées présentes").first());
    await d.at(4); await d.show(d.page.getByRole("button", { name: /Postuler/ }).first(), 1900, 560);
    await d.at(7.4); await d.click(d.page.getByRole("button", { name: /Postuler/ }).first());
  } },
  cv: { path: "#/jeune/cv", play: async (d) => {
    await d.at(1.8); await d.move(d.page.getByRole("heading", { name: "Expérience" }));
    await d.at(3.6); await d.move(d.page.getByText("Afficher mes aménagements utiles"));
    await d.at(5.6); await d.click(d.page.getByText("Afficher mes aménagements utiles"));
    await d.at(6.5); await d.scroll(480, 1300);
  } },
  carte: { path: "#/lieux?vue=carte", settle: 5000, ready: (d) => d.show(d.page.getByLabel("Ville ou lieu"), 1, 38), play: async (d) => {
    await d.at(1.2); await d.click(d.page.getByLabel("Ville ou lieu"));
    await d.page.keyboard.type("Ouarzazate", { delay: 55 });
    await d.at(3.1); await d.show(d.page.locator(".leaflet-container"), 900, 110);
    await d.at(4.3); await d.click(d.page.getByRole("button", { name: /COAPH Ouarzazate/ }).first());
  } },
  droits: { path: "#/jeune/droits", play: async (d) => {
    await d.at(1.2); await d.show(d.page.getByRole("heading", { name: /Démarches \(38\)/ }), 1300, 110);
    await d.at(3); await d.click(d.page.getByRole("button", { name: /Étapes et documents/ }).nth(1));
    await d.at(4.2); await d.scroll(330, 1900);
  } },
  videos: { path: "#/jeune/droits", ready: async (d) => {
    const details = d.page.getByRole("button", { name: /Étapes et documents/ }).first();
    await d.show(details, 1, 300);
    await d.click(details);
    await d.show(d.page.locator(".rights-details video").first(), 1, 190);
  }, play: async (d) => {
    await d.at(1); await d.move(d.page.locator(".rights-details video").first());
  } },
  assistant: { path: "#/jeune/assistant", ready: (d) => d.scroll(60, 1), play: async (d) => {
    const [, question] = voice.assistant.cues;
    const send = d.page.locator(".ask-form button[type=submit]");
    await d.at(1.6); await d.click(d.page.getByRole("button", { name: "Poser ma question à la voix" }));
    // The clip starts half a second before the voice.
    await d.at(question.from + 0.5);
    await d.page.evaluate((ms) => window.demoSay("Où est le centre COAPH à Ouarzazate", ms), (question.to - question.from) * 1000);
    await d.at(question.to + 0.6); await d.click(send);
    await d.page.locator(".faq-bubble-bot").nth(1).waitFor();
    await d.at(question.to + 2.4); await d.move(d.page.locator(".faq-bubble-bot").last().getByText(/data\.gov\.ma/).last());
  } },
  reclamation: { path: "#/reclamations?lieu=coaph-59", account: "person", complaints: [], play: async (d) => {
    await d.at(0.8); await d.move(d.page.locator("#complaint-kind")); await d.page.locator("#complaint-kind").selectOption("access");
    await d.at(1.8); await d.click(d.page.locator("#complaint-text"));
    await d.page.keyboard.type(complaint.message, { delay: 13 });
    await d.at(4.1); await d.show(d.page.getByRole("button", { name: "Envoyer la réclamation" }), 600, 420);
    await d.click(d.page.getByRole("button", { name: "Envoyer la réclamation" }));
    await d.page.getByRole("heading", { name: "Mes réclamations" }).waitFor();
    await d.show(d.page.getByRole("heading", { name: "Mes réclamations" }), 700, 330);
  } },
  horsligne: { path: "#/jeune", ready: async (d) => {
    // The connection is really cut below: the first visit saved every page.
    await d.page.evaluate(() => navigator.serviceWorker.ready);
    await d.page.evaluate(() => scrollTo(0, 0));
  }, play: async (d) => {
    const tab = (name) => d.page.getByRole("navigation").getByRole("button", { name, exact: true }).or(d.page.getByRole("navigation").getByRole("link", { name, exact: true })).first();
    await d.at(1.3); await d.page.context().setOffline(true);
    await d.page.getByText("Mode hors ligne").waitFor();
    await d.at(7.8); await d.click(tab("Mes droits"));
    await d.at(9.2); await d.click(tab("Lieux proches"));
    await d.at(10.4); await d.click(tab("Mon CV"));
    await d.page.getByRole("heading", { name: "Mon CV" }).waitFor();
  } },
  employeur: { path: "#/employeur", play: async (d) => {
    await d.at(1.6); await d.move(d.page.getByText("Respect de la vie privée").first());
    await d.at(3.4); await d.show(d.page.getByText("Aménagement demandé"), 1700, 200);
    const answers = d.page.locator("table select");
    await d.at(6.6); await d.move(answers.nth(0)); await answers.nth(0).selectOption({ label: "Confirmé" });
    await d.at(7.7); await d.move(answers.nth(1)); await answers.nth(1).selectOption({ label: "Adaptation lancée" });
    await d.at(8.8); await d.move(answers.nth(2)); await answers.nth(2).selectOption({ label: "Confirmé" });
  } },
  bureau: { path: "#/amenagement", settle: 2500, ready: (d) => d.show(d.page.locator("canvas").first(), 1, 90), play: async (d) => {
    const said = (i) => voice.bureau.cues[i].from + 0.5;
    const label = (name) => d.page.locator(".office-label", { hasText: name });
    const measure = (i) => d.page.locator(".office-list").first().locator("input").nth(i);
    await d.at(said(1)); await d.move(label("Accès à l’étage"));
    await d.at(said(2)); await d.move(label("Entrée"));
    await d.at(said(2) + 2.2); await d.move(label("Sanitaires"));
    await d.at(said(3)); await d.show(measure(0), 900, 150);
    for (let i = 0; i < 5; i++) {
      await d.at(said(4) + (i - 1) * 1.05);
      const box = await measure(i).boundingBox();
      if (box.y > SIZE.height - 120) await d.show(measure(i), 350, 420);
      await d.click(measure(i));
    }
    await d.show(d.page.locator(".office-count"), 700, 190);
    await d.at(said(6)); await d.click(d.page.getByRole("button", { name: "Imprimer mon plan d’action" }));
  }, after: async (d) => {
    // The sheet the page really prints.
    await d.page.emulateMedia({ media: "print" });
    await d.page.setViewportSize({ width: 1700, height: 1200 });
    await d.page.locator(".print-only").screenshot({ path: "public/demo/art/plan.png" });
  } },
  association: { path: "#/association", play: async (d) => {
    const note = d.page.getByRole("textbox", { name: "Note de vérification" }).first();
    await d.at(1.2); await d.click(note);
    await d.page.keyboard.type("Visite faite le 21 décembre : entrée sans marche.", { delay: 32 });
    await d.at(4.6); await d.click(d.page.getByRole("button", { name: /^Valider/ }).first());
    await d.at(5.6); await d.move(d.page.getByText("Vérifié", { exact: true }).first());
  } },
  ministere: { path: "#/decideur", settle: 3500, ready: (d) => d.show(d.page.locator("canvas").first(), 1, 90), play: async (d) => {
    await d.at(1.6); await d.move(d.page.locator("canvas").first());
    await d.at(3.6); await d.click(d.page.getByRole("button", { name: "Voir le plan proposé" }));
  } },
  reponse: { path: "#/organisation", account: "decider", complaints: [complaint], settle: 2500, ready: (d) => d.show(d.page.locator("[aria-labelledby=inbox-h]"), 1, 130), play: async (d) => {
    await d.at(0.5); await d.click(d.page.locator("[aria-labelledby=inbox-h] textarea"));
    await d.page.keyboard.type("Merci. La porte sera élargie en janvier.", { delay: 24 });
    await d.at(2.6); await d.click(d.page.getByRole("button", { name: "Répondre et clôturer" }));
  } },
  donnees: { path: "#/sources", settle: 2000, ready: (d) => d.show(d.page.getByRole("button", { name: "Ensemble" }), 1, 130), play: async (d) => {
    await d.at(2.2); await d.click(d.page.getByRole("button", { name: "Source", exact: true }));
    await d.at(5.4); await d.click(d.page.getByRole("button", { name: "Région", exact: true }));
  } },
};

function director(page) {
  let start = 0;
  const box = async (target) => {
    const b = await target.boundingBox();
    if (!b) throw new Error("target not on the page");
    return b;
  };
  const d = {
    page,
    begin: () => { start = Date.now(); },
    at: (seconds) => wait(Math.max(0, start + seconds * 1000 - Date.now())),
    move: async (target) => {
      const b = await box(target);
      const x = b.x + Math.min(b.width / 2, 260), y = b.y + b.height / 2;
      await page.mouse.move(x, y);
      await wait(620); // the drawn cursor glides there
      return [x, y];
    },
    click: async (target) => {
      const [x, y] = await d.move(target);
      await page.mouse.click(x, y);
    },
    scroll: (by, ms) => page.evaluate(([by, ms]) => new Promise((done) => {
      const from = scrollY, t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, Math.max(0, (now - t0) / ms));
        scrollTo({ top: from + by * (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2), behavior: "instant" });
        if (p < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    }), [by * ZOOM, ms]),
    /** Scrolls until the target is `top` pixels below the top of the page. */
    show: async (target, ms, top) => d.scroll((await box(target)).y / ZOOM - top, ms),
    wheel: (by) => page.mouse.wheel(0, by),
    lang: async (code) => {
      await d.move(page.locator(".language-picker select"));
      await page.locator(".language-picker select").selectOption(code);
    },
    /** Opens the marker closest to the middle of the map. */
    marker: async () => {
      const map = await box(page.locator(".leaflet-container"));
      const cx = map.x + map.width / 2, cy = map.y + map.height / 2;
      const spots = await page.locator(".leaflet-interactive").evaluateAll((els) => els.map((el) => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }));
      const [x, y] = spots.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy))[0];
      await page.mouse.move(x, y);
      await wait(620);
      await page.mouse.click(x, y);
    },
  };
  return d;
}

async function film(browser, id) {
  const scene = SCENES[id];
  const context = await browser.newContext({ viewport: SIZE, locale: "fr-FR" });
  await context.route("**/api/**", (route) => route.abort());
  if (scene.account) await signIn(context, scene.account, [...scene.complaints]);
  // No microphone here: the page receives the words from demoSay(), as the browser's voice service would send them.
  await context.addInitScript(() => {
    let current;
    delete window.SpeechRecognition;
    window.webkitSpeechRecognition = class {
      start() { current = this; }
      stop() { setTimeout(() => this.onend(), 150); }
      abort() {}
    };
    window.demoSay = (text, ms) => {
      const words = text.split(" ");
      words.forEach((_, i) => setTimeout(() => current.onresult({ results: [[{ transcript: words.slice(0, i + 1).join(" ") }]] }), ((i + 1) * ms) / words.length));
    };
  });
  await context.addInitScript((zoom) => {
    sessionStorage.setItem("qadirin_demo", "1");
    window.print = () => {};
    addEventListener("DOMContentLoaded", () => {
      document.documentElement.style.zoom = zoom;
      const style = document.createElement("style");
      style.textContent = `*{--wide:1392px!important} /* the page is enlarged, so screen units are too big */
        ::-webkit-scrollbar{display:none}
        #demo-cursor{position:fixed;z-index:99999;left:0;top:0;width:26px;height:26px;pointer-events:none;transition:transform .55s cubic-bezier(.45,0,.15,1);transform:translate(1180px,640px)}
        #demo-cursor i{position:absolute;left:-15px;top:-15px;width:36px;height:36px;border-radius:50%;background:#ffcf55;opacity:0}
        #demo-cursor.down i{animation:demo-tap .5s ease-out}
        @keyframes demo-tap{0%{opacity:.75;transform:scale(.3)}100%{opacity:0;transform:scale(1.5)}}`;
      const cursor = document.createElement("div");
      cursor.id = "demo-cursor";
      cursor.innerHTML = '<i></i><svg viewBox="0 0 26 26" style="position:relative"><path d="M3 2v19l5-4.6 3.4 7.4 3.6-1.6-3.4-7.3 6.9-.5z" fill="#0f2f2a" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>';
      document.body.append(style, cursor);
      addEventListener("mousemove", (e) => { cursor.style.transform = `translate(${e.clientX / zoom - 3}px,${e.clientY / zoom - 2}px)`; }, true);
      addEventListener("mousedown", () => { cursor.classList.remove("down"); void cursor.offsetWidth; cursor.classList.add("down"); }, true);
    });
  }, ZOOM);
  const page = await context.newPage();
  await page.goto(SITE + scene.path);
  await page.waitForLoadState("networkidle").catch(() => {});
  await wait(scene.settle ?? 1200);
  const d = director(page);
  await scene.ready?.(d);
  await wait(300);

  const frames = [];
  const dir = mkdtempSync(join(tmpdir(), `demo-${id}-`));
  const cdp = await context.newCDPSession(page);
  cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    const file = join(dir, `${frames.length}.jpg`);
    writeFileSync(file, Buffer.from(data, "base64"));
    frames.push({ file, time: metadata.timestamp });
    cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  const length = voice[id].seconds + 1.6;
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90 });
  const t0 = Date.now() / 1000;
  d.begin();
  await scene.play(d);
  const late = Date.now() / 1000 - t0 - length;
  await d.at(length);
  await cdp.send("Page.stopScreencast");
  await scene.after?.(d);
  await context.close();

  // A still page sends no frame: each one is shown until the next.
  const list = frames.map((f, i) => {
    const from = i ? Math.max(f.time, t0) : t0;
    const to = frames[i + 1] ? Math.max(frames[i + 1].time, t0) : t0 + length;
    return `file '${f.file}'\nduration ${Math.max(0.001, to - from).toFixed(4)}`;
  });
  writeFileSync(join(dir, "list.txt"), [...list, `file '${frames.at(-1).file}'`].join("\n"));
  await new Promise((done, fail) => spawn("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(dir, "list.txt"), "-vf", "fps=30,format=yuv420p,scale=trunc(iw/2)*2:trunc(ih/2)*2", "-t", length.toFixed(2), "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-g", "15", "-movflags", "+faststart", `public/demo/clips/${id}.mp4`], { stdio: "inherit" })
    .on("close", (code) => (code ? fail(new Error(`ffmpeg ${id}`)) : done())));
  rmSync(dir, { recursive: true });
  console.log(id, `${length.toFixed(1)} s, ${frames.length} frames${late > 0 ? `, ACTIONS ${late.toFixed(1)} s TOO LONG` : ""}`);
}

mkdirSync("public/demo/clips", { recursive: true });
const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal"] });
const queue = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(SCENES);
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let id = queue.shift(); id; id = queue.shift()) await film(browser, id).catch((e) => { console.log("FAILED", id, e.message.slice(0, 400)); process.exitCode = 1; });
}));
await browser.close();
