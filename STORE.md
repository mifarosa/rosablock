# Rosablock: App Store submission kit

Everything to paste into App Store Connect, and what to check before pressing "Add for Review".
Limits are Apple's; every text below was checked against them.

## 1. App information

| Field | Value |
| --- | --- |
| Name | Rosablock |
| Bundle ID | com.mifarosa.rosablock |
| SKU | rosablock |
| Primary category | Games, subcategory **Puzzle** (secondary: Games / Casual) |
| Price | Free (contains ads) |
| Age rating | **4+** (answer *None* to every question in the questionnaire) |
| Copyright | © 2026 Mifarosa |
| Privacy Policy URL | https://mifarosa.com/rosablock/privacy.html |
| Support URL | https://mifarosa.com/rosablock/support.html |
| Marketing URL | https://mifarosa.com/rosablock/ (optional) |
| Languages | English (primary), Turkish |
| Version / What's New | 1.0.0 / "First release." (TR: "İlk sürüm.") |

The privacy and support pages are in `docs/` and are published by the personal site
(section 6). The URLs must open before you submit.

## 2. Text: English (primary)

**Subtitle** (25/30)

Calm falling-block puzzle

**Promotional text** (106/170)

Six modes, three soft themes, one-handed play and gentle sounds. Play offline, relax and clear a few rows.

**Keywords** (93/100)

`block,puzzle,falling,blocks,calm,relax,offline,one hand,lines,combo,bomb,pastel,zen,dig,party`

**Description** (1497/4000)

Rosablock is a calm falling-block puzzle with soft colors that are easy on the eyes. Place the pieces, fill rows, clear them, and let the stack stay low.

SIX MODES
• Marathon: the classic climb through 15 levels.
• Sprint: clear 40 lines as fast as you can.
• Calm: no speed-ups, play at your own pace.
• Ultra: score as much as you can in 2 minutes.
• Party: two clearing pieces in a row make the next piece a bomb that clears a 3x3 area. Clear four rows to slow time down.
• Dig: dig through rows of junk blocks; pick Easy, Normal or Hard and chase your best time.

BUILT FOR ONE HAND
• Gestures: tap to rotate, swipe to move, hold to drop (it speeds up), flick down to drop at once.
• Buttons: a compact pad for one thumb, with a switch to put it on the left or the right.

PLAYS WELL
• Wall kicks, a half-second lock delay, hold piece, a preview of the next three pieces and a ghost piece.
• Combos, back-to-back bonuses and perfect clears, with pop-up text.
• Rows flash before they collapse, soft haptics, a haze when the game ends.

NICE TO LOOK AT AND LISTEN TO
• Three themes: Rose, Lavender and Mint, with soft vector backdrops.
• A colorblind-friendly color option.
• Gentle marimba-like sound effects and calm music (each can be switched off).

ALSO
• Works offline. Your best scores and saved games stay on your device.
• English and Turkish.
• A short how-to-play guide, always one tap away.

Rosablock is free and contains ads. After a game ends you can watch one ad to continue.

## 3. Text: Turkish

**Altyazı** (24/30)

Sakin blok bulmaca oyunu

**Tanıtım metni** (109/170)

Altı mod, üç yumuşak tema, tek elle oynama ve tatlı sesler. Çevrimdışı oyna, rahatla ve birkaç satır temizle.

**Anahtar kelimeler** (92/100)

`blok,bulmaca,sakin,rahat,çevrimdışı,tek el,satır,bomba,pastel,huzur,kombo,düşen,eğlence,kazı`

**Açıklama** (1522/4000)

Rosablock, göz yormayan yumuşak renklere sahip sakin bir düşen blok bulmacasıdır. Parçaları yerleştir, satırları doldur, temizle ve yığını alçak tut.

ALTI MOD
• Maraton: 15 seviyelik klasik tırmanış.
• Sprint: 40 satırı en kısa sürede temizle.
• Huzur: hızlanma yok, kendi hızında oyna.
• Ultra: 2 dakikada olabildiğince çok puan topla.
• Şenlik: üst üste 2 parçayla satır temizlersen sıradaki parça, 3×3 alanı silen bir bomba olur. 4 satır temizlersen zaman yavaşlar.
• Kazı: çöp bloklu satırları kaz; Kolay, Normal ya da Zor'u seç ve en iyi süreni kovala.

TEK ELLE OYNAMAYA GÖRE
• Tuşsuz: dokun = döndür, kaydır = yana, basılı tut = aşağı (hızlanır), aşağı fiske = çat diye indir.
• Tuşlar: tek başparmağa göre kompakt bir tuş kümesi, sola ya da sağa alınabilir.

İYİ OYNANIR
• Duvar itmesi, yarım saniyelik kilit gecikmesi, parça tutma, sıradaki üç parçanın önizlemesi ve gölge parça.
• Kombo, arka arkaya bonusu ve mükemmel temizlik; her biri için ekranda yazı.
• Satırlar çökmeden önce parlar, yumuşak titreşim, oyun bitince tahtayı bir sis kaplar.

GÖZE VE KULAĞA HOŞ
• Üç tema: Gül, Lavanta ve Nane; arkada yumuşak vektörel çizimler.
• Renk körlüğüne uygun renk seçeneği.
• Marimba tınılı yumuşak ses efektleri ve sakin müzik (ikisi de kapatılabilir).

AYRICA
• Çevrimdışı çalışır. En iyi skorların ve kayıtlı oyunların cihazında kalır.
• Türkçe ve İngilizce.
• Her an bir dokunuş uzakta kısa bir nasıl oynanır rehberi.

Rosablock ücretsizdir ve reklam içerir. Oyun bitince bir reklam izleyerek devam edebilirsin.

Do not put "Tetris" (a registered trademark) in the name, subtitle, keywords or description, and do
not name competitor apps. The texts above avoid it on purpose.

## 4. App Privacy ("nutrition label")

The game itself collects nothing; Google AdMob (the ads) does. Answer in App Store Connect ->
App Privacy, and **check Google's current "App Store privacy details" guidance for AdMob** (it
changes over time) before you publish:

- **Data collected**: Identifiers -> *Device ID*; Usage Data -> *Product Interaction* and
  *Advertising Data*; Diagnostics -> *Crash/Performance Data* (as Google lists for AdMob).
- **Purpose**: *Third-Party Advertising* (and *Analytics* where Google's list says so).
- **Linked to the user**: Google's guidance applies; the app has no accounts and sends no user
  data of its own.
- **Tracking**: the app requests non-personalized ads only and shows no App Tracking Transparency
  prompt. If you later turn on personalized ads, add the ATT prompt and answer "Yes" to tracking.
- The app's own data (best scores, settings, saved games) stays on the device and is not collected.

## 5. App Review information

- **Sign-in**: none required (there are no accounts).
- **Questions asked while submitting** (answers for this app):
  - *Content rights* ("does your app contain, show or access third-party content?"): **No**.
  - *Advertising Identifier (IDFA)*, if the form asks: **Yes, to serve advertisements within the app**
    (Google AdMob uses it). The app shows no App Tracking Transparency prompt and requests
    non-personalized ads only. Do not tick "attribute installs" or "attribute actions".
  - *Export compliance*: the app already declares that it uses no non-exempt encryption.
  - *Release*: choose **Manually release** so you can check everything once approved.
- **Contact**: your name, phone and e-mail (only Apple sees them).
- **Notes for the reviewer** (paste):

> Rosablock is an offline block puzzle game; no sign-in is needed. Tap any mode on the home screen
> to play. Ads are shown with Google AdMob: after a game ends the player may choose to watch one
> rewarded ad to continue (it is always optional and clearly labeled), and a full-screen ad may
> appear when a new game starts, at most every second game and not sooner than 2.5 minutes after
> the previous ad. In the EEA/UK a Google consent form (UMP) is shown first. The settings screen
> links to the privacy policy and a support page.

## 6. The privacy and support pages (the site)

The pages are served by the personal site (repository `mifarosa/mifarosa.github.io`, Astro, deployed
to mifarosa.com by its own workflow) from `public/rosablock/`:

- https://mifarosa.com/rosablock/privacy.html
- https://mifarosa.com/rosablock/support.html
- https://mifarosa.com/rosablock/ (small landing page)

`docs/` in this repository is the source of those files. After changing them, copy
`docs/privacy.html`, `docs/support.html` and `docs/index.html` into `public/rosablock/` of the site
repository and merge. The addresses are in `src/constants/links.ts` (`PRIVACY_URL`, `SUPPORT_URL`).
Open both URLs in a browser before you submit.

## 7. Screenshots and app preview

The app is iPhone-only (`supportsTablet: false`), so only iPhone media is needed.

### Screenshots

Taken from the TestFlight build on a real iPhone, status bar cropped, a caption added on top.
Accepted sizes (portrait):

| Slot | Size |
| --- | --- |
| 6.9" | 1320 x 2868 or 1290 x 2796 |
| 6.5" | 1284 x 2778 |
| 6.1" / 6.3" | 1206 x 2622 or 1179 x 2556 |

Order and captions:

| # | English | Turkish |
| --- | --- | --- |
| 1 | Six modes, one calm game (home screen) | Altı mod, tek sakin oyun |
| 2 | A calm falling-block puzzle (Rose, Calm) | Sakin bir blok bulmaca |
| 3 | - | Kombo yap, bonus kazan (DOUBLE pop-up) |
| 4 | Party: bombs clear a 3x3 area | Şenlik: bomba 3x3 alanı temizler |
| 5 | Dig through the junk rows | Kazı: çöp satırları kazarak in |
| 6 | Play one-handed: gestures or buttons | Tek elle oyna: hareket ya da tuş |
| 7 | Rose, Lavender or Mint (Lavender, Calm) | Gül, Lavanta ya da Nane |
| 8 | Beat your best scores (Best list) | Rekorlarını geliştir |
| 9 | Colorblind colors and more (Settings) | Renk körlüğü modu ve fazlası |
| 10 | Learn it in a minute (How to play) | Bir dakikada öğren |

Do not add text that promises features the app does not have.

### App preview (video, optional)

15 to 30 seconds, portrait **886 x 1920**, real app screens only (no home screen, hands or device
frame). Record with the iPhone screen recorder, Do Not Disturb on. Record the **first game after
launching the app** and do not end a game, so no ad appears. Set the phone language to English for
the English video and Turkish for the Turkish one.

1. 0-3 s: the home screen with the mode list; tap Calm.
2. 3-12 s: Rose theme; swipe, tap to rotate, flick down. Clear two rows so they flash and DOUBLE pops up.
3. 12-18 s: Party; a bomb goes off.
4. 18-23 s: Settings; switch the theme to Lavender, then Mint, and back to the game.
5. 23-28 s: switch to the buttons layout and make a few moves.
6. Last 2 s: a piece falling on a clean board.

Sound is optional; if used, keep the game's own music on. The recording is then trimmed and scaled to
886 x 1920; the frame shown in the store (poster frame) should be a clear gameplay moment.

## 8. Build and submit

1. Make sure the privacy and support pages are live (section 6).
2. AdMob: the Privacy & messaging (GDPR) message exists and is assigned to Rosablock;
   `app-ads.txt` is on the developer website; the app is linked to its App Store page once live.
3. Actions -> **iOS build** -> Run workflow -> *profile* **store**, tick *submit*. The `store`
   profile is the only one that shows real ads; `production` (TestFlight tests) shows test ads.
4. When the build finishes processing, in App Store Connect choose it under the version, fill the
   export compliance answer if asked (the app sets "no non-exempt encryption"), and *Add for Review*.
5. Install the `store` build from TestFlight on your phone and look at a rewarded and a between-games
   ad once (real ads: **never tap them**). Then submit.

## 9. Pre-flight checklist

- [ ] Privacy and support pages open from the URLs above (they are live: the site deploy passed)
- [ ] https://mifarosa.com/app-ads.txt opens (site PR merged)
- [ ] AdMob consent message created; `app-ads.txt` published
- [ ] App Privacy answers saved; age rating questionnaire done (4+)
- [ ] Screenshots, subtitle, promo text, keywords, description in both languages
- [ ] Support URL, Privacy URL and Copyright filled in; price set to Free
- [ ] Build made with profile **store**, tested on a real iPhone
- [ ] Review notes pasted and contact details filled in
