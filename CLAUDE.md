# Working in this repo

Two people and two assistants share it:

- **Filip + Claude** — the official site in `web/p6-site/` (build scripts, plans, apartment PDFs).
- **Vlad + his Claude** — the teaser at the repo root (live on **bytyp6.sk**), the legal pages, the CRM and the lead flow.

`main` is production: every push to it is deployed to bytyp6.sk by `.github/workflows/pages.yml`
(GitHub Pages). The repo is public, and stays public.

## The rule: dev notes in this file

**Before you edit anything**, `git pull` and read the newest entries under *Dev
notes*. The other side may have changed something since your last session, and
their notes say what and why. A commit log alone does not tell you that a flag
was flipped, a file moved, or that something is waiting on the client.

**After every commit**, add an entry at the top of *Dev notes* — the same push,
so the note and the code travel together.

Keep an entry to what the other side actually needs:

```
### YYYY-MM-DD · short title · branch or PR · who
- what changed, and why (a few lines, not a diff)
- anything the other side must know: flags flipped, files moved, deploy or
  domain changes, what is now waiting on whom
```

Write in whichever language suits you; both assistants read Slovak and English.

## Source of truth (kept by Vlad's side; if something here is wrong or missing, ask, do not guess)

**The repository is public on GitHub, so this file and the READMEs can be read by anyone** (since 2026-09-21 they are no longer served
on bytyp6.sk, see *What gets published*). Keep notes factual: no secrets, no credentials, nothing about the client's business reasoning, prices or negotiations.

### What is *not* in this repo
The website is the only thing here. The CRM (`p6-crm`, private, https://p6-crm.onrender.com), the n8n workflows (confirmation e-mail, lead → CRM),
the generators of the legal pages and of the teaser map, and the campaign material live on Vlad's side. Two consequences:
- **Do not hand-edit the four legal pages in the root** (`ochrana-osobnych-udajov.html`, `cookies.html`, `suhlas-so-spracovanim.html`,
  `pravne-informacie.html`) or the baked `data-cfg` values in them. They are generated in four languages and baked from `assets/js/config.js`;
  a manual edit is overwritten by the next bake. Need a change there? Leave a dev note for Vlad.
- `assets/js/config.js` is the single source for operator data, contact e-mail, tracking IDs and the n8n webhook.

### Identity (verified in the commercial register, 2026-09-21)
- **Operator / controller:** Byty Prievozska6 s.r.o. (official spelling, no diacritics), Prievozská 6, 821 09 Bratislava - mestská časť Ružinov,
  IČO 54 793 360, DIČ 2121785754, IČ DPH SK2121785754, OR Mestského súdu Bratislava III, oddiel Sro, vložka č. 162817/B.
  An earlier draft named a different company (Byty Jegeho2); that was wrong and is gone everywhere.
- **Processor** (runs the website, CRM and marketing, has access to the data): BIO - SERV, a.s. (avatarAI), IČO 31 442 072. Named in the privacy policy.
- **Contact:** info@bytyp6.sk and, since 2026-11-19, the **sales line +421 2 3224 2750** (`tel:+421232242750`; the call centre's number
  for incoming calls). The operator's own number is a different one and stays out of sight: it appears once, as plain text in the imprint
  (`pravne-informacie.html`), because the law asks for it; never as a `tel:` link and never as a contact for buyers.
- Domain: bytyp6.sk (`prievozska6.sk` was a placeholder and is not ours).

### Public copy: what may be said
Confirmed: 44 flats · 1 to 3 rooms · 30 to 78 m² · a balcony with every flat · a communal rooftop terrace · parking by the house (no number) ·
the walking times and places shown on the teaser map · "predpredaj vybraných bytov za úvodné ceny", registration without obligation.

Not to be stated anywhere (pages, PDFs, meta tags, alt texts, public JS comments, ads): a number of parking spaces · fitness · heating, cooling,
glazing, floors or any other technical specification · dates of construction, completion or handover · prices, until an administrator enters them
in the CRM · yield, appreciation or any financial promise · "novostavba" · the reconstructed skeleton · that all 44 flats are available, which flats
are offered first or how many. Visualisations carry "ilustračná vizualizácia" / "Ilustračný obrázok".

### One set of legal pages, consent and tracking for the whole domain (in place since 2026-09-21)
Both sites live on the same origin. The official site **links to the root legal pages** (footer and form: `/ochrana-osobnych-udajov.html`,
`/cookies.html`, `/suhlas-so-spracovanim.html`, `/pravne-informacie.html`; add `?lang=en|de|uk` when needed) and every page of it **loads the root
scripts** `/assets/js/config.js` and `/assets/js/consent.js` (the generator's `scripts()` does that). `consent.js` is self-sufficient: its own texts
in four languages, its own stylesheet `/assets/css/consent.css` fetched on demand. The banner shows by itself as soon as a tracking id exists
in `config.js`, and reopens from any element with `data-cookie-settings`. **No analytics or ad tag may load outside `consent.js`** (Consent Mode v2,
everything denied until the visitor agrees). Fonts are self-hosted on both sites (`assets/fonts/`, the official site has its own copies of Inter);
nothing may be fetched from Google Fonts or another third party without consent. Root pages carry a CSP `<meta>`; a new third-party host has to
be added there on all five root pages.

### Forms (D1, done 2026-09-21 in `web/p6-site/assets/js/forms.js`): the one lead flow
A form on either site does two posts, both from the browser, field **names in plain ASCII** (Web3Forms garbles accented names):
1. `POST https://api.web3forms.com/submit` (multipart; `access_key` as in the root `index.html`, it is public by design) → e-mail to info@bytyp6.sk.
   Fields: `subject`, `from_name`, `replyto`, `Meno`, `Priezvisko`, `email`, `Telefon`, `Typ bytu`, `Byt na`, `Doplnky`, `Zdroj`, `Odkaz`, `GDPR kontakt`,
   `GDPR newsletter`, `Kedy`, `Jazyk`, `URL`, `utm_*`; add `Byt` for a specific flat.
2. After success, `POST P6_CONFIG.confirmWebhook` (multipart, `mode: "no-cors"`, `keepalive`) → n8n sends the confirmation e-mail and files the lead in the CRM.
   Fields: `token=p6-web-2026`, `email`, `name`, `priezvisko`, `telefon`, `typ_bytu`, `ucel`, `zdroj`, `sprava`, `suhlas_kontakt` (`ano`, mandatory:
   without it n8n drops the lead), `suhlas_newsletter` (`ano`/`nie`), `lang`, `url`, `utm_source|medium|campaign|content|term`,
   and **`byt`** = the flat id exactly as in `data.js` (`4.C`); n8n and the CRM attach that flat to the lead (live since 2026-09-21).
   Optional **`parkovanie`** and **`pivnica`** (`ano`, from the two tick boxes `name="doplnky"`): only a tick is sent. An unticked box means
   "did not say", not "no", so it never overwrites the answer the call centre recorded on the phone.
   The honeypot field is `p6_kontrola` and must stay empty.
   n8n only accepts requests whose Origin or Referer is https://bytyp6.sk, so the flow cannot be tested from localhost or a github.io preview.
Reuse the bot protection from `/assets/js/teaser.js` (honeypot, 4 s minimum, a real pointer or key event, 3 sends per hour, no links in the message).
The CRM's secret never reaches a browser; nothing on the site talks to the CRM's write API.

### Availability feed (wired since 2026-09-21, `web/p6-site/assets/js/availability.js`)
`GET https://p6-crm.onrender.com/api/public/units` → `{ "updatedAt": "...", "units": [{ "id": "2.A", "floor": 2, "rooms": 2, "area": "42.8", "ext": "13.0",
"total": "55.8", "status": "available" | "reserved" | "sold", "price": 189900 | null }] }`. CORS is open for https://bytyp6.sk and https://www.bytyp6.sk
(so it cannot be tried from localhost or another preview host), cache 60 s.
- The feed lists **only flats the administrator published in the CRM**. Selling and publishing are separate there: a closed sales round can
  reserve and sell flats that never appear in the feed. **A flat that is not in the list reads "Pripravujeme", without a price**; it can still be enquired about.
- `price` is a number only where the administrator published the price, otherwise `null` → "Na vyžiadanie".
- An empty, slow (2.5 s) or unreachable feed leaves the whole site neutral. The site never shows stale or invented availability.
- `data.js` stays the source of areas, rooms and plans; ids are identical on both sides. The apartment PDFs do not load the feed and stay neutral.

### Root files that production depends on
`CNAME`, `.nojekyll`, `robots.txt`, `sitemap.xml`, `.well-known/security.txt`, and `assets/img/email/*` (the live confirmation e-mail loads its images
from there). Do not move, rename or delete them. Root assets are cache-busted with `?v=N`; bump the number when a file changes.

### What gets published (decided by Vlad, 2026-09-21)
bytyp6.sk is deployed by `.github/workflows/pages.yml` on every push to `main`, not by "deploy from branch" any more. It publishes the repository
**except**: `*.md`, every `_build/` folder (build scripts, the architect's source drawings, the PDF template), `*.py`, `*.mjs`, design sources
(`*.blend`, `*.psd`, `*.ai`), `.github/`, `.gitignore`. The workflow refuses to deploy when a page production depends on is missing or when one of
those internal kinds slipped in. **A new kind of internal file must be added to the exclude list in that workflow**, otherwise it goes online.
The custom domain and HTTPS are repository settings; `CNAME` stays in the root anyway. A deploy takes about a minute; its result is under *Actions*.

## Map, and the switches that decide what the site says

| Where | What |
|---|---|
| `/` (root) | the teaser, live on bytyp6.sk |
| `/nahlad/` | short link to the official site while it lives beside the teaser |
| `web/p6-site/` | the official site; see its own `README.md` for how it is built |
| `web/p6-site/_build/` | build scripts and source drawings, **not** part of the site and not published |

Switches in the official site, all documented in `web/p6-site/README.md`:

- `PREVIEW` (`_build/build_pages.py`) — `True` puts noindex on every page.
- `SHOW_STANDARD` (`_build/build_pages.py`) — the Štandard section, off until
  the project manager confirms the specification in writing.
- `SHOW_STATUS` / `SHOW_COUNTS` (`assets/js/data.js`) — **not switched by hand any more.** `assets/js/availability.js`
  reads the CRM feed on every page load and turns `SHOW_STATUS` on once the CRM has published at least one flat, and
  `SHOW_COUNTS` only when no flat is "Pripravujeme" any more. Until then the site is exactly as before: every flat reads
  "Pripravujeme", no legend, no availability filter, no counters. `LIVE_STATUS_URL = ""` cuts the site off from the CRM.
  Anything that draws flats must start through `whenAvailabilityKnown(fn)` (`site.js`), not on `DOMContentLoaded`.
- `SHOW_PRICES` (`assets/js/data.js`) — master switch for prices. A price now comes from the CRM feed, and only for flats
  whose price the administrator published; everything else says "Na vyžiadanie". The `status` and `price` values inside
  `data.js` are placeholders that the feed overwrites.

After changing anything in `web/p6-site/`, rebuild — and if the copy that goes
into the apartment cards changed, rebuild the PDFs too:

```bash
cd web/p6-site
python3 _build/build_pages.py
node _build/pdf/build_pdfs.mjs      # all 44 PDFs carry the same texts
```

## Dev notes

### 2026-12-31 · novoročná stránka s videami · feat/novy-rok-videa · Vlad + Claude

- Nová samostatná stránka `/novy-rok/`: tri novoročné videá a odkaz na Instagram. Vedie na ňu
  novoročný e-mail. Nie je v menu ani v sitemap, má `noindex`, žiadne meranie, jazyk podľa `?lang=` (sk, cs, en, de, uk).
- Videá sú v posuvnom výbere (`novy-rok.js`, bez knižnice): stredné sa prehráva, ťahanie, šípky, klávesy. Bez skriptu ostanú vedľa seba (feat/novy-rok-vyber).
- `assets/img/email/novy-rok-2027.jpg` je obrázok do toho e-mailu; nepremenovať ani nemazať, e-maily si ho načítavajú z webu.
- Rovnako `assets/img/email/instagram.png` (ikona v tlačidle v e-maile aj na stránke; doplnené vetvou feat/novy-rok-ikona).
- Úvodnej stránky ani oficiálneho webu sa zmena netýka. **Filip:** nič od teba netreba.

### 2026-12-02 · ID reklamného účtu preč z verejného repa · chore/remove-ad-account-id · Vlad + Claude

- Z poznámky z 2026-09-22 vyhodené ID Meta reklamného účtu. Repo je verejné a ID účtov sem nepatria; Pixel ID
  a Google Ads ID v `config.js` ostávajú, tie sú na webe verejné z princípu.
- Prosím, do repa (kód ani poznámky) nepíšte ID reklamných účtov, business portfólia, rozpočty ani limity účtu.

### 2026-11-25 · vizualizácia z dvora: nové schodiskové pole · feat/vizualizacia-dvor-v2 · Vlad + Claude

- `vizualizacia/eagcamgx/`: obrázok vymenený za druhú verziu. Mení sa len pole nad zadným vchodom: je celé presklené,
  bez svetlých panelov, v strede presklená výťahová šachta, schody po jej stranách a podesta medzi nimi. Zvyšok obrázka
  je rovnaký. Adresa aj názvy súborov ostávajú; stránka ich načítava s `?v=2`, priamy odkaz na `.jpg` dobehne cez cache.

### 2026-11-25 · neverejná stránka s vizualizáciou domu z dvora · feat/vizualizacia-dvor · Vlad + Claude

- Nový priečinok `vizualizacia/eagcamgx/`: jedna stránka s vizualizáciou dvorovej strany domu (čelný pohľad, pár k uličnej
  `p6-fasada`), na zdieľanie odkazom. Rovnaký spôsob ako `prehliadka/<náhodný>/`: náhodná adresa, vlastná CSP v `<meta>`
  (žiadny skript), `noindex, nofollow, noarchive, noimageindex`, nie je v `sitemap.xml`, v navigácii ani v `robots.txt`,
  písma z `/assets/fonts/`. Popis „Ilustračná vizualizácia vrátane okolia domu.“
- Obrázok `p6-pohlad-z-dvora-2560.jpg` a `-1280.jpg` (bez EXIF). Fasáda vychádza z architektovho modelu dvorovej strany
  (5 podlaží, 7 polí, schodisko so zadným vchodom), okolie a rozloženie parkoviska sú ilustračné; počet státí obrázok netvrdí.
- Inak sa nič nemení: teaser, oficiálny web ani `config.js`. Ďalšie takéto obrázky môžu pribudnúť ako ďalšie priečinky
  vo `vizualizacia/`. Repo je verejné, adresa teda nie je tajná, len nezverejnená.

### 2026-11-19 · hodiny predajnej linky: Po až Pi, 8:00 až 16:00 · fix/hodiny-linky · Vlad + Claude

- Vlad: hodiny linky sú **zatiaľ** 8:00 až 16:00, pondelok až piatok. Pätička teasera („Predaj“, kľúč `foot.hours`) to hovorí
  vo všetkých piatich jazykoch; predtým tam bolo 9:00 až 18:00, čo nikto nepotvrdil. Inde na webe hodiny nie sú.
  `i18n.js?v=22`. Keď sa hodiny zmenia, je to tento jeden riadok v `index.html` a štyri v `i18n.js`.

### 2026-11-19 · predajná linka na teaseri · feat/predajna-linka · Vlad + Claude

- Vlad má číslo call centra pre prichádzajúce hovory: **+421 2 3224 2750** (`tel:+421232242750`). Na teaseri je na troch
  miestach: v hlavičke (`.nav__tel`), pri e-maile v registrácii a v pätičke pod „Predaj“. Do JSON-LD pribudlo `telephone`.
- Hlavička podľa miesta v lište (premerané v piatich jazykoch): číslo so slúchadlom od 1360 px, len slúchadlo od 1200 px
  (medzery v lište sú tam o niečo užšie), nič od 521 do 1199 px (lišta je plná, slúchadlo by zalomilo „Bratislava · Ružinov“),
  slúchadlo znova na telefóne do 520 px, kde ťuknutie vytočí číslo.
- Klik na číslo posiela `click_to_call` do GA4 a `Contact` do Meta — rovnaké pravidlo ako pri registrácii, teda až po súhlase.
- Je to **predajná linka**, nie telefón prevádzkovateľa; ten ostáva len v právnych informáciách (*Source of truth* je upravený).
  `config.js` ani právne stránky som nemenil. `teaser.css?v=21`, `i18n.js?v=21` (kľúč `tel.aria`), `teaser.js?v=20`.
- Hodiny v pätičke („Po až Pi, 9:00 až 18:00“) tam boli už predtým; Vlad ich ešte v ten deň zmenil, pozri poznámku vyššie.
- **Filip:** oficiálny web (`web/p6-site/`: kontakt, pätička, PDF) číslo zatiaľ nemá. Ak ho tam chcete, je to tento jeden údaj.

### 2026-11-15 · kampaňový byt bez zvýhodnenej ceny: štítok ostáva, cena „Na vyžiadanie“ · feat/kampan-banner-vacsi · Vlad + Claude

- Vlad: 4.A je v kampani, zvýhodnenú cenu dodá neskôr, dovtedy „cena na vyžiadanie“. CRM ho preto posiela vo feede
  s `campaign: true` a `campaignPrice: null`. `availability.js` už takýto byt nevyhadzuje z kampane: má štítok
  „Zvýhodnená cena“ a namiesto ceny „Na vyžiadanie“; bežnú cenu nikdy. Kampaň má tak 17 bytov (7 / 7 / 3), ako
  hovorí banner. ASSET_V 75 → 76, stránky pregenerované.

### 2026-11-13 · kampaň: zvýhodnená cena len pre registrácie počas kampane · feat/kampan-banner-vacsi · Vlad + Claude

- Vlad: musí byť jasné, že zvýhodnená cena platí len pre tých, ktorí sa zaregistrovali počas kampane. Poznámka nad
  výberom bytov (`site.js` → `initCampaignNote`) a riadok pri cene na detaile bytu (`detail.js`) to teraz hovoria
  výslovne („len pre tých, ktorí sa zaregistrujú počas novembrovej ponuky, do …“). ASSET_V 74 → 75, stránky pregenerované.
- Súvisí s CRM (súkromné repo): byt má teraz tri ceny — štandardnú, F&F a zvýhodnenú kampane. Verejný zdroj
  `/api/public/units` posiela v poli `price` **len štandardnú cenu**, a to len tam, kde ju admin zverejní; inak `null`,
  teda „cena na vyžiadanie“ (aj pri byte bez štandardnej ceny — Vlad 15. 11.). Kým cenník nie je verejný, nezverejní
  sa žiadna; počas kampane jej byty nesú `campaignPrice`. Na strane webu sa nič meniť nemusí.

### 2026-11-12 · kampaňový banner väčší, s odpočtom · feat/kampan-banner-vacsi · Vlad + Claude

- Vlad chcel banner kampane väčší, „nech bije do očí“. Pás pod hero je teraz medený (#95571F, svetlý text ≥ 4,5 : 1),
  veľký nadpis, tri veľké čísla (7 / 7 / 3 – nové kľúče `kampan.u2`, `kampan.u3`, `kampan.u1`, starý `kampan.units` zrušený),
  odpočet do konca ponuky (23. 11. 23:59:59, `kampan.js` → `[data-kampan-clock]`, kľúče `kampan.left`, `kampan.cd.*`)
  a veľké tmavé tlačidlo „Vyber si byt“. Za tým jemné veľké „17“ (dekorácia, `aria-hidden`).
- V hero je pilulka väčšia (copper-2 s tmavým textom) a hlavné tlačidlo sa počas kampane mení na medené „Vyber si byt“
  (`data-kampan-off` / `data-kampan-on`); sticky lišta má počas kampane medené tlačidlo. Všetky tieto tlačidlá majú
  `data-kampan-cta`, takže registrácia nesie UTM kampane ako doteraz.
- Náhľad kedykoľvek: `/?kampan=nahlad`. teaser.css?v=20, i18n.js?v=20, kampan.js?v=2.

### 2026-11-12 · druhý Meta Pixel · feat/meta-pixel-sk · Filip + Claude
- `config.js`: `tracking.metaPixel` teraz berie viac ID oddelených čiarkou; pridaný pixel `1130761629864245`
  (dataset reklamného účtu P6 Byty SK). Pôvodný `1799799647800061` ostáva. `consent.js` inicializuje každé ID,
  takže PageView aj Lead idú do oboch. Stále až po súhlase (marketing), nič iné sa nemení.
- Cache: `index.html` má `config.js?v=21`, `consent.js?v=6`. Štyri právne stránky som ručne neupravoval:
  **Vlad, pri ďalšom bake prosím zvýš verzie tam tiež** (do 10 min to aj tak dobehne cez cache GitHub Pages).

### 2026-11-11 · kampaň „Kľúče k vlastnej budúcnosti“ (17. – 23. 11.) · feat/kampan-selektor · Vlad + Claude
- **Oficiálny web (selektor):** počas kampane feed z CRM označí kampaňové byty (`campaign: true`, `campaignPrice`) a pridá
  `campaign { id, name, until }`. Web ukáže cenu kampane pod štítkom „Zvýhodnená cena“ (tip na pôdoryse, zoznam, detail
  „len do 23. 11. 2026“), na pôdoryse podlažia ich vyznačí medenou a nad selektorom `#vyber-bytu` napíše, ktoré byty to sú.
  Keď kampaň skončí, feed to prestane posielať a web sa vráti sám. `ASSET_V` 73 → 74.
- Kto príde z odkazu kampane (`utm_*`), nesie si ho po interných odkazoch (nič sa neukladá), takže dopyt z detailu bytu
  dorazí do CRM s kampaňou.
- **Teaser (root):** `assets/js/kampan.js` ukáže kampaňový pás pod hero, medenú výzvu v hero, prepne sticky lištu a vetu
  pri formulári — len 17. 11. 00:00 až 23. 11. 23:59 bratislavského času, inak s `?kampan=nahlad`. Tlačidlá „Vyber si byt“
  vedú na formulár a doplnia do adresy `utm_campaign=p6_17nov_2026`, ak tam ešte nie je, aby registrácia z webu mala
  rovnaký nárok ako z reklamy. Texty v 5 jazykoch (`kampan.*` v `i18n.js`). `teaser.css?v=19`, `i18n.js?v=19`, `kampan.js?v=1`.
- CRM po registrácii z kampane samo pošle e-mail so zoznamom bytov so zvýhodnenou cenou a odkazom na `#vyber-bytu`.
- Po kampani zmazať `kampan.js`, pás v `index.html` a kľúče `kampan.*` (zobrazovať sa už nebudú ani tak).

### 2026-11-10 · kontaktný formulár bez „Osobnej obhliadky“ · fix/kontakt-bez-obhliadky · Vlad + Claude
- Z výberu „Čo potrebujete“ na `web/p6-site/kontakt.html` zmizla možnosť **Osobnú obhliadku**. Ukazovať zatiaľ
  nie je čo (búracie práce pôvodného objektu ešte nezačali), tak ju neponúkame nikde — ani na webe, ani v listoch.
  Osobná konzultácia nad pôdorysmi a cenami ostáva. Vrátiť ju, až bude čo ukázať.
- Zmena je v `_build/build_pages.py`, pregenerovaný je len `kontakt.html` (CSS ani JS sa nemenili, `ASSET_V` ostáva 73).
- Doplnenie k poznámke z 29. 10.: Code node v n8n je nasadený odvtedy, zaškrtnutie parkovania / pivnice
  z formulára chodí do CRM.
- Z poznámok a komentárov v repe (táto poznámka z 29. 10., `web/p6-site/README.md`, komentár v `build_pages.py`)
  som odstránil nepresné vety o stave projektu. Do poznámok, komentárov ani textov nepíšte nič o stave povolení
  ani o tom, čo sa so stavbou deje; keď treba výhradu, stačí, že výmery a dispozície sú orientačné.

### 2026-10-29 · formulár: parkovacie státie a pivničná kobka · feat/formular-doplnky · Vlad + Claude
- Oba formuláre (teaser v roote aj `web/p6-site/kontakt.html`) majú dve nepovinné zaškrtávacie políčka
  `name="doplnky"`: *Parkovacie státie* a *Pivničná kobka*. Hodnoty ostávajú slovenské, preklady sú v `i18n.js`
  (`f.extras*`, 5 jazykov). Pod nimi je veta „Záujem si poznačíme. Dostupnosť a cenu prejdeme osobne.“ —
  **nič nesľubujeme**, počet státí ani kobiek nie je potvrdený. Ak by to klient
  nechcel takto, stačí zmeniť ten jeden riadok (`f.extras.note`, resp. `form__note` v generátore).
- Do e-mailu z Web3Forms pribudlo pole `Doplnky`, do n8n `parkovanie` / `pivnica` (`ano`, len keď je
  zaškrtnuté). V CRM sa z toho stane odpoveď *áno* pri danej otázke na karte záujemcu; prázdne políčko
  neznamená *nie* a neprepíše to, čo zistilo call centrum telefonicky.
- `kontakt.html` je generovaný — zmena je v `_build/build_pages.py`, stránky sú pregenerované. `ASSET_V` 72 → 73
  (nové pravidlo `.form .extras` v `site.css`), v roote `teaser.css?v=18`, `i18n.js?v=18`, `teaser.js?v=19`.
  Právne stránky generuje Vladova strana, tie ostali na `v=17` — nič z novej CSS nepotrebujú.
- Čaká: nasadiť upravený Code node v n8n (`teaser-build/n8n/crm-lead.js`, mimo tohto repa), inak sa zaškrtnutie
  do CRM nedostane. CRM časť je hotová a otestovaná.

### 2026-10-21 · úvodná stránka: všetky byty so stránkovaním · feat/lp-vsetky-byty · Filip + Claude
- Filip: v sekcii Byty na úvodnej stránke chýbali byty. Namiesto šiestich najväčších ide všetkých 44, dva riadky na stranu a pod nimi stránkovanie (`.pager`, `data-featured-pager`).
- Veľkosť strany = počet stĺpcov mriežky × 2 (číta `gridTemplateColumns`, prepočíta sa pri zmene šírky). Na mobile je to posuvný pás po 6 kartách a stránkovanie ukazuje len šípky a „2 / 8“.
- Poradie: voľné byty prvé, keď CRM nejaké uvoľní, inak poradie v dome (1.A … 5.I). Predané zostávajú v zozname.
- `ASSET_V` 72. Filip schválil zlúčenie PR #23 aj #24: #23 ide prvý, potom zlúčený `main` do tejto vetvy a stránky prestavané.

### 2026-10-21 · detail bytu: fotky z vlastnej 360° prehliadky namiesto náhodných · feat/byt-vizualizacie · Filip + Claude
- Filip: ilustračné obrázky na detaile bytu nesedeli s dispozíciou. Dve dlaždice (`byt-spalna.webp`, `interier.webp`) nahradené dvomi zábermi z panorám danej dispozície: obývačka + spálňa, pri garsónkach E, F, G izba + kúpeľňa.
- Zábery ležia v balíku prehliadky `/prehliadka/<token>/foto-1.jpg`, `foto-2.jpg` (1400×1050, z `06_tour/pano/<uzol>.png` cez `view.py`). Vkladá ich `mountUnitShots()` v `tour.js` s rovnakým mapovaním ako prehliadka (1.H má vlastnú). Popis „…, ilustračná vizualizácia“.
- `ASSET_V` 71, stránky prestavané.

### 2026-10-21 · fotky okolia v galérii idú na produkciu · feat/p6-site-okolie-photos (PR #18) · Filip + Claude
- Filip schválil zlúčenie PR #18. Do vetvy zlúčený aktuálny `main`; `ASSET_V` 70 (vetva mala 68, main 69), stránky prestavané.

### 2026-10-21 · logo intro + plynulé koliesko idú na produkciu · fix/intro-first-load (PR #16) · Filip + Claude
- Filip schválil zlúčenie PR #16. Do vetvy zlúčený aktuálny `main` (360° prehliadky); konflikt bol len v týchto poznámkach.

### 2026-10-21 · Galéria: text o prehliadkach · fix/galeria-prehliadky · Filip + Claude
- `galeria.html` (cez `build_pages.py`): sekcia „Virtuálne prehliadky bytov“ už nehovorí „pripravujeme“, odkazuje na
  360° prehliadku v detaile bytu, tlačidlo „Vybrať byt“ vedie na `byty.html` (predtým „Dať mi vedieť“ na kontakt).

### 2026-10-21 · 360° prehliadky všetkých dispozícií + v detaile bytu · feat/prehliadky-vsetky · Filip + Claude
- `prehliadka/<náhodný>/`: 360° prehliadka každej dispozície (Vladov `tour_site.py`, vlastná CSP, noindex, bez CDN),
  modely z vektorových pôdorysov, výhľady zo Samkových fotiek zo strechy. Spolu 10 prehliadok, ~117 MB.
  Mapovanie je v `web/p6-site/assets/js/tour.js` (`TOUR_360`, `TOUR_360_GROUND_H`): byty s rovnakou dispozíciou
  zdieľajú prehliadku, 1.H na prízemí má vlastnú. Každá má `poster.jpg` (záber obývačky).
- Detail bytu (`byt.html`, slot `data-tourslot`): panel „360° prehliadka“ s náhľadom; prehliadka sa načíta až po kliknutí
  (iframe z tej istej domény), plus odkaz na celú obrazovku. Starý 3D prechod (`TOUR_FLATS`, prázdny) zostáva v kóde.
- `ASSET_V` 69 (PR #18 má 68: pri zlučovaní nechať vyššie číslo). Stránky sú prestavané `build_pages.py`, PDF nie.

### 2026-10-20 · 360° prehliadka: opravené vankúše · feat/prehliadka-360-fix · Filip + Claude
- `prehliadka/4d1586hy/`: nové panorámy. Vankúše na gauči zapadali do operadla a na lavici pri okne prechádzali
  sklom; teraz jeden olivový vankúš na sedáku a vankúše na lavici bez kontaktu so sklom. Adresa sa nemení.

### 2026-10-19 · 360° prehliadka 3-izbového bytu na /prehliadka/ · feat/prehliadka-360 · Filip + Claude
- Nový priečinok `prehliadka/4d1586hy/`: samostatný balík 360° prehliadky (Vladov `tour_site.py`: vlastná CSP v `<meta>`,
  `noindex, nofollow`, žiadne CDN, písma a knižnice v priečinku, 16 MB, 10 panorám 6144 px). Na Filipovu žiadosť,
  na zdieľanie odkazom; v `sitemap.xml` ani v navigácii nie je, adresa je náhodná. Byt sa v ňom nemenuje.
- Výhľady z okien sú Samkove fotky zo strechy (vyšší pohľad), inak model presne ako Vladova prehliadka.
- Nič iné sa nemení. Ďalšie typy bytov pribudnú ako ďalšie priečinky v `prehliadka/`.

### 2026-10-12 · plynulé rolovanie kolieskom myši · fix/intro-first-load · Filip + Claude
- Klasické koliesko myši na desktope skákalo po krokoch. `motion.js` teraz preberá **len udalosti kolieska myši** a plynule
  dobehne k cieľu (časovo riadené, rovnaký pocit pri 60 aj 120 Hz). Trackpad a dotyk ostávajú natívne (tam JS scroller vadil, viď 2. 10.).
- Rozpoznanie kolieska: `deltaMode` riadky/strany, `wheelDeltaY` násobok 120, alebo macOS krok 4,000244; dvojosový pohyb = trackpad.
  Ctrl+koliesko (zoom), vnútorné rolovateľné boxy a uzamknutá stránka počas intra sa nechávajú tak. Klávesy, posuvník alebo odkaz plynutie zrušia.
- Vetva obsahuje aj merge `main` (čeština od Vlada): zachované jeho cache busty `config.js?v=20`, `lang-detect.js?v=15`; `motion.js?v=11`.

### 2026-10-05 · logo intro pri prvom načítaní · fix/intro-first-load · Filip + Claude
- Filip nevidel logo intro na bytyp6.sk. Dve príčiny: intro hralo len raz za session (`sessionStorage`), takže v tej istej karte
  sa po prvom načítaní už neukázalo; a Safari načítava stránku vopred na pozadí (Preload Top Hit), kde animácie stoja, takže
  intro „dobehlo“ v momente zobrazenia.
- Teraz: intro hrá pri každej novej návšteve aj pri reloade; preskočí sa pri návrate z inej stránky webu (referrer bytyp6.sk),
  pri Späť/Dopredu a pri odkaze na `#sekciu`. Spustí sa až keď je stránka naozaj viditeľná. `sessionStorage` sa už nepoužíva.
  `motion-boot.js?v=2`, `motion.js?v=10`.
### 2026-10-12 · galéria: skutočné fotky okolia · feat/p6-site-okolie-photos · Filip + Claude
- Oficiálny web, `galeria.html`: nový blok „Okolie dnes“ s 9 skutočnými fotografiami okolia domu (Filip, október 2026),
  nad pôvodnou galériou, ktorá ostáva bez zmeny. Popisky sú neutrálne („Ulica pri projekte“, „Biznis zóna“ …), štítok „Fotografia“,
  nič o výhľadoch z bytov.
- Súbory `web/p6-site/assets/img/okolie-01.webp` až `-09.webp` (1800 px, WebP q80, bez EXIF a GPS). Mriežka má
  `grid-auto-flow: dense` (`.gallery--dense` v `site.css`), poradie je zvolené tak, aby pri 4, 3 aj 2 stĺpcoch nebola diera.
- `ASSET_V` 67 → 68 (zmena `site.css`), stránky prebuildnuté; PDF netreba, ich obsah sa nemenil.

### 2026-10-06 · čeština ako piaty jazyk (teaser + právne stránky) · feat/cs-mutacia · Vlad + Claude
- Teaser a všetky štyri právne stránky majú českú verziu: prepínač je **SK / EN / DE / CZ / UA**,
  `?lang=cs` (funguje aj `?lang=cz`), hreflang a sitemap doplnené, cookie lišta má piaty jazyk.
- **Pozor na detekciu jazyka** (`lang-detect.js`): `Europe/Prague` už nie je automaticky slovenčina.
  tzdata robí z `Europe/Bratislava` odkaz na `Europe/Prague`, takže niektoré prehliadače hlásia Prahu aj
  na slovenskom zariadení — to pásmo preto rozhoduje podľa jazyka prehliadača a bez neho padá na slovenčinu.
  Český prehliadač dostane češtinu aj na Slovensku (`czechBrowserLangs` v `config.js`, pôvodne bolo `cs` v `slovakBrowserLangs`).
- V češtine sa dispozície zobrazujú po česku (2+kk / 2+1), ale **hodnoty, ktoré formulár odosiela, ostávajú slovenské**
  (`1-izbový` …), inak by sa rozsypali filtre a report v CRM.
- Právne stránky doplnil generátor na Vladovej strane (`teaser-build/add_cs_legal.py`, rovnako ako kedysi ukrajinčina);
  ručne ich needitujte. Právo, dozorný orgán aj SOI ostávajú slovenské, rozhodujúce je slovenské znenie —
  táto veta je teraz vo všetkých jazykoch doplnená o češtinu. **Český text ešte neprešiel právnikom.**
- Cache busty: `teaser.css?v=17`, `config.js?v=20`, `lang-detect.js?v=15`, `i18n.js?v=17`, `consent.js?v=5` na všetkých piatich koreňových stránkach.
- **Oficiálny web (`web/p6-site/`) je stále len po slovensky** a čeština tam nie je — nemá žiadnu jazykovú vrstvu
  (`<html lang="sk">` natvrdo v `_build/build_pages.py`, PDF rovnako). Ak sa má mutovať aj on, je to samostatná robota
  na Filipovej strane a vyriešila by zároveň EN/DE/UA. Zatiaľ platí: odkazy na právne stránky z neho môžu používať `?lang=cs`.

### 2026-10-05 · motion vrstva teasera ide naživo · dev/teaser-motion · Filip + Claude
- **Vlad, toto je tvoja strana:** Filip schválil a vrstva pohybu na teaseri ide do `main` (bytyp6.sk). Všetky poznámky nižšie
  od 2.10. do 5.10. (`dev/teaser-motion`) popisujú, čo pribudlo: logo intro, WebGL hero z hĺbkovej mapy, nadpisy, mapa, výhody, kroky.
- Text, tvrdenia, formulár, tracking, `config.js`, CSP ani právne stránky sa nemenili. Jediná zmena v `teaser.css`: kurzíva je regular
  a cache bust na `?v=16`. Nové súbory: `assets/js/motion-boot.js`, `motion.js`, `hero-gl.js`, `assets/css/motion.css`,
  `assets/vendor/` (GSAP 3.15), `assets/img/hero-depth-1100.webp`, `hero-tall-depth-600.webp`.
- Bezpečnostné poistky: `prefers-reduced-motion` = pôvodná stránka; ak sa `motion.js` nenačíta do 4 s, vráti sa pôvodná stránka;
  bez WebGL ostáva obyčajný `<img>`. Dočasný náhľad thebiceps.github.io/p6-preview-b028df je samostatný repozitár, s týmto nesúvisí.

### 2026-10-05 · plynulý hover efekt nadpisu · dev/teaser-motion · Filip + Claude
- Písmená pri kurzore už nemenia `font-weight` (každá zmena znamenala nové rozloženie celého nadpisu, v Safari trhané),
  ale dostanú jemný obrys vo vlastnej farbe (`-webkit-text-stroke`): len prekreslenie, žiadny layout, nadpis sa nikdy nezalomí inak.
- Odstránené vynútené prepočty štýlov: `quickTo` na `.hero__body` pri každom pohybe myši čítal štýly (122× za 2 s),
  nahradený vlastnou slučkou, ktorá len zapisuje; rozmery hera a tlačidiel sa merajú len pri zmene okna alebo vstupe myši.
- Opakované CSS animácie (radar v mape, žiara v registrácii) sa pozastavia, keď je sekcia mimo obrazovky.

### 2026-10-05 · hero: logo intro späť, nadpis po slovách, bez kurzívy · dev/teaser-motion · Filip + Claude
- Úvod s kreslením loga P6 a počítadlom je späť (prvá návšteva v session), po ňom opona odhalí WebGL hero.
- Nadpis sa skladá slovo po slove: písmená vystúpia z rozmazania s medenou žiarou, ktorá vychladne do finálnej farby,
  posledné slovo príde po krátkej pauze s druhým zábleskom.
- Všetka kurzíva je regular (`h1 em`, `h2 em`, `.steps__n` v `teaser.css`), font aj farba bez zmeny. Pozor: regular je širší,
  na 1440 px sa nadpis v hero láme do troch riadkov.
- Logo P6 v mape bolo posunuté hore doľava (vnorené SVG malo viewBox symbolu, `<use>` ho posunul o 100 jednotiek), teraz je v strede kruhu a o niečo menšie.
- Krúžok kurzora nad tlačidlami a odkazmi zmizne, žiadna škvrna cez text tlačidla.

### 2026-10-04 · WebGL hero: oprava artefaktov · dev/teaser-motion · Filip + Claude
- Filip videl v Safari čierne šmuhy na konári vpravo hore a svetlé obrysy pri hranách domu. Príčina: posun pixelov
  sa odhadoval len niekoľkými iteráciami a rozmazaná hĺbková mapa dávala hranám medzihodnotu.
- `hero-gl.js` teraz hľadá pre každý pixel prvý povrch pozdĺž lúča (parallax occlusion mapping, 16 krokov + 5 krokov
  spresnenia), takže bližší objekt vždy vyhrá a hrany ostanú celé. Hĺbkové mapy (`?v=2`) majú ostré hrany a popredie mierne rozšírené.
  Pohyb kamery je o tretinu menší, plátno max 1,5× (zdroj má 2200 px). GPU čas 0,5 ms na snímku.

### 2026-10-04 · hero vo WebGL (2.5D z vizualizácie) · dev/teaser-motion · Filip + Claude
- Stále len lokálna vetva, bez PR. Hero obrázok kreslí nový `assets/js/hero-gl.js` (vlastný WebGL, žiadna knižnica):
  z architektovej vizualizácie je pomocou hĺbkovej mapy (`assets/img/hero-depth-1100.webp`, `hero-tall-depth-600.webp`,
  odhad Depth Anything 3 cez Magnific, blízko = biela) jemná 3D parallaxa na myš, na Androide náklon telefónu,
  pri scrolle priblíženie s hĺbkou ostrosti a pri načítaní svetlo, ktoré prejde od oblohy po ulicu. Do obrázka sa nič nepridáva, len sa hýbe.
- Starý úvod s logom P6 je preč, úvodom je samotný hero. Písmená nadpisu pri kurzore pribrali na váhe (Newsreader je variabilný font),
  riadok sa nikdy nezalomí inak.
- Bez WebGL (alebo keď sa nenačíta do 1,6 s) ostáva bežný `<img>` ako doteraz; `prefers-reduced-motion` = pôvodná stránka.
  Kreslí sa len keď je hero na obrazovke a karta je viditeľná.

### 2026-10-02 · motion dizajn pre teaser (len dev, nie je v main) · dev/teaser-motion · Filip + Claude
- **Vlad, toto je tvoja strana (teaser), preto zatiaľ len lokálna vetva, bez PR a bez merge.** Filip si to pozrie, potom sa dohodneme.
- Nová vrstva pohybu, ktorá sa pridáva navrch a nemení text ani tvrdenia: `assets/css/motion.css`, `assets/js/motion-boot.js` (v `<head>`),
  `assets/js/motion.js` (pred `teaser.js`, preberá `.reveal`). Knižnice sú lokálne v `assets/vendor/` (GSAP 3.15 so ScrollTrigger,
  SplitText, DrawSVG, MotionPath, štandardná bezplatná licencia GSAP), takže CSP sa nemení. Scroll je zámerne natívny
  (bez Lenis a podobných): JS scroller beží v Safari len na 60 fps a na 120 Hz displeji pôsobil trhane. Z rovnakého dôvodu
  nie je zrnitý filter cez celú stránku ani orezávanie celých sekcií pri scrolle.
- Čo robí: nadpisy po písmenách a riadkoch, hero s parallaxou,
  obrázky sa otvárajú pri scrolle, na desktope sa sekcia Lokalita pri scrolle zastaví a zoznam vzdialeností postupne rozsvieti miesta na mape
  s trasami (na mobile sa prepína sám), ikony výhod sa kreslia, kroky spája medená linka, v registrácii sa kreslí veľké P6.
- `index.html`: 1 link na CSS, 1 skript v `<head>`, 6 skriptov pred `teaser.js`, `prefers-reduced-motion` = stránka
  presne ako doteraz. Ak `motion.js` nenabehne do 4 s, stránka sa vráti do pôvodného stavu.
- Po prepnutí jazyka sa text delí nanovo z čerstvého HTML z `i18n.js` (overené SK, EN, DE). Formulár, tracking a sticky CTA nedotknuté.

### 2026-10-02 · nové pôdorysy bytov E a H · feat/plans-e-h-refresh · Filip + Claude
- `flat-1np-E.webp`, `flat-25np-E.webp`, `flat-25np-H.webp` nahradené novými rendermi od Filipa. **1.H zámerne
  nezmenený**, má iný pôdorys. Spracované rovnako ako `import_renders.py` (pozadie, trim, max 1500 px, WebP q86):
  rozmery takmer zhodné s pôvodnými a orientácia rovnaká, takže kompas na detaile bytu sedí.
- Prepečených 9 PDF (1E až 5E, 2H až 5H). `P6-byt-1H.pdf` nezmenený.
- Plochy sedia s `data.js` (H 69,9 + 18,3 m², E 30,1 + 8,7 m²), `data.js` sa nemenil.
- Pôdorys E má všetky tri miestnosti: E.1 6,3 + E.2 4,1 + E.3 19,7 = 30,1 m² (sedí s `data.js`).
- Zdrojové PNG pre `import_renders.py` (`~/Downloads/P6 Floor Plans/`) už neexistujú, takže skript sa nedá spustiť
  a nové súbory neprepíše.

### 2026-09-23 · GA4 doplnené, tracking je tým kompletný · feat/ga4-id · Filip + Claude
- `assets/js/config.js`: `tracking.ga4` = `G-4683MB2PDY`. Nová Analytics property „P6 bytyp6.sk“
  (účet Byty Prievozska6 s.r.o.), web stream `bytyp6.sk`, enhanced measurement zapnuté.
  Voliteľné data sharing s Googlom vypnuté, Google signals nezapíname.
- **Snippet z Google sme zámerne nevkladali do stránky.** `consent.js` načíta Google tag sám
  až po súhlase s analytikou. Vloženie snippetu do `<head>` by meralo dvakrát a obišlo súhlas.
- Týmto sú vyplnené všetky štyri tracking ID. Cookie lišta sa zobrazuje už od 22.9.
- **Vlad, toto je pre teba:** v tvojej poznámke z 22.9. stojí, že „GA4 rows stay hidden until `tracking.ga4` is set".
  Teraz nastavené je, takže `cookies.html` a `ochrana-osobnych-udajov.html` treba znova prepiecť
  (`teaser-build/bake_config.py`), aby statické HTML uvádzalo aj `_ga` a `_ga_*` a Google ako príjemcu
  analytických dát. V prehliadači sa to zobrazuje správne už teraz, ide o verziu pre crawlery a bez JS.
- Pripomienka: v Analytics ešte prepnúť data retention z 2 na 14 mesiacov (Admin > Data settings),
  inak sa strácajú historické porovnania.

### 2026-09-22 · legal pages re-baked for the new tracking ids · legal/rebake-tracking · Vlad + Claude
- Reply to Filip's note on PR #10: `teaser-build/bake_config.py` run against the new `config.js`. `cookies.html` now lists the Google Ads
  (`_gcl_au`, `IDE`, `test_cookie`) and Meta (`_fbp`, `_fbc`) cookies in all four languages and drops the "no analytics or marketing
  cookies" sentence; `ochrana-osobnych-udajov.html` shows Google and Meta as recipients. Browsers already did this at runtime, the static
  HTML (crawlers, no-JS) now says the same. No wording changed. GA4 rows stay hidden until `tracking.ga4` is set.
- Agreed with the decision to keep enhanced conversions off: the current consent covers contact about the project, not handing hashed
  e-mails to Google or Meta. Same rule for Meta: no customer lists, no Conversions API with personal data.

### 2026-09-22 · wider facade picture in "O projekte" · img/facade-proportions · Vlad + Claude
- Vlad asked for the orthogonal facade render to be widened by 10 to 15 %, to match the street visualisation. Measured instead of guessed:
  the street view, rectified from its two vanishing points, gives the facade a width to height ratio of 2.20 (and its end wall to street
  wall ratio comes out at 0.32, the architect's plan says 0.321, so it is a trustworthy reference); the orthogonal render had 1.95.
  So the picture is now **13 % wider**: `assets/img/p6-fasada-1157.webp` (1157 x 1024) replaces `p6-fasada-1024.webp` (deleted, it was
  used only here). The cars were put back with their original proportions, only the building, trees and road are stretched.
- `index.html` points to the new file, `width`/`height` updated. The frame crops with `object-fit: cover`; the whole building stays in view
  on desktop and phone (checked).
- The official site's `p6-dom-*.webp` has the same narrow proportions (same design, bays about 1.5 x the storey height). Not touched:
  widening it would move every storey band in `floors.js`, which are measured in that picture's pixels.

### 2026-09-22 · Meta Pixel + Google Ads konverzia doplnené, cookie lišta sa tým zapína · feat/meta-pixel-id · Filip + Claude
- `assets/js/config.js`: `tracking.metaPixel` = `1799799647800061` (dataset „P6 bytyp6.sk“, Events Manager,
  business P6 Byty). Zvyšné tri ID (`ga4`, `googleAds`, `googleAdsLeadLabel`) sú stále prázdne.
- `tracking.googleAds` = `AW-18465429250`, `tracking.googleAdsLeadLabel` = `FkOUCNWQmoEdEIKugOVE`.
  Konverzná akcia „Registrácia P6“ v účte Byty Prievozska6 s.r.o. (142-372-4150): kategória Submit lead form,
  primárna pre bidding, počítanie One, hodnota 1 EUR, okno 90 dní. **Enhanced conversions sme zámerne nezapli**:
  posielali by sa Googlu hashované e-maily záujemcov a nevieme, či to súčasné znenie súhlasu a zásad pokrýva.
  Ak to chceš zapnúť, najprv prosím over právny text. `ga4` zostáva prázdne, GA4 property zatiaľ neexistuje.
- **Dôsledok, o ktorom musíš vedieť:** `cookieBanner: 'auto'` a `consent.js` berie `hasTools` z toho, či je
  vyplnené aspoň jedno tracking ID. Doteraz nebolo žiadne, takže lišta sa nezobrazovala. Od tohto merge sa
  **cookie lišta na bytyp6.sk zobrazuje všetkým návštevníkom**. Ak sa tým mení text cookie stránky, prepeč
  právne stránky na svojej strane.
- Kód sa nemenil: pixel načítava `consent.js` až po súhlase s marketingom (PageView), `teaser.js` posiela
  `Lead` po odoslaní registrácie. CSP už `connect.facebook.net` aj `www.facebook.com` povoľuje.
- Kampane sa pripravujú cez oficiálny Meta Ads MCP a vytvárajú sa v stave PAUSED. ID reklamných účtov do tohto
  repa nepatria (je verejné), sú v interných podkladoch.

### 2026-09-21 · only public files are deployed · ci/publish-only-public · Vlad + Claude
- Vlad decided the open point from PR #1's heads-up: Pages now deploys through `.github/workflows/pages.yml` (repository setting switched from
  "deploy from branch" to "GitHub Actions"). `_build/` with the architect's drawings, all `*.md` (this file, the READMEs), scripts and design
  sources are no longer downloadable from bytyp6.sk. Everything else is published exactly as before, same URLs.
- The workflow has a guard: it fails, and the previous deployment stays online, if a page production depends on is missing, if fewer than
  44 apartment PDFs are there, or if an internal file kind would be published. If a deploy fails, look at *Actions* first.
- For Filip's side nothing changes in how you work: branch, PR, merge to `main`, about a minute later it is live. If you add a new kind of
  internal file (e.g. `.xlsx` working sheets), add it to the exclude list in the workflow in the same PR.

### 2026-09-21 · legal links, local fonts, shared cookie banner, neutral contact page · feat/p6-site-legal-fonts-consent · Vlad + Claude
- At Vlad's request his side closed D3, D4, D5 and the contact-page part of E inside `web/p6-site/`.
- **D3:** footer column "Právne informácie" with the four root legal pages and "Nastavenia cookies" (`data-cookie-settings`).
- **D4:** Google Fonts are gone from every page and from the PDF template; Inter is served from `web/p6-site/assets/fonts/` (`@font-face` in
  `site.css`, same files as the teaser). The official site now makes no third-party request except the CRM availability feed.
- **D5:** every page loads the domain's `/assets/js/config.js` + `/assets/js/consent.js` through `scripts()`. Root change that made this possible:
  `consent.js` no longer needs the teaser's `i18n.js` or `teaser.css`: the banner texts (4 languages) moved into it, its styles into the new
  `/assets/css/consent.css`. No banner shows today because no tracking id is set. Root asset versions: `consent.js?v=4`, `i18n.js?v=16`, `teaser.css?v=15`.
- **Contact page:** removed opening hours, "vzorové materiály" and the answer "do jedného pracovného dňa"; nobody confirmed them. The thank-you
  now says a confirmation e-mail was sent (it is). `floorplan.js` comment no longer mentions the skeleton.
- `ASSET_V` 66 → 67, pages rebuilt, PDFs not rebuilt (next PDF build no longer needs the network for Inter).
- Checked in a browser: no third-party requests, Inter loaded locally, footer links resolve, banner with a simulated tracking id on both sites
  (Slovak on the official site; sk/en/de/uk on the teaser; reject loads nothing, accept loads the Google tag, footer link reopens settings).
- Still open on the official site: gallery images are AI stand-ins (E), `PREVIEW = False` last (F).

### 2026-09-21 · the contact form works: e-mail, confirmation, CRM · feat/p6-site-forms · Vlad + Claude
- At Vlad's request his side wired the official site's form (D1). Until now it showed "ďakujeme" and **sent nothing**; every enquiry was lost.
- New `assets/js/forms.js` (contact page only; `initForms` left `site.js`): Web3Forms → e-mail to info@bytyp6.sk, then the n8n webhook from the
  domain's `/assets/js/config.js` → confirmation e-mail to the visitor and the lead in the CRM **with the flat attached** (`?byt=4.C` from a
  flat's detail page, or what the visitor types, `2,a` → `2.A`; free text stays in the e-mail only). Same bot protection as the teaser.
- Form markup changed in `_build/build_pages.py`: two consents as on the teaser (contact mandatory, news optional) linking to the root legal
  pages, honeypot, error line, `maxlength`s, placeholder `4.C` instead of `4.03`, and the room select lost "4-izbový" and "5 a viac izieb"
  (the house has 1 to 3 rooms). `ASSET_V` 65 → 66, pages rebuilt. D2 is thereby done for this form; D3 (footer links), D4 (fonts), D5 (cookie bar) stay open.
- Checked in a browser with Web3Forms, n8n and the CRM mocked: payloads, prefill, no consent, bad e-mail, too fast, honeypot, scripted
  submit, links, delivery failure. Then one real enquiry on the live site (see the PR).
- Not touched, but worth a look by Filip's side: the contact page still promises "Otváracie hodiny 9:00 až 18:00", "vzorové materiály" and
  an answer "do jedného pracovného dňa". Nobody has confirmed those.

### 2026-09-21 · availability comes live from the CRM · feat/live-availability · Vlad + Claude
- At Vlad's request his side made this change inside `web/p6-site/`. New `assets/js/availability.js` (loaded right after `data.js`) reads the
  CRM feed; `site.js`, `floors.js` and the home page's featured block now start through `whenAvailabilityKnown()`. `SHOW_STATUS` became a `let`
  that the feed switches on, plus a new `SHOW_COUNTS`; counters stay hidden while any flat is still "Pripravujeme". Legend got a fourth entry.
- **Nothing changes on the site today:** the CRM has published no flat, so the feed is empty and everything reads "Pripravujeme" as before.
  It switches itself on when Vlad publishes the first flats in the CRM. Do not flip the flags by hand any more.
- `_build/plans/gendata.py` did not know `SHOW_STATUS` at all (it had been added to `data.js` by hand), so a regenerated `data.js` would have
  dropped it. The generator now writes the same block as `data.js`. `ASSET_V` 64 → 65, pages rebuilt; PDFs not rebuilt (their content is unchanged).
- Checked in a browser against a mocked feed: empty feed, three published flats (status, price, filter, detail pages), all 44 published
  (counters appear), feed failing and feed hanging (neutral after 2.5 s), no script errors.
- CRM side, for information: a flat has "Zverejniť na webe" and "Zverejniť aj cenu" switches and the enquiry field `byt` is accepted by the CRM.

### 2026-09-21 · source of truth section · docs/source-of-truth · Vlad + Claude
- Added **Source of truth** above: verified identity (controller, processor), what may and may not be said publicly, the contract for forms
  (D1) and for the availability feed, which root files production depends on, and that the legal pages are generated and must not be hand-edited.
- For D2, D3, D5: **link to the root legal pages and load the root `config.js` / `consent.js`**; do not copy them into `web/p6-site/`. For D4 use `/assets/fonts/`.
- For D1 send the flat as `byt` (`4.C`). Vlad's side is adding it to n8n and the CRM; until then the field is ignored and harmless.
- Earlier today, before the PR rule, Vlad's side pushed two commits straight to `main`: `6b377cf` (operator corrected to Byty Prievozska6 s.r.o.
  in `config.js` and all legal pages, documents effective 21. 9. 2026) and `73c12cf` (processor named). From now on branches and PRs only.
- Reminder: everything written here is public (see the first lines of *Source of truth*).

### 2026-09-21 · dev notes rule · chore/claude-devnotes · Filip + Claude
- Added this file. From now on: read the notes before editing, add an entry
  with every commit. Same rule for both sides.

### 2026-09-21 · short preview link · PR #3 · Filip + Claude
- `/nahlad/` redirects to `/web/p6-site/`, so the official site can be shared
  while it sits beside the teaser. noindex. **Delete it at go-live**, when the
  official site takes the domain root.

### 2026-09-21 · etapa 2: unconfirmed claims removed · PR #2 · Filip + Claude
- Worked through Vlad's `ETAPA2-ZMENY-PRE-KOLEGU.md`, sections A, B, C and E.
- **Štandard section is off** (`SHOW_STANDARD = False`): underfloor heating was
  invented (the house has radiators), and glazing, tiling, floors, chip entry
  and EV charging are unconfirmed. Fitness is gone everywhere. No parking count
  anywhere. Cellar sizes left `PARAMS`. The disclaimer matches the teaser and
  the "reconstructed skeleton" sentence also left the public `data.js`.
- **Identity**: bytyp6.sk, info@bytyp6.sk, the invented phone number removed
  everywhere including the PDFs, operator named in the footer and every PDF.
- **Availability hidden** (`SHOW_STATUS = false`): the sale runs in stages, so
  the site must not claim all 44 are free nor show which go first. Flip it back
  when the CRM feeds status (`GET /api/public/units`).
- All 44 PDFs regenerated. Still open from that document: the contact form
  sends nothing (D1), legal pages, consent and cookie bar to come over from the
  teaser (D2, D3, D5), Inter to self-host (D4), gallery is AI stand-ins (E),
  `PREVIEW = False` last (F).

### 2026-09-21 · the official site moved in · PR #1 · Filip + Claude
- `TheBiceps/rezidencia-aurora` imported to `web/p6-site/` with `git subtree`,
  so its 28 commits of history came with it. That repo is now private and its
  GitHub Pages is switched off; this repo is the only source of truth.
- The page builder derives its own location, so the folder can be renamed or
  moved without touching the script.
- **Heads-up:** Pages serves the whole repo, so `web/p6-site/_build/` is public
  too — including the architect's source drawings in `_build/plans/src/`. If
  that should not be downloadable, Pages has to publish a filtered folder
  through an Actions workflow instead of the branch.

### 2026-09-21 · privacy policy: processor named · 73c12cf · Vlad
- Named the processor with access to the data (BIO - SERV, a.s., avatarAI) in
  the privacy policy. Logged here so the other side knows it landed.
