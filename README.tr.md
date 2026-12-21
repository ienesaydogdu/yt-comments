# YouTube Comments

[English](README.md) · [Katkıda bulunma](CONTRIBUTING.md) · [Sürüm notları](CHANGELOG.md)

Video izlerken yorumları okumak için küçük bir Chrome / Edge eklentisi.

- Yorumları videonun sağındaki öneriler alanına taşır.
- Önerilen videoları, açıklamanın altındaki eski yorum konumuna taşır.
- Ayarlardan **Dikey liste** veya **Yatay şerit** görünümü seçilebilir.
- İsteğe bağlı **Soldan açılan öneriler** ile aynı öneriler sol kenardan açılan dikey panelde de gösterilir.
- Yorumlar kendi panelinde kayar; yorumların üzerindeyken fare tekerleğini kullanmak ana sayfayı kaydırmaz.
- YouTube'un mevcut yorumlarını ve önerilerini kullanır; yorumları başka bir sunucudan çekmez.
- Açma / kapama ve öneri görünümü tercihlerini bu cihazda saklar.

## Kurulum

Eklentiyi kullanmak için Node.js veya npm kurmak gerekmez.

1. Chrome'da `chrome://extensions`, Edge'de `edge://extensions` adresini aç.
2. **Geliştirici modu** seçeneğini aç.
3. **Paketlenmemiş öğe yükle / Load unpacked** düğmesine bas.
4. Bu projedeki **extension** klasörünü seç. Seçtiğin klasörün doğrudan içinde `manifest.json` bulunmalı.
5. Açık YouTube sekmeni bir kez yenile ve normal izleme modunda bir video aç.

ZIP paketini kullanıyorsan önce ZIP'i bir klasöre çıkar; 4. adımda `manifest.json` dosyasının bulunduğu klasörü seç.

Kurulum yöntemi için [Chrome'un resmi açıklaması](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked).

## Kullanım

Yorum panelinde fare tekerleğiyle veya kaydırma çubuğuyla gezin. Klavyeyle kaydırmak için yorum paneline odaklan. Yorumların sıralama ve yanıt düğmeleri YouTube'un kendi düğmeleridir.

Tarayıcının eklentiler menüsünden **YouTube Comments** simgesini açarak düzeni kapatıp açabilirsin. Tercih, açık YouTube sekmelerine de uygulanır.

**Önerilen videolar** ayarından iki görünüm arasında geçiş yapabilirsin:

**Soldan açılan öneriler** varsayılan olarak kapalıdır. Açarsan imleci ekranın sol kenarında 0,3 saniye tutarak aynı yüklenmiş önerileri dikey panelde görebilirsin. Sayfanın neresinde olduğundan bağımsız açılır, kendi içinde kayar ve ana videonun boyutunu değiştirmez. Alttaki öneriler yerinde kalır. Panelden ayrılarak, dışarıya tıklayarak, Escape ile veya kapatma düğmesiyle kapatabilirsin. Sol kenardaki küçük düğme klavyeyle de kullanılabilir.

Sol panel açılınca ve kaydırılınca görünür veya yakındaki videoların eksik başlık, kanal ve küçük resim bilgileri YouTube'un oEmbed adresinden istenir. Aynı anda en fazla iki metadata isteği çalışır; sonuçlar video değişene kadar bellekte tutulur. Panel kapanınca bekleyen metadata istekleri iptal edilir. Bilgi alınamazsa **Yeniden dene** düğmesi görünür.

Sol panelin sonuna gelince YouTube'un kendi devam yükleyicisi yeni önerileri orijinal listeye ekler; aynı kartlar solda da görünür. Orijinal listeden gelen ekleme, silme ve metadata değişiklikleri de sola yansır. Orijinal yatay şeridin sonunda da aynı liste için yeni öneriler istenir. Kartlarda YouTube'un sağladığı başlık, kanal, izlenme sayısı, yayın zamanı, süre ve rozetler gösterilir; eksik izlenme veya tarih bilgisi üretilmez. Devam isteği sürerken sol paneli kapatırsan yeni kartlar orijinal listeye eklenmeye devam eder ve tekrar açınca solda görünür.

- **Dikey liste — sayfayı aşağı kaydır:** Önceki sürümdeki düzen. Öneriler aşağı doğru listelenir, ana sayfa kaydırılabilir. Varsayılan seçimdir.
- **Yatay şerit — sayfa sabit kalsın:** Öneriler açıklamanın altındaki tek satırda görünür. Videoların üzerinde fare tekerleğini aşağı çevirince sağa, yukarı çevirince sola kayar. Şeridin başında veya sonunda ana sayfaya kaydırma aktarılmaz. Dokunmatik yüzeyin yatay hareketi ve şeridin kaydırma çubuğu da kullanılabilir. Ctrl + tekerlek yakınlaştırması korunur.

Yatay modda ana sayfanın kaydırması kapatılır. Video yüksekliği, açıklama ve öneri şeridinin pencereye sığması için ayarlanır; video oranı korunur. Yorumlar sağdaki panelde, uzun video bilgileri/açıklama ise kendi alanında kayar. Dikey moda geçmek veya eklentiyi kapatmak sayfa kaydırmasını geri açar. Sinema modu, tam ekran, dar ekran ve başka sayfaya geçişlerde de kilit kaldırılır.

0.2.1 sürümü yatay modda ana videonun boş görünmesini düzeltir. Oynatıcı yüksekliği alt bölümlerin gerçek yüksekliği ölçülerek belirlenir; YouTube'un iç oynatıcı kapsayıcıları bu alana yerleştirilir. **Önerilen videolar** başlığı ve YouTube'un mevcut filtreleri aynı satırdadır. Dikey moda veya normal düzene geçince filtreler eski konumlarına döner.

En az 1100 CSS piksel genişliğinde ve YouTube'un iki sütun gösterdiği pencereler hedeflenir. Sinema modu, tam ekran ve dar pencerelerde eklenti öğeleri eski yerlerine koyar. Normal düzene ve geniş pencereye dönünce yeniden etkinleşir. Shorts ve mobil YouTube kapsam dışındadır. Oynatma listesi ve canlı sohbet yerinde kalır; sağ sütunda ek alan kaplayabilirler.

## Gizlilik ve izinler

Eklenti yalnızca `https://www.youtube.com/*` üzerinde çalışır. Tek ek izin `storage`: görünüm tercihlerini cihazda saklamak içindir. Eklentinin kendi sunucusu, analitik sistemi veya API anahtarı yoktur. Sol panel, eksik video bilgilerini yalnızca video kimliğini kullanarak doğrudan YouTube'un oEmbed adresinden, çerez göndermeden ister. Sayfadaki veya YouTube yanıtındaki küçük resimler tarayıcıda yüklenir. Yanıtlar mevcut video boyunca bellekte tutulur, HTML olarak çalıştırılmaz. YouTube'un kendi sayfa istekleri devam eder.

Yeni öneriler YouTube'un mevcut sayfa bileşeni ve oturumuyla yüklenir. Eklenti kimlik doğrulama bilgilerini veya devam tokenlarını çıkarmaz. Sayfa bağlamında çalışan küçük köprü yalnızca etkin video sayfasındaki öneri listesi için kartları hazırlama ve devam yükleme işlemlerini kabul eder.

## Geliştirme ve doğrulama

Çalışma zamanı bağımlılığı ve derleme adımı yoktur. `extension/` doğrudan yüklenebilir.

```powershell
npm.cmd ci
npm.cmd run check
npm.cmd test
```

`jsdom` yalnızca otomatik DOM testlerinde kullanılır. Testler; öğe kimliğinin ve olay dinleyicilerinin korunmasını, geri yükleme sırasını, tercihleri, video / sayfa geçişlerini, geç yüklenen yorumları, yeniden oluşturulan YouTube öğelerini, ekran modlarını, tekerlek yönü/birimlerini, şerit uçlarını, Ctrl ile yakınlaştırmayı, popup tercih kaydını, filtrelerin taşınıp geri konmasını, iç içe öneri kapsayıcılarını, oynatıcıya ayrılan yüksekliği ve hata durumlarını kontrol eder.

`npm run check`, JavaScript sözdizimiyle birlikte dosyaların en fazla 200, fonksiyonların en fazla 15 fiziksel satır olmasını denetler. Modüller `extension/content/`, stiller `extension/styles/`, ortak test yardımcıları `tests/helpers/` içindedir. Bağımlılık değişikliğinden sonra kilit dosyasını `npm run format:lock` ile biçimlendir.

DOM testleri tek başına video oynatmasını, tarayıcı yerleşimini veya yorumların devamını yükleme davranışını doğrulamaz. 0.2.1 ayrıca gerçek Chrome/YouTube oturumunda kontrol edildi: ana video görüntülendi ve oynadı; tam pencere genişliğinde ve DevTools açıkken görünür kaldı; öneri başlığı/filtreleri aynı satırda göründü; fare tekerleği öneri şeridini yatay kaydırırken video, başlık ve yorum paneli yerinde kaldı. Bu gözlemler test edilen hesap ve videoya aittir. YouTube farklı hesaplara farklı DOM yapıları sunabilir; bulunamayan veya tek sütunlu yapılarda eklenti düzeni değiştirmez.

İsteğe bağlı görsel test sayfasını başlatmak için `node tests/preview-server.cjs` çalıştırıp kendi tarayıcında `http://127.0.0.1:4317/watch?v=fixture` adresini açabilirsin. Bu, eklentinin gerçek JS/CSS dosyalarını kullanan yapay bir sayfadır; canlı YouTube testi yerine geçmez. Sunucu yalnızca yerel bilgisayara bağlanır ve eklenti paketine dahil edilmez.

Gerçek tarayıcıda kontrol edilecekler:

- Video oynarken sağ yorum panelini kaydır: video görünür kalsın; alt sınıra gelince ana sayfa kaymasın.
- Birkaç ekran yorum kaydır: sonraki yorumlar yüklensin; sıralama ve yanıtları açma çalışsın.
- Yorumları kapalı bir video ve uzun yanıt zincirleri içeren bir video aç.
- Öneriden başka videoya geç, geri / ileri git: yorumlar güncellensin, panel çoğalmasın.
- Popup ile kapat: yorumlar ve öneriler eski konumlarına dönsün.
- Sinema modu, tam ekran, pencere boyutu, açık / koyu tema ve oynatma listesi ile kontrol et.
- Yatay şeritte iki yönde kaydır, iki uca ulaş; ana sayfa sabit kalsın. Görünüm seçimini değiştir ve sayfayı yenile; tercih korunsun.
- Sol listenin sonundan yeni öneriler yükle, orijinal listede de göründüğünü kontrol et. Orijinalden yüklenen/silinen kartları ve değişen izlenme bilgilerini solda kontrol et; ana video ölçüsü değişmesin.

Chrome içerik betikleri için [resmi başvuru](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts).

## Lisans ve yayınlama

Proje [MIT lisansıyla](LICENSE) sunulur. YouTube veya Google ile bağlantılı değildir.
GitHub'a gönderme ve sürüm paketi hazırlama adımları [yayınlama belgesinde](docs/publishing.md) bulunur.
