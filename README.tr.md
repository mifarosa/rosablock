# Rosablock

React Native (Expo) ile yapılmış, iOS ve Android için sakin, nostaljik bir blok bulmaca. Göz yormayan yumuşak renkler, "tatlı" sentezlenmiş sesler ve tamamen çevrimdışı çalışan bir oyun.

[English](README.md)

## Özellikler

- **Altı mod**
  - **Maraton**: klasik, 15 seviye; satır temizledikçe hız artar; 150 satırda biter.
  - **Sprint**: 40 satırı en kısa sürede temizle (süre tutulur).
  - **Huzur**: hızlanma yok, kendi hızında oyna; tahta dolunca biter.
  - **Ultra**: 2 dakikada olabildiğince çok puan topla.
  - **Şenlik**: üst üste 2 parçayla satır temizlersen sıradaki parça bir bomba olur (indiği yerde 3×3 alanı siler); 4 satır temizlersen zaman 10 saniye yavaşlar.
  - **Kazı**: tahta çöp satırlarla başlar (zorluğa göre 6, 10 ya da 14); hepsini en kısa sürede temizle.
- **İki oynama biçimi**
  - **Tuşsuz** (tam ekran): dokun = döndür, yana kaydır = hareket, basılı tut = hızlanarak in, aşağı fiske = çat diye indir.
  - **Tuşlar**: durum kutusunun yanında kompakt 2x2 tuş kümesi, tek başparmakla oynamak için; küçük ⇄ tuşu tarafları değiştirir.
- **Klasik düşen blok kuralları**: duvar itmeli SRS döndürme, 7'li torba, sıradaki üç parçanın gösterilmesi, gölge parça, parça tutma (parça başına bir kez), seviyeye göre yerçekimi ve kilit gecikmesi (yere değen parçayı kaydırıp döndürmek için yarım saniye).
- **Puanlama**: satır x seviye, kombo, arka arkaya 4 satır (x1,5) ve mükemmel temizlik bonusu; her biri için ekranda yazı çıkar.
- **His**: dolan satırlar çökmeden önce parlar, 3-4 satırda tahta sarsılır, titreşim satır sayısına göre güçlenir, oyun bitince tahtayı bir sis kaplar.
- **Otomatik kayıt ve devam**: her modun kendi kaydı var; kayıtlı modu seçince "Devam Et / Yeni Başla" sorulur, devam edilen oyun 3-2-1 geri sayımla başlar.
- Her mod için **en iyiler** (Sprint'te en iyi süre).
- **Diller**: İngilizce ve Türkçe (telefonun dilini izler, Ayarlar'dan değiştirilir).
- **Erişilebilirlik**: Ayarlar'da renk körlüğüne uygun parça renkleri (Okabe-Ito tabanlı).
- **Nasıl oynanır**: ilk açılışta kendiliğinden açılır, sonra da hep bir dokunuş uzakta (ana menü ve duraklatma menüsü).
- **Temalar**: Gül, Lavanta ve Nane; son ikisinde yumuşak vektörel arka planlar (lavanta başakları, nane dalları).
- **Ses**: yumuşak marimba/çıngırak tınılı efektler ve sakin bir müzik döngüsü; hepsi bir betikle sentezlenir (hazır örnek yok). Efektlerin ve müziğin ayrı anahtarı var; telefonun sessiz düğmesine uyulur.
- **Reklam**: ödüllü reklam, oyun bittikten sonra oyuna bir kez devam ettirir (üstteki 10 satır silinir); oyunlar arasında, rahatsız etmeyecek şekilde seyreltilmiş bir geçiş reklamı çıkabilir. Yasanın istediği yerlerde onay sorulur.

## Teknoloji

- Expo SDK 58, React Native 0.88, React 19, TypeScript (katı)
- `@react-native-async-storage/async-storage`: en iyiler, ayarlar, kayıtlı oyunlar
- `expo-audio`, `expo-haptics`, `react-native-svg`, `react-native-safe-area-context`
- `react-native-google-mobile-ads`: AdMob (ödüllü ve geçiş) ve UMP onayı

Oyun ağ istemez, yalnızca reklamlar ister.

## Başlarken

```bash
npm install
npm run typecheck      # katı TypeScript kontrolü
npm test               # oyun motoru, kayıtlı oyunlar ve reklam sıklığı (vitest)
npx expo start         # geliştirme sunucusu
```

Uygulamanın bir kısmı yerel (native) kod içerir (reklam, ses, titreşim, SVG). Referans olarak geliştirme ya da TestFlight build'i kullanılır; yerel modülü bulunmayan özellikler (reklam, ses) çökmek yerine atlanır.

Sesleri ve müziği yeniden üretmek için (müzik için `ffmpeg` gerekir):

```bash
node scripts/makeSounds.mjs
```

## Proje yapısı

```
App.tsx                  giriş noktası: sağlayıcılar ve ekran yönlendirme
src/
  ads/                   AdMob: ödüllü, geçiş, sıklık, onay
  app/AppContext.tsx     tüm uygulama için ayarlar, tema ve çeviriler
  components/            Board, Controls, GestureArea, ScoreBoard, Dialog, ThemeBackground ...
  constants/             tetromino'lar (SRS şekilleri ve itmeler), modlar, temalar, vektörel arka planlar
  game/engine.ts         oyun motoru: saf fonksiyonlar, React yok (tests/ altında test edilir)
  hooks/useTetris.ts     motoru çalıştıran React hook'u (saat, yerçekimi, uygulama durumu)
  i18n/strings.ts        İngilizce ve Türkçe metinler
  screens/               Ana menü, Oyun, Ayarlar
  settings/              ayar modeli, varsayılanlar ve saklama
  utils/                 kayıtlar, depolama, titreşim, ses, jest takibi, biçimlendirme
scripts/makeSounds.mjs   sesleri ve müziği sentezler
```

`src/game/engine.ts` içindeki motor, değişmez bir `GameState` üzerinde çalışan düz fonksiyonlardır (çarpışma, itmeli döndürme, satır temizleme, puanlama, tutma, reklamla devam); zamanlayıcıları ince bir hook yönetir.

## Web sürümü

Aynı kod tarayıcıda da çalışır: https://mifarosa.com/rosablock/. Telefona ya da bilgisayara uygulama gibi kurulabilir (PWA) ve çevrimdışı oynanır. **Reklam yoktur**: Metro, `src/ads/` içindeki AdMob dosyaları yerine `*.web.ts` dosyalarını alır; oyun başına bir kez devam etmek ücretsizdir. Bilgisayarda klavye kontrolü (`src/hooks/useGameKeys.web.ts`) ve yeterince büyük pencerede üst menülü, tahtanın yanında panelli ayrı bir düzen vardır (`src/hooks/useWideLayout.web.ts`).

```bash
npm run web                                      # geliştirme sunucusu
npm run build:web                                # üretim çıktısı dist/web içine
npm run build:web -- ../mifarosa.github.io/public  # derle ve site deposuna kopyala
```

Sayfa, manifest ve ikonlar `public/` içinde, service worker `web/sw.js` dosyasındadır. Web paketine reklam kodu girerse derleme hata verir.

## Yayın

Build'ler GitHub üzerinde (`.github/workflows/ios-build.yml`) EAS ile alınır. Kurulum, TestFlight ve reklam kontrol listesi için [RELEASE.md](RELEASE.md) dosyasına bakın.

Gerçek reklamlar yalnızca `store` EAS build profilinde açıktır (`EXPO_PUBLIC_ADS_LIVE` ayarlar); diğer tüm build'ler Google'ın test reklamlarını gösterir. App Store gönderim paketi (metinler, gizlilik cevapları, kontrol listesi) [STORE.md](STORE.md) içindedir.
