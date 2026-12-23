# القائد ستور — برومبت الإصلاح الشامل

الملف ده ٣ أجزاء:

1. **PART 1 — البرومبت** (إنجليزي، جاهز للّزق في Google AI Studio).
2. **PART 2 — قرارات محتاجة قرارك** (عربي).
3. **PART 3 — ملخص عربي**: إزاي تستخدمه، وأول ٣ حاجات قبل أي نشر.

> الملف مفيهوش أي باسورد ولا مفتاح ولا إيميل. تقدر تلصقه أو تبعته لأي حد.

---

# PART 1 — THE PROMPT

**Copy everything from the line "You are working on an existing…" down to the end of "Definition of done".**

## Decisions (fill in before pasting, or leave blank to use the defaults)

```
D1  BACKEND:                      # default: none
D2  PAYMENTS:                     # default: cash on delivery only
D3  CUSTOMER PRODUCTS / PARTNERS: # default: hidden until real
D4  CANONICAL DOMAIN:             # default: https://alqaed-store.vercel.app
```

---

You are working on an existing web app: **Al Qaed Store** (القائد ستور), an Arabic RTL e-commerce front end deployed on Vercel at https://alqaed-store.vercel.app.

Current state: a React + Vite single-page app. The built bundle is `assets/index-*.js`. There is **no backend** — every `/api/...` request returns 404. All product data is hard-coded in the client. The site is publicly reachable.

Your job: **fix the problems listed below in the existing project.** Do not rewrite the project from scratch unless a specific item cannot be fixed safely any other way; if you believe a rewrite is required, explain why in one paragraph before you do it, and keep the same design, routes and content.

### Ground rules (non-negotiable)

1. **No secrets in the client.** Never put a password, API key, token, private key, database URL, or service-role key in client code, comments, mock data, fixtures, commit messages, or your reply. Vite inlines every `VITE_*` variable into the browser bundle: treat every `VITE_*` value as public.
2. **If you find a real credential already in the code** (hard-coded passwords, an email address used to grant admin, tokens), remove it and tell me only its **type and file location**. Do not repeat the value anywhere.
3. **Removing the UI is not removing the secret.** Hiding a login button while the credentials stay in the bundle fixes nothing. The string itself must be gone from the source and from `dist/`.
4. **Preserve the design.** Keep the dark theme and its gold / emerald / blue-ruby / red-ruby variants, the Arabic RTL layout, the existing sections, and the tone of the copy. Do not switch UI kit, do not add Tailwind if it is not already there, do not redesign.
5. **Free tiers only.** Do not add a paid service or dependency.
6. **No fake functionality.** No button labelled "Soon" on a live shopping control, no counter or statistic that is not computed from real data, no footer claim about a stack the app does not use.
7. **Deliver whole files**, not fragments, after each phase, plus one line per item on how to test it.
8. **Do not stub.** Never make an endpoint return a fake success, never invent a test account, never silence a security finding by catching the error.

If a decision in the block above is blank, use its default, apply it consistently, and list it under "needs a decision" in your final summary.

---

## PHASE 0 — SECURITY (blocking; do this first, ship it alone)

### S1. Hard-coded credentials in the client bundle
**Problem:** the bundle `assets/index-*.js` contains the admin password and the employee password as plain strings, next to a "quick login" function, plus the admin's personal email address. Anyone can open devtools, read the JS, and log in.

**Required:** delete every credential literal and the quick-login function from the source. No password, no admin email, and no role decision may exist in client code. If there is no server to authenticate against, remove the login path entirely (see S2 and S6) instead of faking authentication.

**Acceptance:**
- `grep -riE "password|passwd|secret|adminpass" src/` returns no credential literal.
- `grep -riE "quick.?login|secret.?login|dev.?login|bypass" src/` returns nothing.
- The built `dist/` contains no email address that grants admin.

### S2. Hidden login trigger (three taps on the logo)
**Problem:** tapping the logo three times on the login screen reveals instant "admin / employee" login buttons.

**Required:** remove the gesture, the hidden buttons, and every other concealed entry point (long-press, key combo, query parameter).

**Acceptance:** tapping the logo 3, 5 or 10 times on any screen only navigates; no pre-filled login control appears in the DOM.

### S3. Numeric gate and "developer panel"
**Problem:** a numeric code screen whose code is derived from the admin's email address, with additional hard-coded values that open a "developer panel".

**Required:** delete the gate, the derivation logic, the panel, and the hard-coded codes. Nothing in the client may compute or compare an access code.

**Acceptance:** the gate component no longer exists; searching the source for the derivation returns nothing.

### S4. Auto-admin email allowlist
**Problem:** three email addresses are silently granted the `admin` role by a client-side comparison.

**Required:** remove the allowlist. A role must come from the server's user record on every request, never from a client-side check. With no backend, the client holds no roles at all.

**Acceptance:** no email literal in the code is compared to decide a role or a permission.

### S5. Session and role in `localStorage`
**Problem:** the session and role are stored in `localStorage` (key `alqaed_user_session`), so anyone can edit them in devtools and become admin.

**Required:** if a backend exists, authentication must be server-issued — an `httpOnly`, `Secure`, `SameSite` cookie, or a signed token verified server-side on every protected request — and every protected endpoint must re-check the role itself. The client may cache display state but must never be the authority. With no backend, delete the session/role logic instead of keeping a decorative one.

**Acceptance:** creating or editing that `localStorage` key grants nothing; every admin action fails without a valid server session.

### S6. Mock partner data carrying `securityPass`
**Problem:** seeded partner-store fixtures include a `securityPass` value for each store, in the client.

**Required:** no credential field in any mock, seed, or fixture data. Remove the field from the type, the data and the UI.

**Acceptance:** `grep -ri "securityPass" src/` returns nothing.

### S7. Rotate what was already exposed
The bundle has been public, so treat every password in it as compromised. Change those passwords wherever they are used — including on any other account that shares them — and keep the new values only in server-side environment variables. Add `.env` to `.gitignore` and commit a `.env.example` with empty values and comments.

**Acceptance:** the repo contains no real secret; `.env.example` documents every variable the app needs.

### Public vs secret (do not over-correct)
A Supabase **anon** key or a payment provider's **public/site** key is designed to be public — keep it only if row-level security (or the provider's domain restriction) is actually configured. A **service_role** key, a secret key, a private API token, or a database connection string must never reach the client.

### Phase 0 verification
```
npm run build
grep -riE "password|secret|token|api[_-]?key|service_role|bearer|@gmail" dist/ 
```
Every remaining hit must be a documented placeholder or a public value you can justify in one line.

---

## PHASE 1 — BACKEND AND DATA

### B1. Every API call returns 404
**Problem:** these routes do not exist and are called by the client: `/api/db/products`, `/api/db/users`, `/api/db/orders`, `/api/auth/login`, `/api/auth/signup`, `/api/auth/send-verification`, `/api/auth/google`, `/api/gemini/refine-idea`, `/api/gemini/motivate`.

**Required:**
- If **D1 = backend**: implement each route with a real handler, input validation, correct status codes, and auth where needed. Document each route (method, body, response, error cases) in a short `API.md`.
- If **D1 = none**: delete every call, its wrapper, its retry loop, and the UI that depends on it. No request to a route that does not exist.

**Acceptance:** every page loads with zero failed network requests and zero console errors.

### B2. Hard-coded product catalogue
**Required:**
- If **D1 = backend**: products come from the database, seeded from one `seed.sql` (or one seed script) with `id, slug, name, description, price, currency, discount, images[], category, stock, status`.
- If **D1 = none**: one single file `src/data/products.ts` holds the catalogue — not scattered literals across components — and the file states in a comment that it is static.

**Acceptance:** adding or removing a product requires editing exactly one place.

### B3. Failing poll every ~3 seconds
**Problem:** two requests fire every ~3 seconds, all 404, and fill the console.

**Required:** remove the interval. If a real endpoint exists, replace polling with a single fetch on load plus exponential backoff (max 3 retries, silent failure, no console spam).

**Acceptance:** leave the homepage idle for 60 seconds — no repeated failing request, no repeated console error.

### B4. Footer claims a stack that does not exist
**Problem:** the footer says "React 19 + Express + TS"; there is no Express and no server.

**Required:** the footer describes only what actually ships.

**Acceptance:** every technology named in the footer exists in `package.json` and is actually used.

### B5. Nothing persists
**Required:**
- If **D1 = backend**: users and orders are persisted server-side; the cart survives a refresh (server cart for signed-in users; `localStorage` is acceptable for a guest cart, **never** for auth).
- If **D1 = none**: there are no accounts and no stored orders, and no UI pretends otherwise.

---

## PHASE 2 — SELLING

### C1. Every purchase control is dead
**Problem:** all nine "أضف للسلة" buttons, the header cart button and the login button are disabled and labelled "Soon". There is no cart, no checkout, no order.

**Required:** pick one honest state per control and implement it.
- **Checkout ready:** enable it — real add-to-cart, visible cart count, quantity edit, remove, and totals computed from real numbers.
- **Checkout not ready:** remove the dead control instead of shipping "Soon" on a live store. Replace the product CTA with the working path (an order message on WhatsApp with the product name and price pre-filled), or a single honest "قريبًا" page — never nine dead buttons.

**Acceptance:** every visible button does what its label says. Zero "Soon" strings on a shopping control.

### C2. Cart and checkout (when implemented)
- **Cart:** line items, quantity, remove, subtotal, empty state in Arabic, persisted per D1.
- **Checkout:** name, phone (Egyptian mobile format validation), governorate, address, notes. Shipping rule applied exactly as configured — confirm the real threshold and cost with me, do not guess it from old copy. Payment per D2.
- **Server-side truth:** totals, stock and prices are re-calculated on the server; the order is created only after the server confirms; a client cannot change a price by editing the request.
- **Result:** a success screen with an order number, and Arabic error messages on failure.

**Acceptance:** a test order with clearly fake data can be placed in test mode and appears in the admin list; tampering with the request body changes nothing.

### C3. Empty "customer products" section and a dead add-product button
**Required:** implement it properly (real auth, a commission field per D3) or hide the whole section until it exists. An empty section plus a disabled "add product" button must not ship.

---

## PHASE 3 — UX BUGS

### U1. The product quick view traps the visitor
**Problem:** the close button sits outside the viewport (y = −24 on desktop, −370 on mobile), Esc does nothing, clicking the backdrop does nothing, there is no close button in the footer, and on mobile the image and the close button are invisible. A visitor can get stuck.

**Required:** a proper dialog — a visible close button inside the viewport at every breakpoint, Esc closes, backdrop click closes, focus trapped inside while open, focus returned to the trigger on close, background scroll locked, `role="dialog"` + `aria-modal="true"` + a labelled title, and the product image visible at 390 px.

**Acceptance:** at 390 / 768 / 1440 the close button is fully visible without scrolling; Esc and the backdrop both close; Tab never leaves the dialog; the page behind does not scroll.

### U2. Broken images
**Problem:** the first product's image (iPhone 15 Pro Max, hosted on Unsplash) returns 404, the hero shows a broken-image icon, and mobile shows a large empty black box.

**Required:** replace external Unsplash URLs with local, optimized images (see P3). Every `<img>` gets `width`/`height`, `loading="lazy"` (except the hero), `decoding="async"`, and an `onError` fallback so a failure never renders a broken icon. Remove the empty image slot in the hero.

**Acceptance:** zero 404 image requests on every page and breakpoint; no broken-image icon; no empty black box.

### U3. The partner form hands out "licensed" status for free
**Problem:** "احجز مكان لمتجرك" marks the store as a licensed partner immediately, with no payment and no verification, and the "متبقي ٧ أماكن" counter is invented.

**Required:** the form creates a **request** with status `pending` and honest Arabic copy ("طلبك وصل، هنراجعه ونتواصل معاك"). No "licensed / مرخّص" badge before a human approves. Any remaining-places number must be computed from real capacity, or removed.

**Acceptance:** submitting the form never produces a licensed partner; no invented number appears anywhere in the UI.

### U4. Routing: only "/" works
**Problem:** every other path (`/admin`, `/cart`, `/checkout`, `/login`, `/product/...`) returns Vercel's 404. There are no direct product links, no store-styled 404 page, and refreshing `/admin` fails.

**Required:** add a client router (react-router if absent) with `/`, `/category/:slug`, `/product/:slug`, `/cart`, `/checkout`, `/login` (if accounts exist), `/admin` (protected), plus a catch-all 404 page in the store's own design with a link home. Add `vercel.json` rewrites so a refresh on any route serves `index.html`. Set a per-route `<title>` and meta description.

**Acceptance:** opening `/product/<a real slug>` in a new tab works; a nonsense path shows the store's Arabic 404 page; refreshing any route works.

### U5. Hero image cards overlap and get clipped
**Problem:** the hero cards overlap and are cut off at 1440 and 768.

**Required:** fix the grid at every breakpoint — no overlap, no clipping, no horizontal scroll.

**Acceptance:** at 390 / 768 / 1440 no element overlaps another and no text or image is cut.

### U6. English strings inside the Arabic UI
**Problem:** "Choose File / No file chosen" from the native file input, and the browser's "Please fill out this field."

**Required:** a custom Arabic file control, and `novalidate` on forms with your own Arabic validation messages.

**Acceptance:** no browser-default English text appears in any Arabic flow.

### U7. Copy bugs
- Typo: «شحن مجلفن فاخر» → «شحن مجاني فاخر». Sweep the rest of the copy for similar typos.
- The Instagram link opens an invite page and the Facebook link opens a login wall: use the real profile URLs, or remove the icons.
- The login screen is titled "Soon" and says «سجل دخولك لاكتشاف لوحة تحكم القائد» — it advertises the admin dashboard to every visitor. Remove any public reference to an admin panel; if there is no working login, remove the login screen.

**Acceptance:** no public page mentions or links to an admin dashboard; no dead social link.

---

## PHASE 4 — SEO, PERFORMANCE, ACCESSIBILITY

### P1. `robots.txt` and `sitemap.xml` point at another domain
**Problem:** both point to `https://alqaed-store.netlify.app`.

**Required:** point them at the canonical domain (D4) and list only real, existing routes.

**Acceptance:** every URL in the sitemap returns 200 on the canonical domain.

### P2. Document metadata
- `<title>` is « Al_Qaed Store » with an underscore and stray spaces → «القائد ستور | إلكترونيات وساعات وعطور» (or my pick).
- `<html lang="en">` is switched to `ar` by JavaScript after load → set `lang="ar" dir="rtl"` statically in `index.html`.
- Add Open Graph and Twitter card tags with a real preview image, and a canonical link.

**Acceptance:** view-source shows `lang="ar"` and `dir="rtl"`; the title is correct; a link preview renders the store name and image.

### P3. Images
**Problem:** nine external Unsplash images (~450 KB), and a 900 px founder photo displayed at 264 px.

**Required:** self-host the images, resize to 2× the display size, serve WebP/AVIF, hero eager with `fetchpriority="high"`, everything else lazy.

**Acceptance:** no third-party image request; homepage image weight under ~300 KB; the LCP image is not lazy.

### P4. Accessibility
**Problem:** text contrast 2.15–2.32:1 where 4.5:1 is required; 10–11 px text; H1 jumps to H3; inputs have no associated labels; no skip link.

**Required:** raise body-text contrast to at least 4.5:1 by lightening the text, not by lightening the background (keep the dark look); minimum 14 px body and 12 px secondary with passing contrast; one H1 per page with no skipped levels; a `<label for>` on every input; a «تخطي إلى المحتوى» skip link; a visible focus ring on every interactive element.

**Acceptance:** a contrast checker passes on the main text; every input has a label; heading order is valid on every page; Tab from the top reaches the skip link first.

### P5. Security headers and cache policy
**Problem:** no CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy or Permissions-Policy; hashed assets are served `must-revalidate`.

**Required:** add headers in `vercel.json`:
- `Content-Security-Policy` — start in report-only if inline styles break, then enforce; allow only origins actually used.
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY` (and `frame-ancestors 'none'` in the CSP)
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` — camera, microphone and geolocation off
- `Strict-Transport-Security: max-age=63072000; includeSubDomains`
- For `/assets/*` (content-hashed): `Cache-Control: public, max-age=31536000, immutable`. For HTML: `no-cache`.

**Acceptance:** the response headers show all of the above; a second visit serves assets from cache; the site still works with the CSP enforced.

---

## PHASE 5 — COPY AND LANGUAGE

### Y1. One language, one voice
All user-visible text in Arabic, consistent tone, no leftover English. Pick one numeral style and apply it everywhere (recommend Latin digits for prices). Format currency consistently: `1,250 ج.م`.

### Y2. Remove every untrue claim
The footer stack, "licensed" partners, the remaining-places counter, the "Soon" login. If it is not true, it does not ship.

### Y3. Do not invent business facts
Shipping thresholds, delivery times, return policy, warranty, phone numbers, addresses — if the value is not in the current site or confirmed by me, leave a clearly marked `TODO:` and list it in your summary. Do not make it up.

---

## Definition of done

- [ ] No credential, admin email, or role decision anywhere in the client bundle (verified by grepping `dist/`).
- [ ] Console clean: no 404s, no repeating failed request, no React warning.
- [ ] Every visible button and form does what its label says; zero dead "Soon" controls on shopping paths.
- [ ] Every route opens directly and survives a refresh; unknown routes show the store's own Arabic 404.
- [ ] The product dialog closes by button, Esc and backdrop at 390 / 768 / 1440.
- [ ] Security headers present; HTTPS only; no mixed content.
- [ ] Homepage images self-hosted, optimized, zero 404s.
- [ ] `lang="ar" dir="rtl"` in the HTML source; title fixed; robots and sitemap on the real domain.
- [ ] Accessibility: contrast ≥ 4.5:1 for body text, labels on all inputs, one H1 per page, skip link, visible focus.
- [ ] Final summary: what you changed, what you deleted, what is still blocked and needs a decision.

## Report format for each item

`ID — Fixed / Deferred / Needs decision — files touched — the acceptance test you ran and its result.`

# END OF PROMPT

---

# PART 2 — قرارات محتاجة قرارك (قبل ما تلصق البرومبت)

**D1 — الباك إند.** الموقع دلوقتي واجهة بس: مفيش سيرفر، فمفيش حسابات ولا طلبات بتتحفظ.
- (أ) **بدون باك إند دلوقتي**: كتالوج ثابت + سلة في المتصفح + الطلب يتم عبر واتساب برسالة جاهزة فيها المنتجات والإجمالي. يشتغل النهارده، مجاني، ومحتاجش سيرفر. ← **مرشّحي**
- (ب) **Supabase** (مجاني): حسابات وطلبات متخزنة ولوحة إدارة حقيقية — نفس اللي بتستخدمه في مذاكر.
- (ج) **Express + قاعدة بيانات** على سيرفر.
> لو سيبتها فاضية، البرومبت هيشتغل على (أ).

**D2 — الدفع.** كاش عند الاستلام / تحويل إنستاباي أو فودافون كاش يدوي / بوابة (Paymob محتاجة حساب تاجر وتوثيق).
> مرشّحي: كاش عند الاستلام + تحويل يدوي دلوقتي، وبوابة بعد أول مبيعات. الافتراضي في البرومبت: كاش عند الاستلام.

**D3 — منتجات العملاء والمتاجر الشريكة.** دول محتاجين قواعد ومراجعة وعمولة. تتقفل دلوقتي وتتفتح لما يبقى فيه سيرفر، ولا تتفتح بحسابات؟
> الافتراضي: تتقفل (مخفية) لحد ما تبقى حقيقية.

**D4 — الدومين النهائي.** `alqaed-store.vercel.app` هو الرسمي؟ فيه `alqaed-store.netlify.app` مذكور في robots وsitemap — لسه شغال ولا قديم يتشال؟
> الافتراضي: vercel هو الرسمي.

**D5 — الباسوردات المتسرّبة (الأهم).** كلمة مرور المدير وكلمة مرور الموظف كانوا مكتوبين في الكود اللي أي حد يقدر يقراه. لازم يتغيروا في أي مكان مستخدمين فيه — ولو الباسورد ده نفسه على إيميلك أو إنستجرام، غيّره هناك كمان. الإيميل الشخصي اللي كان ظاهر في الكود مش لازم يبقى موجود في الواجهة خالص.

**D6 — البيانات نفسها.** المنتجات التسعة دي بضاعة حقيقية بأسعار حقيقية؟ الشحن المجاني فوق ١٠٠٠ جنيه — الرقم صح؟ الاستبدال والضمان عندك إيه؟ البرومبت مش هيخترع أرقام، فلو مش متأكد سيبه يقولك `TODO`.

**D7 — حسابات العملاء.** عايز الناس تعمل حساب عندك ولا تشتري كضيف؟ الحسابات معناها سيرفر وقاعدة بيانات ومسؤولية على البيانات الشخصية.

---

# PART 3 — إزاي تستخدمه

1. **البرومبت** هو الجزء الأول، من «You are working on an existing…» لحد «END OF PROMPT». انسخه كله.
2. جاوب على **D1–D4** فوق في الملف قبل ما تلصق (أو سيبهم فاضية، هيشتغل بالافتراضات).
3. افتح مشروع المتجر في **Google AI Studio** (زي ما بتعمل مع مذاكر)، والصق البرومبت، واطلب منه **الملفات كاملة** مش مقتطفات.
4. **مرحلة مرحلة**: خلّيه يخلص **Phase 0 (الأمان)** لوحده، نزّل، وجرّب. بعدين ارجع كمل Phase 1 وهكذا. لو لصقت الكل مرة واحدة، الموديل بيخلط ويسيب حاجات.
5. بعد كل مرحلة، ابني (`npm run build`) وارفع على Vercel، وبصّ في الكونسول (F12) — لازم يبقى نضيف.
6. جرّب بنفسك ٣ حاجات: افتح رابط منتج في تاب جديد، اضغط Esc في نافذة المنتج، وافتح الموقع على الموبايل.
7. لو الموديل قال «مش قادر» على أي بند أمني، متسيبوش — دي الحاجة اللي مش قابلة للتأجيل.

## أول ٣ حاجات لازم تتعمل قبل أي نشر

1. **شيل بيانات الدخول وغيّر الباسوردات.** أي باسورد كان في الكود اعتبره متسرّب. غيّره، وشيله من الكود، وخزّن الجديد في متغيرات بيئة على السيرفر بس.
2. **اقفل باب الإدارة المخفي.** الـ٣ ضغطات على اللوجو، بوابة الأرقام، والإيميلات اللي بتاخد admin تلقائيًا. لو مفيش سيرفر لسه، امسح شاشة الدخول كلها — أحسن من شاشة وهمية بتوعد بحاجة مش موجودة.
3. **خلّي كل زرار بيعمل اللي مكتوب عليه.** مفيش «Soon» على متجر شغال، والنافذة المحبِسة تتصلح (زر إغلاق + Esc)، والصورة المكسورة تتشال.

بعد كده تقدر تنشر بأمان وتكمّل على راحتك: الباك إند، السلة، الدفع، والـSEO.
