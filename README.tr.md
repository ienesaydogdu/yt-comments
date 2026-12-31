# YouTube Comments

<p align="center">
  <img src="extension/icons/yt-comments.png" alt="YouTube Comments logosu" width="160">
</p>

**YouTube videosunu izle, yorumları hemen yanında oku.**

YouTube Comments, masaüstü Chrome ve Edge için açık kaynak bir tarayıcı eklentisidir.
YouTube'un mevcut yorumlarını sağdaki bağımsız kaydırılabilir panele taşır;
böylece video izlerken yorumları okuyabilirsin.

**Chrome ve Edge · Manifest V3 · MIT Lisansı**

[English](README.md) · [Kurulum](#kurulum) · [Katkıda bulunma](CONTRIBUTING.md) · [Sürüm notları](CHANGELOG.md)

## Özellikler

| Özellik | Ne sağlar? |
| --- | --- |
| Videonun yanında yorumlar | YouTube yorumlarını sağdaki panelde oku ve kaydır. |
| Orijinal video boyutu | YouTube'un oynatıcı boyutu ve kontrolleri korunur. |
| Dikey öneri listesi | Öneriler videonun altında görünür; ana sayfa normal kaydırılır. |
| İsteğe bağlı sol panel | İmleci sol kenarda **0,3 saniye** tutarak önerileri aç. |
| Ortak öneri listesi | Yeni öneriler ve orijinal listedeki değişiklikler iki görünüme de yansır. |
| Video bilgileri | YouTube'un sağladığı kanal, izlenme sayısı, yayın zamanı, süre ve rozetler gösterilir. |
| Türkçe ve İngilizce | Tarayıcı dilini otomatik izle veya menüden bir dil seç. |
| Yerel tercihler | Panel ayarları cihazda saklanır. Eklenti hesabı veya API anahtarı gerekmez. |

Yorumların sıralama ve yanıt kontrolleri YouTube'un kendi kontrolleridir.
Eklenti kapatıldığında, sinema modunda, tam ekranda veya dar düzende orijinal yerleşim geri gelir.

## Yerleşim

```text
┌──────────────────────────────┬────────────────────┐
│                              │ Yorumlar           │
│        YouTube videosu       │                    │
│                              │ Bağımsız kaydırma  │
├──────────────────────────────┤                    │
│ Video bilgileri              │                    │
├──────────────────────────────┤                    │
│ Dikey öneri listesi           │                    │
└──────────────────────────────┴────────────────────┘
```

İsteğe bağlı sol panel, videoyu yeniden boyutlandırmadan sayfanın üzerinde açılır.

## Kurulum

Eklentiyi kullanmak için derleme, Node.js veya npm kurulumu gerekmez.

1. Depoyu **Code → Download ZIP** ile indirip çıkar veya Git ile klonla.
2. Chrome'da `chrome://extensions`, Edge'de `edge://extensions` adresini aç.
3. **Geliştirici modu / Developer mode** seçeneğini etkinleştir.
4. **Paketlenmemiş öğe yükle / Load unpacked** düğmesinden depodaki **`extension/`** klasörünü seç.
   Seçtiğin klasörün doğrudan içinde `manifest.json` bulunmalı.
5. YouTube sekmesini yenile ve normal izleme modunda bir video aç.
6. Ayarlara kolay erişmek için **YouTube Comments** simgesini araç çubuğuna sabitle.

Sürüm ZIP'i kullanıyorsan arşivi çıkarıp doğrudan `manifest.json` içeren klasörü seç.
Dosyaları güncelledikten sonra önce eklentiyi, ardından YouTube sekmesini yenile.
Resmî kurulum açıklamaları: [Chrome](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-an-unpacked-extension), [Edge](https://learn.microsoft.com/en-us/microsoft-edge/extensions/getting-started/extension-sideloading).

## Kullanım

Tarayıcının araç çubuğundaki eklenti simgesini açarak ayarları değiştirebilirsin.
Otomatik dil, Türkçe tarayıcılarda Türkçe; diğer tarayıcı dillerinde İngilizce kullanır.
**Türkçe** veya **English** seçerek değiştirebilirsin. Seçimin kaydedilir ve açık panellere yansır.

| Ayar | Varsayılan | Davranış |
| --- | --- | --- |
| **Dil** | Otomatik | Tarayıcı dilini kullanır veya Türkçe ve İngilizce seçmene izin verir. |
| **Yorumları sağa taşı** | Açık | Yorumları videonun yanına yerleştirir. Kapatınca YouTube'un düzenine döner. |
| **Soldan açılan öneriler** | Kapalı | Ek sol öneri panelini etkinleştirir. |

**Yorumları sağa taşı** kapatıldığında sol panel ayarı da kapanır ve değiştirilemez.
Yorumlar tekrar açıldığında sol panel ayarı kullanılabilir olur; paneli ayrıca açman gerekir.

Sol paneli kullanmak için:

1. **Soldan açılan öneriler** ayarını aç.
2. İmleci ekranın sol kenarında **0,3 saniye** tut veya kenardaki küçük düğmeyi kullan.
3. Paneli bağımsız kaydır. Listenin sonuna gelince YouTube'dan yeni öneriler istenir.
4. **×**, **Escape**, panel dışına tıklama veya imleci dışarı taşıma ile kapat.
   Klavye odağı panelin içindeyse imleci dışarı taşımak paneli kapatmaz.

Yeni öneriler orijinal listeye eklenir ve sol panelde de görünür.
YouTube'un yaptığı ekleme, silme ve metadata değişiklikleri de sola yansır.
Görünür veya yakındaki kartların eksik başlık, kanal ve küçük resim bilgileri yüklenir;
aynı anda en fazla iki metadata isteği çalışır. Sonuçlar mevcut video boyunca bellekte tutulur.
Yükleme başarısız olursa **Yeniden dene** düğmesini kullanabilirsin.

## Uyumluluk

- Masaüstü `https://www.youtube.com/watch` sayfaları, iki sütunlu düzen ve en az **1100 CSS piksel** pencere genişliği hedeflenir.
- Sinema modunda, tam ekranda ve dar düzende YouTube'un orijinal yerleşimi kullanılır.
- Shorts ve mobil YouTube destek kapsamı dışındadır.
- Oynatma listesi ve canlı sohbet kendi konumlarında kalır; sağ sütunda alan kaplayabilir.
- YouTube farklı düzenler sunabilir. Gerekli öğeler bulunamazsa orijinal yerleşim korunur.

## Gizlilik ve izinler

Manifestteki tek izin **`storage`** olup görünüm tercihlerini cihazda saklamak için kullanılır.
İçerik betikleri `https://www.youtube.com/*` üzerinde çalışır.

- Eklentinin kendi sunucusu, analitik sistemi, uzaktan yüklenen kodu veya API anahtarı yoktur.
- Eksik temel video bilgileri yalnızca video kimliğiyle, çerez gönderilmeden doğrudan
  YouTube'un oEmbed adresinden istenir. Küçük resimler sayfadan veya YouTube'un yanıtından yüklenir.
- Metadata yanıtları mevcut video boyunca bellekte tutulur ve HTML olarak çalıştırılmadan gösterilir.
- Yeni öneriler YouTube'un mevcut sayfa bileşenleri ve oturumuyla yüklenir.
  Eklenti kimlik doğrulama bilgilerini veya devam tokenlarını çıkarmaz.
- Panel kapanınca bekleyen metadata istekleri iptal edilir. YouTube'un devam isteği
  tamamlanıp panel kapalıyken de orijinal listeyi güncelleyebilir.

## Geliştirme

**Node.js 22 veya üzeri** ile depo kökünde şu komutları çalıştır:

```sh
npm ci
npm run check
npm test
```

PowerShell `npm.ps1` dosyasını engelliyorsa Windows'ta `npm.cmd` kullan.
`npm run check`, sözdizimini ve **dosya başına 200 satır / JavaScript fonksiyonu başına 15 satır** sınırını denetler.
GitHub Actions iş akışı, kontrolleri ve testleri Windows ve Linux üzerinde çalıştıracak şekilde yapılandırılmıştır.

Yerel tarayıcı önizlemesi için:

```sh
npm run preview
```

`http://127.0.0.1:4317/watch?v=fixture` adresini aç.
Önizleme, eklentinin dosyalarını taklit YouTube bileşenleri ve yerel verilerle çalıştırır.
DOM testleri ve bu önizleme, canlı YouTube üzerinde yapılan kontrolün yerini tutmaz.

```text
extension/   Yüklenebilir eklenti, stiller, ayar penceresi ve simge
tests/       DOM testleri, örnek sayfalar ve önizleme sunucusu
scripts/     Sözdizimi, boyut ve kilit dosyası araçları
.github/     CI iş akışı ve issue/PR şablonları
docs/        Yayınlama yönergeleri ve logo notları
```

## Katkıda bulunma

Hata bildirimleri, uyumluluk düzeltmeleri ve dokümantasyon katkıları kabul edilir.
Yerleşim sorunlarında tarayıcı sürümünü, pencere boyutunu ve sorunu tekrarlama adımlarını paylaş.
Geliştirme kuralları ve elle yapılacak kontroller için [CONTRIBUTING.md](CONTRIBUTING.md) dosyasını incele.

GitHub'da yayınlama ve sürüm paketi hazırlama adımları [docs/publishing.md](docs/publishing.md) dosyasındadır.

## Lisans

Proje [MIT lisansıyla](LICENSE) sunulur.
YouTube Comments bağımsız bir projedir; YouTube veya Google ile bağlantılı değildir.
