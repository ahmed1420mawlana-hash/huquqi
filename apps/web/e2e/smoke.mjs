// End-to-end smoke test. Needs a running server with DEV_SHOW_OTP=1 and the seed data.
//   BASE_URL=http://localhost:3000 node e2e/smoke.mjs
import { createRequire } from "node:module";
// Playwright is not a dependency of the app; use a global install (NODE_PATH=$(npm root -g)).
const { chromium } = createRequire(import.meta.url)("playwright");
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const SHOTS = process.env.SHOTS_DIR;
const seen = (page, sel) => page.locator(sel).first().waitFor({ timeout: 10000 }).then(() => true, () => false);
const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
/** Opens an option: every option has its own full page now, not a dropdown. */
async function openOption(page, type) {
  await page.click(`.starter-head[data-type="${type}"]`);
  await page.waitForURL(`**/service/${type}`);
  await page.locator(`#case-${type}`).waitFor();
}
const ok = (c, m) => { if (!c) throw new Error("FAIL: " + m); console.log("✓", m); };

// On a password-protected demo deployment, pass DEMO_PASSWORD to get past the gate.
// A normal phone browser user agent: the visit counter ignores headless browsers and bots.
const UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36";
async function newPage(opts = {}, cookies = []) {
  const ctx = await browser.newContext({ userAgent: UA, ...opts });
  if (process.env.DEMO_PASSWORD) {
    const p = await ctx.newPage();
    await p.goto(BASE + "/demo");
    await p.fill("#password", process.env.DEMO_PASSWORD);
    await p.click("form:has(#password) button");
    await p.waitForURL(BASE + "/");
    await p.close();
  }
  if (cookies.length) await ctx.addCookies(cookies);
  return ctx;
}

async function login(page, email, name) {
  await page.goto(BASE + "/login");
  await page.fill("#email", email);
  await page.click('button[value="send"]');
  await seen(page, ".devcode");
  const dev = await page.locator(".devcode").textContent();
  const code = dev.match(/\d{6}/)[0];
  await page.fill("#code", code);
  if (name) await page.fill("#name", name);
  await page.click('button[value="verify"]');
  await page.waitForLoadState("networkidle");
}

try {
  // Start your case: a visitor explains by voice, attaches any kind of file, gives contact details,
  // confirms the email code on the same page, and the case opens with everything in it.
  {
    const st = await (await newPage({ viewport: { width: 400, height: 860 }, permissions: ["microphone"] })).newPage();
    await st.goto(BASE + "/");
    ok(await st.locator(".hero a.btn").getAttribute("href") === "/start", "home 'start your case' button opens the start form");
    await st.click(".hero a.btn");
    await st.waitForURL("**/start");
    const boxes = await st.locator(".start-form > .f").evaluateAll((els) => els.map((e) => e.querySelector("textarea") ? "explain" : e.querySelector("input[type=file]") ? "file" : e.querySelector("input[name=contactEmail]") ? "contact" : "?"));
    ok(boxes.join(",") === "explain,file,contact", "start form: explain, then files, then contact details");
    ok(await st.locator('.start-form input[type=file]').getAttribute("accept") === null, "files of any format are accepted");
    ok(await st.locator(".seg button").count() === 2, "explain by writing or by voice");
    await st.click('.seg button[data-mode="voice"]');
    await st.click(".btn.rec");
    await seen(st, ".rec-live");
    await st.waitForTimeout(1500);
    await st.click(".btn.rec.on");
    await seen(st, ".voice audio");
    ok(true, "voice recorded and can be played back before sending");
    const odd = path.join(tmpdir(), "hq-notes.xyz");
    writeFileSync(odd, "<script>alert(1)</script> any kind of file");
    const sheet = path.join(tmpdir(), "hq-salary.xlsx");
    writeFileSync(sheet, "PK fake xlsx");
    await st.setInputFiles("#files", [odd, sheet]);
    await st.fill('input[name="contactName"]', "Rahim Uddin");
    ok(await st.locator('input[name="nationality"]').inputValue() === "বাংলাদেশি", "nationality starts as Bangladeshi");
    await st.fill('input[name="contactPhone"]', "+8801711223344");
    await st.click(".start-form button[type=submit]");
    ok(await seen(st, ".start-form .err"), "email is required");
    const em = `start${Date.now()}@huquqi.test`;
    await st.fill('input[name="contactEmail"]', em);
    await st.click(".start-form button[type=submit]");
    await seen(st, ".devcode");
    ok(await st.locator(".voice audio").count() === 1, "the recording is still there while the visitor confirms the code");
    await st.fill("#code", (await st.locator(".devcode").textContent()).match(/\d{6}/)[0]);
    await st.click(".start-form button[type=submit]");
    await st.waitForURL(/\/cases\/[^/]+\?created=1/, { timeout: 60000 });
    ok(await seen(st, ".case-contact"), "case created from the start form");
    const contact = await st.locator(".case-contact").textContent();
    ok(["Rahim Uddin", "বাংলাদেশি", "+8801711223344", em].every((x) => contact.includes(x)), "name, nationality, mobile and email shown on the case");
    ok(await st.locator(".doc-audio").count() === 1, "voice message attached and playable on the case");
    const names = await st.locator(".list .item span:first-child").allTextContents();
    ok(names.some((n) => n.endsWith(".xyz")) && names.some((n) => n.endsWith(".xlsx")), "files of unusual formats uploaded");
    const oddHref = await st.locator(".list .item", { hasText: ".xyz" }).getAttribute("href");
    const oddRes = await st.request.get(BASE + oddHref);
    ok(oddRes.headers()["content-type"] === "application/octet-stream" && oddRes.headers()["content-disposition"].startsWith("attachment"), "unknown formats are only downloaded, never opened in the browser");
    await st.close();
  }

  // Worker in Bengali: wrong code is rejected, then logs in and opens a case.
  const w = await (await newPage({ viewport: { width: 400, height: 860 } })).newPage();
  await w.goto(BASE + "/");
  ok((await w.locator("html").getAttribute("lang")) === "bn", "default language is Bengali");
  ok(await w.locator(".marks li").count() === 0, "home no longer shows the three icon boxes");
  ok(await w.locator("section.gallery").count() === 1, "photos and videos section on the home page");
  {
    const num = async (p) => Number((await p.locator(".visit-count b").textContent()).replace(/[০-৯]/g, (c) => "০১২৩৪৫৬৭৮৯".indexOf(c)).replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/\D/g, ""));
    const before = await num(w);
    const n = await (await newPage()).newPage();
    await n.goto(BASE + "/"); await n.waitForTimeout(800);
    await n.reload();
    ok(await num(n) >= before + 1, "home page shows the number of visits, and a new visitor adds one");
    await n.close();
  }
  ok(await w.locator(".hero details.more, .hero .res").count() === 0, "no labour details on the home page itself");
  ok(await w.locator(".starter-head").count() === 11, "eleven options, salary and end of service merged, property ownership and contracts added");
  ok(await w.locator('.starter-group').nth(2).locator('.starter-head').first().getAttribute("data-type") === "contracts", "contracts option leads the paperwork and services group");
  ok(await w.locator('a.starter-head[data-type="labour"]').getAttribute("href") === "/service/labour" && await w.locator("#case-labour").count() === 0, "options open their own full page, not a dropdown");
  await openOption(w, "contracts");
  ok(await w.locator("h1.service-title").textContent().then((x) => x.includes("চুক্তি")), "the option page has its own title");
  const cf = w.locator("#case-contracts");
  ok(await cf.locator("select#kind option").count() === 6 && await cf.locator("textarea").count() === 1, "contracts: details box with the contract type (commercial, construction, employment...)");
  const order = await cf.locator(":scope > .f").evaluateAll((els) => els.map((e) => e.querySelector("textarea") ? "details" : e.querySelector("input[type=file]") ? "file" : e.querySelector("input[type=checkbox]") ? "need" : "?"));
  ok(order.join(",") === "details,file,need", "contracts boxes in order: details, then file upload, then what is needed");
  ok(await cf.locator('input[name="need"]').count() === 3, "contracts: drafting, review or notarisation");
  await w.goto(BASE + "/");
  ok(await w.locator('a.starter-head[data-type="realestate"]').getAttribute("href") === "/realestate", "property option opens its own full page, not a dropdown");
  await w.click('.starter-head[data-type="realestate"]');
  await w.waitForURL("**/realestate");
  ok(await w.locator(".re-svg path").count() === 13, "property page shows the Saudi map with its 13 regions");
  ok(await w.locator(".re-svg path.lvl3").count() === 3 && await w.locator(".re-legend span").count() === 4, "regions are shaded by how much people want to live there, with a legend");
  ok(await w.locator(".re-city").count() === 9 && await w.locator(".re-chips button").count() === 9, "nine cities on the map and as buttons");
  ok((await w.locator(".re-card h3").textContent()) === "রিয়াদ" && (await w.locator(".re-price dd").first().textContent()).includes("৩,২৮১"), "Riyadh is picked first with its median price in Bengali digits");
  await w.click('[data-city="makkah"] circle.hit');
  ok((await w.locator(".re-card h3").textContent()) === "মক্কা" && (await w.locator(".re-price dd").nth(1).textContent()).includes("৮০০ – ২০,০০০"), "tapping Makkah shows its lowest and highest price per metre");
  ok((await w.locator(".re-card img").getAttribute("src")).includes("images.unsplash.com/photo-1707386929234"), "each city has its own photo");
  ok(await w.locator("#case-realestate .res.realestate .rules > div").count() === 6, "property page shows ownership rules before the boxes");
  ok(await w.locator("#case-realestate textarea, #case-realestate input[type=file]").count() === 3, "property page has the three boxes");
  ok(!(await w.locator("#case-realestate .box3 .hint, #case-realestate .hint").allTextContents()).join(" ").match(/বেতন|ব্যাংক স্টেটমেন্ট/), "property boxes have their own hints, not salary or bank ones");
  ok(await w.locator(".re-zones .core").count() === 11 && await w.locator(".re-legend i.zone").count() === 1, "red marks show the zones where non-Saudis may own");
  ok((await w.locator(".re-zone-list").first().textContent()).includes("নিওম") && (await w.locator(".re-home").textContent()).includes("মক্কা"), "zone list and the one-home rule for ordinary residents");
  ok(await w.locator("#case-realestate details.holy").count() === 0, "Makkah and Madinah is no longer a dropdown");
  await w.click("#case-realestate a.re-holy-cta");
  await w.waitForURL("**/realestate/makkah-madinah");
  ok(await w.locator(".holy-who li").count() === 4 && await w.locator(".holy-who li.no").count() === 1, "who may own in Makkah and Madinah, ordinary and premium residents included");
  ok(await w.locator('.holy-city[data-city="makkah"] .holy-zones li').count() === 10 && await w.locator('.holy-city[data-city="madinah"] .holy-zones li').count() === 9, "zones listed for each city");
  await w.waitForSelector(".holy-map.leaflet-container");
  ok(await w.locator(".holy-map path.leaflet-interactive").count() >= 2, "each city map draws the red zone circle");
  ok((await w.locator('.holy-city[data-city="makkah"] .holy-price').textContent()).includes("৩,৬৫০"), "Makkah apartment price per metre");
  ok(await w.locator(".holy-contacts li").count() === 9 && !(await w.locator(".holy-contacts").textContent()).match(/\+?9665\d{8}|05\d{8}/), "contacts are names only, with no phone numbers");
  ok(await w.locator(".holy-virtues figure").count() === 6 && (await w.locator(".holy-virtues blockquote").first().textContent()).includes("الْبَلَدَ آمِنًا"), "Makkah and Madinah virtues show the verse and hadiths");
  ok((await w.locator(".holy-virtues audio").first().getAttribute("src")).endsWith("Abdurrahmaan_As-Sudais_192kbps/014035.mp3"), "verse plays in Al-Sudais's voice");
  ok(await w.locator(".holy-photos img").count() === 11 && (await w.locator(".holy-photos img").first().getAttribute("src")).startsWith("https://upload.wikimedia.org/"), "historic photos fill the end of the page");
  await w.goto(BASE + "/");
  for (const k of ["accident", "property"]) ok(await w.locator(`.starter-head[data-type="${k}"]`).count() === 0, `no ${k} option`);
  ok(await w.locator('.starter-head[data-type="translation"]').textContent().then((x) => x.includes("সত্যায়ন")), "translation option includes attestation");
  for (const k of ["poa", "invest"]) ok(await w.locator(`.starter-head[data-type="${k}"]`).count() === 1, `${k} option`);
  ok(await w.locator('.starter-head[data-type="commercial"]').count() === 1 && await w.locator('.starter-head[data-type="general"]').count() === 1, "commercial and general options");
  await openOption(w, "labour");
  ok(await w.locator("#case-labour details.more").count() === 1, "labour details are inside the labour option");
  ok(!(await w.locator("#case-labour details.more .res").first().isVisible()), "and folded away");
  ok(await w.locator(".option-nav a.prev").getAttribute("href") === "/service/commercial" && await w.locator(".option-nav a.next").getAttribute("href") === "/service/invest", "labour page has previous and next with arrows");
  await w.click(".option-nav a.next");
  await w.waitForURL("**/service/invest");
  ok(await w.locator("#case-invest").count() === 1, "next opens the following option's page");
  await w.goto(BASE + "/realestate");
  ok(await w.locator(".option-nav a").count() === 2, "property page also has previous and next");
  await w.goto(BASE + "/");
  await openOption(w, "hajj");
  ok(await seen(w, "#case-hajj .res >> text=নুসুক"), "Hajj and Umrah option explains itself");
  await w.goto(BASE + "/");
  ok(await w.locator(".starter-group").count() === 3, "home options are in three groups");
  // The platform name opens the site menu; the contact and feedback forms reach the admin.
  await w.click("button.brand");
  ok(await w.locator("#site-menu a").count() === 10, "brand menu lists contact, feedback, partners, about and more");
  ok(await w.locator("#site-menu ul").count() === 3, "site menu is in three groups");
  await w.click('#site-menu a[href="/feedback"]');
  await w.waitForURL("**/feedback");
  ok(await w.locator("#site-menu").waitFor({ state: "detached", timeout: 5000 }).then(() => true, () => false), "menu closes after choosing");
  const complaint = `Slow reply test ${Date.now()}`;
  await w.click('label.chip:has(input[value="complaint"])');
  await w.fill("#c-name", "Rahim");
  await w.fill("#c-email", `rahim${Date.now()}@example.com`);
  await w.fill("#c-body", complaint);
  await w.click("form:has(#c-body) button.btn");
  ok(await seen(w, ".okmsg"), "complaint sent");
  for (const p of ["/contact", "/partners", "/about", "/how", "/faq", "/join", "/join/provider", "/privacy", "/terms", "/realestate", "/realestate/makkah-madinah"]) {
    ok((await w.goto(BASE + p)).status() === 200 && (await w.locator("h1").count()) === 1, `${p} page loads`);
  }

  await w.goto(BASE + "/login");
  await w.fill("#email", "not-an-email");
  await w.click('button[value="send"]');
  ok(await seen(w, ".err"), "invalid email rejected");
  await w.fill("#email", "Rahim.Test@Example.com");
  await w.click('button[value="send"]');
  await seen(w, "#code");
  await w.fill("#code", "000000");
  await w.click('button[value="verify"]');
  ok(await seen(w, ".err"), "wrong code rejected");
  const code = (await w.locator(".devcode").textContent()).match(/\d{6}/)[0];
  await w.fill("#code", code);
  await w.fill("#name", "Rahim Test");
  await w.click('button[value="verify"]');
  await w.waitForURL("**/cases");
  ok(true, "worker logged in");
  if (SHOTS) await w.screenshot({ path: path.join(SHOTS, "worker-cases.png") });

  // Visitor on the home page: picking an option opens the three empty boxes under it.
  const v = await (await newPage()).newPage();
  await v.goto(BASE + "/");
  await openOption(v, "bank");
  ok(await v.locator("#case-bank textarea, #case-bank input[type=file]").count() === 3, "option opens three boxes: facts, requests, documents");
  ok(await v.locator("#case-bank #description").inputValue() === "", "boxes start empty");
  ok(await v.locator(".agree a[href=\"/terms\"]").count() === 1, "the form links to the terms of use");
  await v.goto(BASE + "/terms");
  ok(await v.locator(".terms h2").count() === 12, "terms of use page has its twelve sections");
  await v.close();

  await w.goto(BASE + "/cases/new");
  await openOption(w, "labour");
  const exit = new Date(); exit.setMonth(exit.getMonth() - 2);
  await w.fill("#exitDate", exit.toISOString().slice(0, 10));
  ok(await w.locator("#case-labour textarea, #case-labour input[type=file]").count() === 3, "three boxes: facts, requests, documents");
  await w.fill("#description", "আমার খিদমার টাকা পাইনি। test");
  await w.fill("#requests", "খিদমার টাকা আদায় করুন।");
  const f = path.join(tmpdir(), "hq-test.pdf");
  writeFileSync(f, "%PDF-1.4\n%test\n");
  const big = path.join(tmpdir(), "hq-big.pdf");
  writeFileSync(big, Buffer.concat([Buffer.from("%PDF-1.4\n"), Buffer.alloc(15 * 1024 * 1024, 32)]));
  await w.setInputFiles("#files", [f, big]);
  await w.click("#case-labour button.btn");
  await w.waitForURL(/\/cases\/[^/]+\?created=1/, { timeout: 60000 });
  const caseUrl = w.url().split("?")[0];
  const ref = (await w.locator("p.num").first().textContent()).match(/\b20\d{4}0\d+\b/)[0];
  ok(await w.locator(".okmsg").isVisible(), "case created");
  ok((await w.locator(".okmsg").first().textContent()).includes("১০"), "after submitting, client is told: reply within 3 days, at most 10");
  const wa = await w.locator("#whatsapp a.btn.wa").getAttribute("href");
  ok(/^https:\/\/wa\.me\/8801700000000\?text=/.test(wa) && decodeURIComponent(wa).includes(ref), "whatsapp link with case ref");
  ok(await seen(w, "text=খিদমার টাকা আদায় করুন।"), "requests shown on case");
  {
    const c = await (await newPage({ viewport: { width: 400, height: 860 }, storageState: await w.context().storageState() })).newPage();
    await c.goto(BASE + "/cases/new");
    await openOption(c, "contracts");
    await c.selectOption("#kind", "contracting");
    await c.fill("#case-contracts #description", "বাড়ি বানানোর ঠিকাদারি চুক্তি, ৩ মাসে কাজ শেষ। test");
    await c.click("#case-contracts button.btn");
    ok(await seen(c, "#case-contracts .err"), "contracts: must pick at least one of drafting, review or notarisation");
    await c.check('#case-contracts input[name="need"][value="draft"]');
    await c.check('#case-contracts input[name="need"][value="attest"]');
    await c.click("#case-contracts button.btn");
    await c.waitForURL(/\/cases\/[^/]+\?created=1/, { timeout: 60000 });
    ok(await seen(c, "text=চুক্তি লেখা ও যাচাই"), "contract request created");
    const body = await c.locator("main").textContent();
    ok(body.includes("ঠিকাদারি (নির্মাণ)") && body.includes("নতুন চুক্তি লেখা") && body.includes("সত্যায়ন (নোটারি)"), "the lawyer sees the contract type and what is needed");
    await c.close();
  }
  ok(await w.locator('a.item[href^="/api/documents/"]').count() === 2, "documents uploaded with the case, incl. a 15 MB file");
  ok(!(await w.locator(".track").count()), "no stage tracking");
  ok(await w.locator("details.more .res.alert").count() === 1, "deadline on the case is inside the labour details");

  await w.setInputFiles("#doc-file", f);
  await w.click('form:has(#doc-file) button');
  await w.waitForFunction(() => document.querySelectorAll('a.item[href^="/api/documents/"]').length === 3);
  ok(true, "another document uploaded from the case page");
  const docHref = await w.locator('a.item[href^="/api/documents/"]').first().getAttribute("href");
  ok((await w.request.get(BASE + docHref)).status() === 200, "owner can download document");
  if (SHOTS) await w.screenshot({ path: path.join(SHOTS, "worker-case.png"), fullPage: true });

  // Anonymous and another worker cannot read the document or case.
  const anon = await newPage();
  ok((await anon.request.get(BASE + docHref)).status() === 401, "anonymous cannot download");
  const other = await (await newPage()).newPage();
  await login(other, "other@huquqi.test", "Other");
  ok((await other.request.get(BASE + docHref)).status() === 404, "other worker cannot download");
  const r = await other.goto(caseUrl);
  ok(r.status() === 404, "other worker cannot open case");

  // A visitor fills an option, logs in, and comes back with the text still there.
  const vis = await (await newPage()).newPage();
  await vis.goto(BASE + "/");
  await openOption(vis, "hajj");
  await vis.fill("#description", "Umrah visa refused. test draft");
  await vis.fill("#requests", "Check for an entry ban.");
  await vis.click("#case-hajj button.btn");
  await vis.waitForURL("**/login?next=/service/hajj");
  await vis.fill("#email", "visitor@huquqi.test");
  await vis.click('button[value="send"]');
  await seen(vis, ".devcode");
  await vis.fill("#code", (await vis.locator(".devcode").textContent()).match(/\d{6}/)[0]);
  await vis.click('button[value="verify"]');
  await vis.waitForURL("**/service/hajj");
  ok(await seen(vis, "#case-hajj #description"), "after login the same option is open");
  ok(await vis.locator("#case-hajj #description").inputValue() === "Umrah visa refused. test draft", "what the visitor typed is kept");

  // Verified lawyer in Arabic takes the case, posts an update and closes it.
  const lctx = await newPage({ viewport: { width: 1200, height: 900 } }, [{ name: "hq_locale", value: "ar", url: BASE }]);
  const l = await lctx.newPage();
  await login(l, "lawyer@huquqi.test");
  await l.waitForURL("**/lawyer");
  ok((await l.locator("html").getAttribute("dir")) === "rtl", "Arabic is right-to-left");
  await l.goto(BASE + "/inbox");
  ok(await seen(l, `tr.awaiting:has-text("${ref}") .pill.new`), "new case shows in the inbox as awaiting a reply");
  await l.goto(caseUrl);
  await l.click("text=استلم القضية");
  await l.waitForURL(caseUrl);
  await l.fill("#msg-body", "استلمت المستندات، سأجهز الوكالة.");
  await l.click('form:has(#msg-body) button');
  await l.waitForSelector("text=استلمت المستندات");
  ok(await l.locator(".pill:not(.closed)").count() === 1, "case is open and no longer awaiting a reply");
  const note = `Internal note ${Date.now()}`;
  await l.fill("#note-body", note);
  await l.click('form:has(#note-body) button');
  ok(await seen(l, `.note >> text=${note}`), "lawyer added an internal note");
  await l.fill("#msg-body", "تم صرف المكافأة.");
  await l.check("#msg-close");
  await l.click('form:has(#msg-body) button');
  ok(await seen(l, ".pill.closed"), "lawyer closed the case");
  if (SHOTS) await l.screenshot({ path: path.join(SHOTS, "lawyer-case.png"), fullPage: true });

  // Worker sees the update.
  await w.goto(caseUrl);
  ok(await seen(w, "text=استلمت المستندات"), "worker sees lawyer update");
  ok(!(await w.locator(`text=${note}`).count()) && !(await w.locator("#note-body").count()), "client cannot see internal notes");
  await w.fill("#msg-body", "ধন্যবাদ, আরও কাগজ পাঠাচ্ছি। test shit কুত্তা");
  await w.click('form:has(#msg-body) button');
  await w.waitForSelector("text=আরও কাগজ পাঠাচ্ছি");
  const msgText = await w.locator(".update", { hasText: "আরও কাগজ পাঠাচ্ছি" }).textContent();
  ok(msgText.includes("test *** ***") && !msgText.includes("shit") && !msgText.includes("কুত্তা"), "obscene words are masked automatically");

  // Worker rates the lawyer; the review waits for admin approval.
  await w.click(".star-input label:nth-child(5)");
  const reviewText = `খুব ভালো উকিল ${Date.now()}`;
  await w.fill("#review-comment", reviewText);
  await w.click('form:has(#review-comment) button');
  ok(await seen(w, ".okmsg >> nth=-1"), "review submitted");
  await w.goto(BASE + "/");
  ok(!(await w.locator(`text=${reviewText}`).count()), "review hidden until approved");

  // Admin page loads for admin and is forbidden for worker.
  const a = await (await newPage()).newPage();
  // Admins log in with their mobile number; other numbers are refused.
  await a.goto(BASE + "/login");
  await a.click('button[value="use-phone"]');
  await a.fill("#phone", "01811-222333");
  await a.click('button[value="send"]');
  ok(await seen(a, ".err"), "non-admin phone refused");
  await a.fill("#phone", "01700-000000");
  await a.click('button[value="send"]');
  await seen(a, ".devcode");
  await a.fill("#code", (await a.locator(".devcode").textContent()).match(/\d{6}/)[0]);
  await a.click('button[value="verify"]');
  await a.waitForURL("**/admin");
  ok(true, "admin logged in by phone");
  ok(await seen(a, `td >> text=${complaint}`), "admin sees the complaint");

  // Admin adds a photo and a video; they show at the bottom of the home page.
  const png = path.join(tmpdir(), "hq-photo.png");
  writeFileSync(png, Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64"));
  const vid = path.join(tmpdir(), "hq-clip.webm");
  writeFileSync(vid, Buffer.alloc(4096, 1));
  const cap = `Gallery test ${Date.now()}`;
  await a.goto(BASE + "/");
  ok(await seen(a, "section.gallery #media-file"), "admin can upload right on the home page");
  await a.setInputFiles("#media-file", [png, vid]);
  await a.fill("#media-caption", cap);
  await a.click("form:has(#media-file) button");
  await a.waitForFunction((c) => [...document.querySelectorAll(".gallery-grid p")].filter((p) => p.textContent === c).length === 2, cap);
  ok(true, "admin uploaded a photo and a video");
  const anonHome = await (await newPage()).newPage();
  await anonHome.goto(BASE + "/");
  ok(await seen(anonHome, `.gallery >> text=${cap}`), "photos and videos show on the home page");
  ok(await anonHome.locator(".gallery video").count() >= 1, "video player on the home page");
  const vsrc = await anonHome.locator(".gallery video").first().getAttribute("src");
  const part = await anonHome.request.get(BASE + vsrc, { headers: { Range: "bytes=0-99" } });
  ok(part.status() === 206 && (await part.body()).length === 100, "video supports seeking (range requests)");
  ok(await anonHome.locator('.gallery iframe.fb-video[src*="1626817182396026"]').count() === 1, "the Rayyal Basham video plays from Facebook on the home page");
  await a.fill("#fb-link", "https://example.com/video/1");
  await a.click("#fb-video button");
  ok(await seen(a, "#fb-video .err"), "a non-Facebook link is refused");
  await a.fill("#fb-link", "https://www.facebook.com/reel/1234567890/");
  await a.fill("#fb-caption", `FB ${cap}`);
  await a.click("#fb-video button");
  ok(await seen(a, "#fb-video .okmsg"), "admin adds a Facebook video by its link");
  await anonHome.reload();
  ok(await anonHome.locator('.gallery iframe.fb-video[src*="1234567890"]').count() === 1, "the added Facebook video shows on the home page");
  // Test data cleanup: the admin sees what was entered while trying the site and picks what goes.
  await a.goto(BASE + "/admin/cleanup");
  const fbRow = a.locator(`.clean-row:has-text("FB ${cap}") input`);
  ok(await fbRow.count() === 1 && await a.locator('input[name="cases"]').count() > 0, "cleanup lists test cases and the test gallery items");
  ok(await a.locator('.clean-row:has-text("admin@huquqi.test")').count() === 0, "admins are never listed for deletion");
  for (const box of await a.locator('.clean-group input[type=checkbox]').all()) await box.uncheck();
  await fbRow.check();
  await a.click(".btn.danger");
  ok(await a.locator(".clean-row.confirm input:invalid").count() === 1 && await a.locator(".okmsg").count() === 0, "nothing is deleted without ticking the confirmation");
  await a.check('input[name="confirm"]');
  await a.click(".btn.danger");
  await a.locator(".okmsg").waitFor();
  ok(await a.locator(`.clean-row:has-text("FB ${cap}")`).count() === 0 && await a.locator('input[name="cases"]').count() > 0, "only the ticked item was deleted");
  await anonHome.reload();
  ok(await anonHome.locator('.gallery iframe.fb-video[src*="1234567890"]').count() === 0, "the deleted video is gone from the home page");
  await a.goto(BASE + "/admin");
  ok(await a.locator("table").first().isVisible(), "admin dashboard loads");
  const digits = (x) => x.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^0-9]/g, "");
  const totalVisitors = Number(digits(await a.locator(".visits .stat b").last().textContent()));
  ok(await a.locator(".visits .bar").count() === 14 && totalVisitors > 0, "visitor counts show on the admin page");
  await a.goto(BASE + `/inbox?awaiting=1&q=${ref}`);
  ok(await a.locator("tbody tr").count() === 1 && await seen(a, `tr.awaiting:has-text("${ref}")`), "client reply puts the case back as awaiting; search by number works");
  await a.goto(BASE + `/inbox?q=${ref}&replied=no`);
  ok(await a.locator("tbody tr").count() === 1 && !(await a.locator("tbody .tick").getAttribute("class")).includes("on"), "case starts as not replied");
  await a.goto(BASE + `/inbox?q=${ref}`);
  await a.locator("tbody .tick").click();
  await a.locator("tbody .tick.on").waitFor({ timeout: 30000 });
  await a.goto(BASE + `/inbox?q=${ref}&replied=no`);
  ok(await a.locator("tbody tr .tick").count() === 0, "admin marked the case as replied with the green tick");
  await a.goto(BASE + `/inbox?q=${ref}&replied=yes`);
  ok(await a.locator("tbody .tick.on").count() === 1, "replied filter finds it");
  await a.goto(BASE + "/inbox?type=hajj&q=" + ref);
  ok(await seen(a, "tbody td.muted"), "type filter narrows the list");
  await a.goto(BASE + "/admin");
  await a.waitForLoadState("networkidle");
  await a.click(`tr:has-text("${reviewText}") button >> nth=0`);
  await a.locator(`tr:has-text("${reviewText}") button.ghost`).waitFor({ timeout: 10000 });
  await w.goto(BASE + "/");
  ok(await seen(w, `.reviews >> text=${reviewText}`), "approved review shows on the home page");
  await w.goto(BASE + "/admin");
  ok(w.url().endsWith("/forbidden"), "worker is kept out of admin");

  // Admin: clients and their cases.
  await a.goto(BASE + "/admin/clients?q=" + ref);
  ok(await a.locator(".admin-nav a").count() === 6, "admin tabs: dashboard, inbox, clients, lawyer applications, article of the day, test data");
  await a.click(".clients-table tbody a");
  await a.waitForURL(/\/admin\/clients\/[^/?]+$/);
  ok(await seen(a, `.list >> text=${ref}`), "client page lists their cases");
  await w.goto(BASE + "/admin/clients");
  ok(w.url().endsWith("/forbidden"), "worker is kept out of the clients page");

  // A lawyer applies from the join page; the admin approves.
  const lp = await (await newPage()).newPage();
  await lp.goto(BASE + "/join");
  ok(await lp.locator('a[href="/login?next=/join"]').isVisible(), "join page asks to log in first");
  const lawyerName = `Applicant ${Date.now()}`;
  await login(lp, `applicant${Date.now()}@example.com`, lawyerName);
  await lp.goto(BASE + "/join");
  await lp.fill("#a-phone", "+966551234567");
  await lp.fill("#a-license", "MOJ-12345");
  await lp.fill("#a-firm", "Test Law Firm");
  await lp.fill("#a-years", "7");
  await lp.click("#apply button.btn");
  ok(await seen(lp, ".okmsg"), "lawyer application sent");
  await a.goto(BASE + "/admin/lawyers");
  const card = a.locator(`.app-card:has-text("${lawyerName}")`);
  ok(await card.locator("text=MOJ-12345").isVisible(), "admin sees the lawyer application");
  await card.locator("button.btn:not(.ghost)").click();
  await card.locator("button").first().waitFor({ state: "detached", timeout: 30000 });
  await lp.goto(BASE + "/lawyer");
  ok(!lp.url().endsWith("/forbidden") && (await lp.locator("#licenseNo").inputValue()) === "MOJ-12345", "approved applicant is now a lawyer with their licence");
  ok(await lp.locator(".devcode").count() === 0, "approved lawyer is verified");

  // A service provider applies from /join/provider; approving does not make them a lawyer.
  const pp = await (await newPage()).newPage();
  const provName = `Provider ${Date.now()}`;
  await login(pp, `provider${Date.now()}@example.com`, provName);
  await pp.goto(BASE + "/join/provider");
  await pp.fill("#a-phone", "+966559876543");
  await pp.selectOption("#a-service", "translator");
  await pp.click("#apply button.btn");
  ok(await seen(pp, ".okmsg"), "service provider application sent without a licence number");
  await a.goto(BASE + "/admin/lawyers");
  const pcard = a.locator(`.app-card:has-text("${provName}")`);
  ok(await pcard.locator(".pill", { hasText: /সেবাদাতা|مقدّم خدمة|Service provider/ }).count() > 0, "admin sees it marked as a service provider");
  await pcard.locator("button.btn:not(.ghost)").click();
  await pcard.locator("button").first().waitFor({ state: "detached", timeout: 30000 });
  await pp.goto(BASE + "/lawyer");
  ok(pp.url().endsWith("/forbidden") || !(await pp.locator("#licenseNo").count()), "approved provider does not get the lawyer area");

  // Article of the day: the starter set arrives unpublished; publishing one shows it on the home page.
  await a.goto(BASE + "/admin/articles");
  if (await a.locator("#add-starter").count()) {
    await a.click("#add-starter");
    await a.locator("#add-starter").waitFor({ state: "detached" });
  }
  ok(await a.locator('.art-card:has-text("84")').count() >= 1, "starter Labour Law articles added");
  const anyPublished = await a.locator(".art-card .pill:not(.closed):not(.new)").count();
  if (!anyPublished) {
    await a.locator(".art-card").first().locator("button.pub").click();
    await a.locator(".art-card .pill:not(.closed):not(.new)").first().waitFor();
  }
  const todayCard = a.locator('.art-card:has(.pill.new)');
  await a.reload();
  ok(await todayCard.count() === 1, "admin sees which article shows today");
  const todayTitle = (await todayCard.locator("b").textContent()).trim();
  const home = await (await newPage({ locale: "ar" })).newPage();
  await home.goto(BASE + "/");
  ok(await seen(home, ".daily-article"), "article of the day shows on the home page");
  ok((await home.locator(".daily-article .pill").textContent()).includes(todayTitle.split(" · ")[0]), "home shows the same article the admin sees as today's");
  console.log("\nAll checks passed");
} finally {
  await browser.close();
}
