# Gün 23: Frontend'i canlıya al (son gün)

Gün sonunda:
- Site internette açılıyor: `https://orderinventory-web.<hesabın>.workers.dev`
- Dünkü Render API'sine bağlanıyor, giriş yapıp ürün ekleyebiliyorsun.
- Hangi sayfada yenilersen yenile sayfa açılıyor.

Bugün yeni olan iki şey var: **build** ve **SPA fallback**. Dünkü CORS ve environment variable
konularını bu kez canlı ortamda göreceksin.

## Başlamadan önce (5 dk)

`/home/mustafaoge/Projects/OrderInventory` içinde:

```bash
git checkout main
git pull
git checkout -b feat/deploy-web
```

Render adresini bir kenara yaz, bugün iki yerde kullanacaksın. Tarayıcıda
`https://<render-adresin>/api/Product/GetAllProducts` açılıyor mu, bak. Servis uyuyorsa ilk açılış ~1 dk sürer.

## 1. Brifing (~15 dk)

### Build: canlıya giden şey kodun değil, çıktısı

`npm run dev` geliştirme sunucusudur: TypeScript'i anında çevirir, proxy'yi çalıştırır, dosyayı kaydedince
sayfayı yeniler. Canlıda bunların hiçbiri yok.

`npm run build` her şeyi `web/dist` klasörüne düz dosya olarak yazar:

```
dist/
├── index.html
└── assets/
    ├── index-a1b2c3.js    ← bütün component'lerin tek dosyada
    └── index-d4e5f6.css
```

Canlıya bu klasör gider. Cloudflare sadece bu dosyaları dağıtır, kod çalıştırmaz.
Dosya adlarındaki karışık kısım (hash) içerik değişince değişir, böylece tarayıcı eski dosyayı önbellekten açmaz.

### `.env.production`: build'e giren ayar

Vite, `npm run build` sırasında `.env.production` dosyasını okur, `npm run dev` sırasında okumaz.
Dün gördüğün gibi değer **koda gömülür**. Bu yüzden:

- Bu dosya **commit'lenir**. İçinde gizli bir şey olmamalı, zaten olamaz.
- Değeri değiştirirsen yeniden build alıp yeniden yayınlaman gerekir.

### SPA fallback: sayfayı yenileyince ne olur?

Sitende linke tıklayınca sunucuya gidilmez. React Router adres çubuğunu değiştirir ve doğru component'i gösterir.

Ama `/urunler/5` sayfasında **F5'e basınca** (ya da bu linki birine gönderince) tarayıcı sunucuya
"`/urunler/5` dosyasını ver" der. `dist` içinde öyle bir dosya yok, sunucu **404** döner.

| Durum | Sunucuya gider mi? | Sonuç (ayar yokken) |
|---|---|---|
| Ana sayfayı aç | Evet, `/` için `index.html` var | Çalışır |
| Listeden ürüne tıkla | Hayır, React Router halleder | Çalışır |
| Ürün sayfasında F5 | Evet, `/urunler/5` diye bir dosya yok | **404** |

Çözüm sunucuya şunu söylemek: "Bulamadığın her adreste `index.html`'i ver." O zaman React yüklenir,
adres çubuğuna bakar ve doğru sayfayı açar. Buna **SPA fallback** denir.
Cloudflare'de bu ayarın adı `not_found_handling: "single-page-application"`.

## 2. Sen yap (~75 dk)

Büyük resim:

```
Adım 1  .env.production   → build'e canlı API adresi girer
Adım 2  npm run deploy    → build alınır, dist Cloudflare'e yüklenir, site adresi çıkar
Adım 3  Render'a izin     → backend o site adresinden gelen istekleri kabul eder
Adım 4  Son kontrol       → her şey canlıda çalışıyor mu?
```

### Adım 1: Canlı API adresi (10 dk)

**Neden:** Yerelde `/api/...` isteklerini Vite proxy'si backend'e iletiyordu. Canlıda proxy yok,
frontend istekleri doğrudan Render'a atmalı. `client.ts` bu adresi dünden beri `VITE_API_URL`'den okuyor,
şimdi o değeri canlı için veriyoruz.

| | |
|---|---|
| **Dosya** | `/home/mustafaoge/Projects/OrderInventory/web/.env.production` (yeni) |
| **İçerik** | Tek satır: `VITE_API_URL` = Render adresin |

Adresin sonuna `/` koyma. Koyarsan istekler `...onrender.com//api/...` diye gider.

**Kontrol:** `web` içinde:

```bash
npm run build
grep -o "onrender.com" dist/assets/*.js
```

`onrender.com` yazıyor. Adresin artık JavaScript dosyasının içinde: siteyi açan herkes görebilir.

### Adım 2: İlk yayın (20 dk)

**Neden:** `dist` klasörü şu an sadece senin bilgisayarında. İnternetten erişilebilmesi için bir sunucuya
yüklenmesi gerekiyor. Bunu Cloudflare'in sunucularına yüklüyoruz.

**Wrangler nedir?** Cloudflare'in komut satırı aracı. Dün Render'da yayını web sitesinden tıklayarak yaptın,
Wrangler aynı işi terminalden yapıyor. Bugün kullanacağın üç işi var:

| Komut | Ne yapar |
|---|---|
| `wrangler login` | Tarayıcıda Cloudflare hesabına giriş yaptırır, Wrangler'a yükleme izni verir. Bir kere yapılır |
| `wrangler deploy` | `wrangler.jsonc`'i okur, `dist` içindeki dosyaları Cloudflare'e yükler, site adresini yazar |
| `wrangler.jsonc` | Wrangler'ın ayar dosyası: sitenin adı ne, hangi klasör yüklenecek, bulunamayan adreste ne olacak |

**1. Ayar dosyası:** `web/wrangler.jsonc` dosyasını oluştur:

```jsonc
{
  "name": "orderinventory-web",
  "compatibility_date": "2026-12-17",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "single-page-application"
  }
}
```

| Satır | Anlamı |
|---|---|
| `name` | Sitenin adı. Adresin ilk kısmı bu olur: `orderinventory-web.<hesabın>.workers.dev` |
| `compatibility_date` | "Cloudflare'in bugünkü davranışını kullan." Cloudflare ileride bir şeyi değiştirirse sitenin davranışı değişmesin diye |
| `assets.directory` | Yüklenecek klasör: build çıktısı |
| `assets.not_found_handling` | Brifingdeki SPA fallback: bulunamayan adreste `index.html` ver, F5'te 404 çıkmasın |

**2. Kısayol:** `web/package.json` → `scripts` içine ekle:

```json
"deploy": "npm run build && wrangler deploy"
```

**Neden:** Yayından önce her seferinde build almak gerekiyor, yoksa eski `dist` yüklenir. `&&` "ilki başarılı
olursa ikincisini çalıştır" demek. Build hata verirse hiçbir şey yüklenmez.

**3. Git dışı bırak:** `web/.gitignore` dosyasının sonuna `.wrangler` satırını ekle.
Wrangler çalışırken bu klasöre kendi geçici dosyalarını yazar, repoya girmesi gerekmiyor.

**4. Komutlar** (`web` içinde):

```bash
npm install -D wrangler   # Wrangler'ı projeye ekler (-D: sadece geliştirirken lazım, sitenin içine girmez)
npx wrangler login        # tarayıcı açılır, Cloudflare hesabınla izin ver
npm run deploy            # build + yükleme
```

Son satırlarda sitenin adresi yazar: `https://orderinventory-web.<hesabın>.workers.dev`.

Bu adresi kopyala, hemen Adım 3'e geç. Backend bu adresi henüz tanımıyor. CORS izni olmadan liste gelmez.

### Adım 3: Canlı siteye CORS izni (10 dk)

**Neden:** Site artık `workers.dev` adresinde, API `onrender.com` adresinde. Origin'leri farklı olduğu için
tarayıcı API'ye "bu siteye izin veriyor musun?" diye soracak. Backend şu an sadece `localhost:5173`'e izin
veriyor (`appsettings.Development.json`). Canlıdaki izinli adresi Render'daki environment variable'dan okuyor,
o yüzden değişikliği Render'da yapıyoruz, kodda değil.

Render → servisin → **Environment** → yeni değişken:

| Ad | Değer |
|---|---|
| `Cors__AllowedOrigins__0` | `https://orderinventory-web.<hesabın>.workers.dev` |

- Sonda `/` **yok**. Origin'de path olmaz, tek karakter farkı bile izni bozar.
- `__0` dizinin ilk elemanı demek. `appsettings`'teki `"AllowedOrigins": [ ... ]` listesine denk geliyor.

Kaydedince Render servisi yeniden başlatır, birkaç dakika sürer.

**Kontrol:** Render'da servis yeniden **Live** olunca siteyi aç → liste geliyor. Network'te istek `onrender.com`'a gidiyor, cevapta
`access-control-allow-origin` header'ında senin site adresin var.

### Adım 4: Canlıda son kontrol (30 dk)

**Neden:** Yerelde çalışan her şey canlıda da çalışmayabilir: farklı adres, farklı veritabanı, CORS, F5.
Kullanıcının yapacağı her işi bir kere sen yap.

Hepsini canlı adreste yap:

- [ ] Ürün listesi geliyor, sayfalama çalışıyor
- [ ] Ürün detayı açılıyor, detayda F5 çalışıyor (SPA fallback)
- [ ] `/olmayan-bir-sayfa` → senin yazdığın "Bulunamadı" görünüyor (`App.tsx`'teki `path="*"`)
- [ ] Giriş yapmadan `/urunler/yeni` → giriş sayfasına atıyor
- [ ] Giriş yap (Render'daki `Login__Email` / `Login__Password`)
- [ ] Ürün ekle → listede görünüyor
- [ ] Ürünü düzenle → değişiklik görünüyor
- [ ] Sipariş ver → sipariş sayfası açılıyor
- [ ] Ürünü sil → listeden gidiyor
- [ ] Çıkış yap → "Yeni ürün ekle" linki kayboluyor

Bir madde çalışmazsa önce Console ve Network'e bak, sonra bana hata mesajıyla birlikte yaz.

| Gördüğün | Muhtemel sebep |
|---|---|
| CORS hatası devam ediyor | `Cors__AllowedOrigins__0` değerinde fazladan `/`, `http` yerine `https` farkı, ya da Render henüz yeniden başlamadı |
| İstek `workers.dev/api/...`'ye gidiyor | `.env.production` build'e girmemiş: dosya adı ya da yeri yanlış, `npm run deploy` yeniden çalıştır |
| İlk istek çok yavaş | Render uyuyordu, ~1 dk bekle |
| Giriş `429` dönüyor | Dakikada 10 deneme sınırı, 1 dk bekle |

### Bitti sayılması için

- [ ] Yukarıdaki on madde canlıda çalışıyor
- [ ] `npm run dev` ile yerelde her şey eskisi gibi çalışıyor (proxy, `.env.production` devrede değil)
- [ ] `.env.production` ve `wrangler.jsonc` commit'te, `dist` ve `.wrangler` değil

**Bilinen sınırlar:**
- Token sadece bellekte (`useState`). Sayfayı yenileyince çıkış yapılmış olur.
- Yayın elle yapılıyor (`npm run deploy`). `main`'e push otomatik yayınlamıyor.
- Sipariş vermek giriş istemiyor (dünden).

## 3. AI rötuşu (~5 dk)

Sekmede site adı `web` yazıyor. AI'ya `index.html`'deki `<title>`'ı `OrderInventory` yaptır, `npm run deploy`.

## 4. Review ve kapanış (~30 dk)

"Bitti" de ve canlı adresi yaz, birlikte bakalım. Sonra commit, `main`'e merge.

**Mülakat soruları:**
1. "Kullanıcı ürün sayfasının linkini arkadaşına gönderiyor, arkadaşı 404 görüyor. Ama siteye ana sayfadan
   girip tıklayınca aynı sayfa açılıyor. Neden?"
2. "Frontend'de kullanacağın bir API anahtarını `VITE_` ile başlayan bir değişkene koyar mısın?"

Cevapları brifing ve Adım 1'de gördüklerinle anlat.

**23 günün sonu.** Review'dan sonra kısa bir sohbet yapalım. Üç soruya cevap ver, bir iki cümle yeter:

1. Hangi ekranı yardımsız sıfırdan yazabileceğini düşünüyorsun?
2. Hâlâ "kopyaladım ama tam oturmadı" dediğin konu ne?
3. Sırada ne olsun?

Sonraya kalanlar (ana README'de): sepet (`localStorage`), toast / error boundary, Vitest,
token'ın yenilemede kaybolmaması, push'ta otomatik yayın, proje README'si ve ekran görüntüleri.
