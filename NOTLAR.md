# Oyun Yapım Notları

## 25.12.2026: v2.3 Sıralama, Kalıcı Zemin Alanları, İksir Efektleri & Görsel Kazan + PWA
- **Doğru fiziksel/mantıksal olay sıralaması (`hareketKilit`, `gecikmisFicilar`, `gecikmisOluler`):** Elementçi asa büyüsü veya fırlatma havadayken canavar hareketi ve patlayan fıçı sprite'ları bekletilir; mermi tam hedefe çarpar → fıçı patlar → ölen canavarlar düşer → kalanlar yürür.
- **Kalıcı zemin alanları (`zeminEfektleri` + `zeminGorseller`):** Zehirli Buhar tam 5×5 alana 5 tur kalıcı, dalgalanan yeşil sis yayar; Sıvı Ayaz 3×3 alana 4 tur parlayan kristal buz tabakası serer; Sıvı Ateş 3×3 alana 3 tur alev/kor bırakır. Süreleri dolunca aniden silinmek yerine yumuşakça sönüp dağılırlar.
- **Belirgin iksir içme efektleri:** Şifa İksiri zümrüt yeşil hale, 22 yükselen parıltı, kahraman parlaması ve `+CAN` yazısı; Öz İksiri elektrik camgöbeği hale, dönen elmas parıltılar ve `✦ ÖZ DOLDU!` yazısı tetikler.
- **Simya Kazanı yenilendi:** Formüller `Sonuç = Girdi + Girdi` şeklinde, her iksirde sağ alt köşe sembolü (`+`, `✦`, `▲`, `❄`, `☠`) görünür; sende olan malzeme sarı çerçeveli, eksik genel yuva karanlık silüet `?`, eksik belirli eşya grileştirilmiş simge olarak çizilir; üstüne basınca pop-up açmadan tek satırda adı görünür.
- **APK'sız telefon desteği (PWA):** `manifest.webmanifest` ve tam ekran mobil meta etiketleri eklendi.

---

## 25.12.2026: v2.2 Geri Bildirim + Aşama 6 (Köken Seçimi, Başarımlar, Koşu Geçmişi) Tamamlandı
- **Elementçi Asa & Avcı Yay Gerçek Atış Animasyonları:** Asa vuruşu kılıç savurma yerine `buyu` duruşuyla element renginde parlayan büyü küresi (`ates`, `buz`, `yildirim`, `golge`) ve iz parçacıkları fırlatır; Yay `nisan` duruşuyla ok atar; çarpışma anında efekt ve hasar tetiklenir.
- **Menzilli Fıçı Patlatma + Hover Alan Önizlemesi + Fıçıdan Dolaşma:** Elementçi/Avcı menzilden fıçılara doğrudan tıklayıp patlatabilir (`fici_vur`); fare fıçı üstüne gelince 3×3 patlama alanı canlı görünür; uzak kareye yürürken yol bulucu fıçıların etrafından dolaşır (kazara fıçıya vurmaz).
- **Katı Simya Kazanı & Tüccar + Büyük Ayrıntılı Çizim + Görsel Kazan Arayüzü:** `kazan` ve `tuccar` karelerinin üstüne çıkılamaz (`48×48` ayrıntılı piksel çizimi, `46×46` büyük yerleşim). Simya Kazanı penceresi çantandaki malzemeleri ve `[ikon] + [ikon] → [sonuç]` formüllerini yeşil/kırmızı stok sayacıyla anında gösterir.
- **PC Fare Takipli + Mobil Basılı-Tut-Sürükle-Bırak Nişan Alma:** PC'de nişan göstergesi ve alan önizlemesi canlı fareyi takip eder; mobilde parmağı sürükleyip bıraktığın kareye atar. CD veya Öz eksikse indikatör açılmaz, karakterin üstünde doğrudan uyarı yazar.
- **Gerçek Ok Tuzağı + Diz Çökerek Sökme Animasyonu & Sesi + Kapı Açma Sesi:** Taş baskı plakalı ok tuzağı (ve sökülmüş kırık hali), mekanik tık/yay sesi (`tuzak_sok`) ve kahramanın diz çöküp uğraşma animasyonu eklendi. Kapı açarken ahşap gıcırtı/mandal sesi (`kapi`) çalar.
- **Ağ Açıklaması & Gerçek Kök Mekaniği/Animasyonu:** Tüm tüketimliklerde `{a}`/`{b}` kaldırıldı; `Ağ` gerçek 3 tur `Kök` uygular (yürüyemez, yakındakine vurabilir), havada açılarak büyür ve düşmanın üstüne örülü halat ağı + köşe ağırlıkları çizilir.
- **Aşama 6 (Köken Seçimi + Başarımlar & Koşu Geçmişi):** 6 Köken (`İnsan`, `Cüce`, `Elf`, `Ork`, `Cin`, `Yarı Ölü`) ana ekrana eklendi; koşu geçmişi ve başarımlar `localStorage`'da kalıcı tutulur.

---

## 25.12.2026: v2.1 Geri Bildirim + Aşama 5 (Tüccar, Simya Kazanı, Efsunlar, Bölge Yadigârları) Tamamlandı
- **Sabit düzenli görsel Sınıf Seçimi:** Ana ekran üst hizalı ve sabit yükseklikli özet kutusuyla sınıf değiştirirken sıfır kayma yapar. Can & Öz çubukları karakter karesinin üstünde, `KUV/ÇEV/ZİH` (+ ana nitelik yıldızı) hemen altında; sınıf kutuları yalnızca görsel silah/ikon + sınıf adından oluşur.
- **`Yarasa` → `Goblin` sprite karışma hatası çözüldü:** Yeni koşu veya yeni kat başlarken tüm eski `canavarGorunum` önbelleği sıfırlanır ve her canavar `veriId` eşleşmesiyle denetlenir.
- **2-tıklı Hedefli Fırlatma / Spam (`nisanModu`):** Fırlatılabilir eşyaya veya menzilli beceriye 1. basışta otomatik en yakın hedef üzerinde nişangâh + alan önizlemesi açılır; haritada istediğin kareye dokunarak oraya atabilir ya da aynı eşyaya/tuşa 2. kez basıp otomatik hedefe hızlıca spamlayabilirsin.
- **Iska animasyonu:** Oyuncu saldırısı ıskalasa bile savurma animasyonu (`savur`), hafif ileri atılım, gri savurma yayı ve hava vınlaması sesi oynar.
- **Aşama 5 (Özel Odalar & Derinlik):** Nadir eşyalarda Efsunlar (`Alevli`, `Dondurucu`, `Zehirli`, `Vampir`, `Keskin`, `Nefesli`, `Şahin Gözlü` vb.), 2–3. katlarda **Tüccar Dükkanı**, her katta **Simya Kazanı** (4 tarif), ve bölge bosslarını yenince 3 seçenekli **Bölge Yadigârı** ödülü eklendi.

---

## 25.12.2026: v2.0 Geri Bildirim + Aşama 3 & 4 (6 Sınıf + 5 Bölge / 20 Kat) Tamamlandı
- **Eşya türüne özel toplama sesleri (`ses.ts`):** Altın sikke şıngırtısı (`esya_altin`), iksir/şişe cam tıkırtısı (`esya_sise`), hafif silah/hançer/yay çekişi (`esya_hafif`), ağır silah/zırh/kalkan/örs tok metalik sesi (`esya_agir`), kumaş/cüppe/azık hışırtısı (`esya_kumas`).
- **Canavar animasyonları + İsim + Yeşil/Kırmızı Can Barı + Uzun Basma Bilgi Kartı:**
  - Canavarlar yürürken zıplayıp yön değiştirir, saldırırken atılır (`goblin` saldırı pozu, `okçu` ok atış animasyonu), hasar yiyince tepki sarsıntısı ve kısa parlama verir.
  - Her canavarın üstünde **Adı** ve hemen altında **kırmızı arka plan üstünde yeşil can barı** (hasar aldıkça yeşil 0'a iner, altından kırmızı görünür) çizilir.
  - Canavara basılı tutma (330ms, gövde + baş alanı toleranslı) veya sağ tıklama bilgi kartını açar.
- **`Hamle` en sağda + PC'de `Shift` basılı tutma:** Savaş sol düğme sırası `Bekle | Siper | Teknik | Hamle`. Bilgisayarda `Shift` basılı tutulurken komşu kareye tıklamak veya `WASD/Ok` tuşuna basmak doğrudan `Hamle` yapar.
- **Zırh değişimi karakterde canlı görünür (`zirhKatmanUret`):** 22 karelik zırh/kol katmanı seçilen zırh ailesine (`agir` çelik, `orta` bronz zincir, `hafif` orman derisi, `cuppe` büyücü çiviti, `yok` keten tunik) göre piksel-piksel renklendirilir; hem haritada hem tüm portrelerde anında değişir.
- **Aşama 3 (6 Oynanabilir Sınıf + Sınıf Seçimi + 18 Dal Yetenek Ağacı):** Cengâver, Gölge, Avcı, Elementçi, Ölüçağıran, Rünkâr — ana ekrandan canlı portre önizlemesiyle seçilebilir; doğuştan pasifleri, başlangıç ekipmanları ve tüm sınıfların çekirdek aktif/pasif yetenekleri bağlandı.
- **Aşama 4 (5 Bölge · 20 Kat + Bölge Bossları):** Eski Mahzen (1–4, Balyoz) → Çürük Bataklık / Unutulmuş Kript (5–8) → Cüce Dökümhanesi (9–12) → Buz Mağaraları / Kor Derinlikleri (13–16) → Boşluk Tahtı (17–20, Boşluğun Efendisi → Zafer). Her bölgenin kendi zemin/duvar atmosferi, canavarları, 1–5 kademe ganimeti ve boss arenası eklendi.

---

## 25.12.2026: v1.2 Hareket, Efekt, Fırlatma ve Toplama İyileştirmeleri
- **Kesintisiz yürüyüş:** Basılan kapıya/kareye yürürken yalnızca görünür alanda gerçek bir düşman varsa 1 adım kısıtlaması devreye girer; aksi halde basılan yere kadar kesintisiz yürür ve düşman görünce ya da hasar alınca anında durur.
- **Canavarların odalar arası uçma hatası giderildi:** Siste veya görüş dışındaki canavarların ekran koordinatları her kare eşitlenir; kapı açılıp canavar görüşe girdiğinde eski konumundan uçarak gelmez, tam karesinde belirir.
- **Kahraman ve düşman ölçek dengesi:** Kahraman `0.66 → 0.78` büyütülerek yüzü, başlığı ve zırhı belirginleştirildi; düşmanlar orantılı büyütüldü (`Mahzen Haydutu 1.52`, `Balyoz 1.48`).
- **Piksel-sanatı fıçı yanık izi ve enkazı:** Düz yuvarlak elips kaldırıldı; düzensiz piksel kurum/kül öbekleri, kırık fıçı tahtaları, demir çember parçaları ve küçük kor pikselleri çiziliyor.
- **Eşya toplama hissi:** Eşya alınca parlak çınlama sesi (`esya`), eşya ikonunun kahramana doğru kavisle yükselmesi, ışıltı parçacıkları ve yüzen eşya adı (`+Fırlatma Bıçağı`, `+12 Altın`) eklendi.
- **3 aşamalı fırlatma animasyonu:** Fırlatılan bıçak/iksir önce kahramanın elinde görünür (`firlat` animasyonu) → vınlama sesiyle parabolik ve dönerek hedefe uçar (element iziyle) → tam çarpışma anında cam kırılma/bıçak saplanma sesi, patlama, ölüm efekti ve hasar sayıları tetiklenir.
- **Karaktere dokunarak bekleme + Etiketli savaş butonları:** Karakterin üstüne dokunmak 1 tur bekletir; savaş sol butonlarına ikonların altına `Bekle`, `Hamle`, `Siper`, `Karşıl.` kısa etiketleri eklendi.

---

## 25.12.2026: v1.1 Geri Bildirim & Cilalama Paketi Tamamlandı
- **Alt dock taşma düzeltmesi:** Savaş sol eylemleri 4 kompakt ikon düğmesine (Bekle / Hamle / Siper / Silah Tekniği) indirildi; toplam genişlik `342px` — 360px telefon ekranında bile taşma yok.
- **Sağ üst yıldız butonu kaldırıldı:** Karakter & Yetenekler artık yalnız sol üst portreden (veya `P`/`K`) açılıyor; bekleyen puan rozeti doğrudan portrede görünüyor.
- **2-sekmeli görsel Karakter sayfası (`Statlar` | `Yetenekler`):** `KUV/ÇEV/ZİH` ve türetilmiş statların tamamına tıklayınca kalıcı açıklama pop-up'ı açılıyor; yeteneklerde 34×34 ikonlar, seviye çentikleri, gerçek `{a}`/`{b}` değerleri, kapı kilitleri ve tıkla-aç ayrıntı eklendi.
- **Kısayollar ve İpuçları:** `1`/`2`/`3`/`4` alt Beceri/Kemer slotlarını, `Tab` sekme geçişini tetikler. `Bekle`, `Keşfet`, `Hamle`, `Siper`, `Silah Tekniği` ve tüm `1–4` slotlarına PC hover + mobil basılı tutma ipucu balonu eklendi.
- **Çanta Sürükle-Bırak + İksir Sembolleri:** Çanta ↔ ekipman yuvaları arasında fare ve dokunmatik sürükle-bırak tak/çıkar (`esya_cikar` eklendi). İksirlerin sağ alt köşesine çerçevesiz yüksek kontrastlı semboller (`+`, `✦`, `▲`, `❄`, `☠`) eklendi.
- **Giyilen Başlık, Özgün Eşya/Canavar Görselleri & Ölçekleme:** `pikselCiz.ts` ile `Sargı` (bandaj), `Balta`, `Mızrak`, 4 başlık ailesi, `Yarasa`, `Balçık` ve `Balyoz` eklendi. Giyilen başlık hem haritada kahramanın başında hem portrelerde görünüyor. Yerdeki eşyalar `36×36` büyütüldü; kahraman (`0.66`) küçültülüp Haydut (`1.38`) ve Balyoz (`1.32×48`) belirgin büyütüldü.
- **Zindan kapı üretimi:** 2 kare oda boşluğu + 8-komşu kapı kontrolü + karşılıklı duvar zorunluluğu eklendi; 90 katlık otomatik testte 0 bitişik/çift kapı doğrulandı (7/7 test geçti).

---

## 25.12.2026: Aşama 1 + 2 Tamamlandı (İlk Oynanabilir Sürüm · 1. Bölge)

### Yapılanlar
- **Stil 2** ana referans (`oyun/gorsel-ham/stil.jpg`) olarak sabitlendi.
- **Saf TypeScript Çekirdek (`src/cekirdek/`):** JSON veri yükleyici (`veri.ts`), 5 akışlı deterministik `zar.ts`, simetrik görüş (`gorus.ts`), A* + BFS otomatik keşfet (`yol.ts`), 9 adımlı kesin vuruş hesabı & önizleme (`vurus.ts`), itme/çarpma/fıçı patlaması (`itme.ts`), 1–3. kat BSP zindan üretici + 4. kat 4 sütunlu & 2 fıçılı Balyoz Boss Arenası (`zindan.ts`), 6 Eski Mahzen canavarı + 2 fazlı Balyoz AI (`canavarAI.ts`), tam `uygula(durum, eylem)` motoru (`motor.ts`).
- **Kayıt (`src/kayit/kayit.ts`):** Her eylemde otomatik kayıt + sağlama toplamı + yedek kurtarma.
- **Canlı PixiJS 8 Çizici (`src/ekran/haritaCizici.ts`):** Daire patlama halkaları kaldırıldı; organik ateş/duman, buz prizması & seken kıymıklar, çok kareli zehir sisi, yönlü kalkan konisi, 3 seviyeli savaş sisi, ön-ayrılmış ışık & parçacık havuzları, 22 karelik iskelet kahraman ve 6 duruşlu goblin.
- **Dungeonier'e Tam Uyarlı Dövme Pirinç Arayüz (`src/ekran/oyun.ts`):** Ana ekran, yüzer HUD, savaş dışı `Bekle / Keşfet` ↔ savaşta `Bekle / Hamle / Siper / Silah Tekniği`, bağlama göre doğru eşya kartı (silahta `Kuşan / Örs (+1) / Bırak`, tüketimlikte `Kullan / Kemere Ata / Bırak`), Çanta, Yetenek/Nitelik ağacı, Kat Haritası (tıklayınca yürür), Merdiven Onayı (+Azık), Canavar Bilgi Kartı, Ölüm/Zafer ekranları. Geliştirici test menüsü yalnız `import.meta.env.DEV` içinde.
- **Testler:** `src/test/cekirdek.test.ts` (determinizm, 9 adımlı vuruş hesabı, 100 kat ulaşılabilirlik denetimi, Hamle/Siper, JSON kaydet-yükle).

### Bilinen eksikler / Sıradaki adım
- 2–5. bölgeler, kalan sınıflar/yetenekler/eşyalar ve kalan Nano Banana görselleri kullanıcı onayından sonra Aşama 3–7'de eklenecek.
- Kullanıcı `çıktı/dungeonier-v1/index.html` sürümünü oynayıp his, hız, okunurluk ve efektler hakkında geri bildirim verecek.

---

## 25.12.2026: Görsel ve arayüz önizlemesi

### Kullanıcının kesinleştirdiği kararlar
- Önce görsellik ve arayüz canlı olarak görülüp onaylanacak, sonra oyunun tamamı yapılacak.
- Şimdilik Google Play yok; kişisel Android telefonu için APK üretilecek.
- Test/geliştirici menüsü yalnız bilgisayarda geliştirirken (`import.meta.env.DEV`) olacak, telefon APK'sına girmeyecek.
- Görseller `image-generator` (Nano Banana) ile üretilip `gorsel.mjs hazirla` + görsel kontrolle onaylanarak ilerlenecek.
- `çıktı/` altına çıkarılan önizleme paketleri `file://` üzerinden doğrudan açıldığında da çalışsın diye IIFE + gömülü piksel sprite + CORS'suz `Image` yükleyici kullanılacak.
- GPU-dostu PixiJS 8 ışık/parlama katmanı ve hafif Web Audio ses sentezi ilk oynanabilir sürümde yer alacak.
- Müzik şimdilik ertelendi.

### Sınanan görsel hattı
- 3 stil adayı (`stil-1`, `stil-2`, `stil-3`) üretildi.
- `stil-2` referansıyla en riskli iki kalıp (`beden-agir_3` 6 parçalı iskelet zırh, `canavar-goblin` 6 duruşlu canavar) + `kafa-01` + `sirt-01` + `doku-mahzen_zemin` + `doku-mahzen_duvar` üretildi ve `gorsel.mjs hazirla` ile 0 hata ile 64×64 piksel sanatına dönüştürüldü.
- Not: Görsel üretim modelinde ~9-10 görsel / 5 saatlik kota penceresi gözlemlendi; bu nedenle yeniden deneme yerine tek seferde temiz üretim yapılacak.

### Sıradaki adım
- Kullanıcının yenilenen canlı önizlemeyi (`çıktı/onizleme/index.html`) inceleyip dövme pirinç + yüzer HUD arayüzünü, 60 FPS akıcı 6 ayrı efekti ve stil adayını onaylaması.

### v2 Önizleme İyileştirmeleri (25.12.2026)
- Arayüz, kullanıcının `Dungeon Memories` projesindeki dövme koyu taş + çift pahlı pirinç + tam ekran yüzer HUD diline geçirildi (portre + eğimli Can/Öz çubukları, kutusuz dış çizgili günlük, kompakt başparmak dock, çift pahlı pirinç Çanta / Eşya Detay / Stat / Bilgi kartları).
- Çizicideki kare-başı ışık/yazı bellek ayırması tamamen kaldırıldı (ön-ayrılmış havuzlar); tam döngü dondurma (hit-stop) ve aşırı ekran sarsıntısı kaldırıldı.
- 6 efektin tamamı çok aşamalı ve birbirinden tamamen farklı hâle getirildi: Kalkan Darbesi (yönlü koni + fiziksel geri itme + sersem yıldızları), Ateş Topu (kendi ışığıyla uçan mermi + patlama + duman + yanık izi), Zincir Yıldırım (çatallı yüksek voltaj arkları), Dondur & Parçala (buz prizması + seken 30 buz kıymığı), Gaz Patlaması (9 kare yoğun zehir bulutu + domino alev dalgası), Deprem (kahraman sıçraması + parlayan yer yarıkları + zıplayan kayalar ve düşmanlar).
