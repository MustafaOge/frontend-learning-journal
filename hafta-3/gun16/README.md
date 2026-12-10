# Gün 16: Routing, ürün detay sayfası

Bugün ilk kez gerçek uygulamaya kodu **sen** yazıyorsun. Gün sonunda bir ürün kartına tıklayınca
`/urunler/5` adresine gidilecek ve o ürünün detayı açılacak.

**Başlamadan önce (5 dk):** Gün 15'in kodu (`OrderInventory/web/`) henüz commit edilmedi. Önce onu
commit et, sonra bugün için bir branch aç: `git checkout -b feat/urun-detay`.

## 1. Brifing (~15 dk)

### React Router = controller routing

| React Router | ASP.NET Core |
|---|---|
| `<Route path="/urunler/:id" element={<ProductDetail />} />` | `[HttpGet("{id:int}")]` |
| `const { id } = useParams()` | `GetProduct(int id)`: parametre route'tan gelir |
| `path="*"` | eşleşmeyen route → 404 |
| `<Link to="/urunler/5">` | `<a href>`, ama sayfayı yeniden yüklemez |

**Önemli fark:** Backend'de route bir **istek** karşılar. Frontend'de ise route sadece **hangi
component'in ekranda olacağını** seçer. Sayfa yeniden yüklenmez, tarayıcı adres çubuğunu değiştirir,
React ekranı yeniden çizer. Bu yüzden `<a href>` değil `<Link>` kullanılır. `<a>` tüm uygulamayı
sıfırdan yükler ve TanStack Query cache'i dahil her şey kaybolur.

**Bir tuzak:** `useParams()` değeri her zaman **string** döner (`"5"`), çünkü URL bir metindir.
Backend `number` bekler. Dönüştürme işi sende.

### Tek kayıt sorgusu

`useProducts` hook'unu zaten biliyorsun. Tek ürün için de aynı kalıp:
`queryKey: ['products', id]`. **id key'de olmazsa** ürün 5'ten ürün 7'ye geçince eski veri kalır
([kontrol listesi](../../AI-KONTROL-LISTESI.md), Gün 12 maddesi).

### "Bulunamadı" bir hata mı?

`/urunler/99999` açılınca backend 404 döner. İki seçeneğin var:
- **Hata fırlat:** Sorun şu ki TanStack Query hata durumunda isteği **3 kez daha dener**. 404 için
  bu boşuna bekleme olur.
- **`null` dön:** "Ürün yok" bir hata değil, bir sonuçtur. Component `data === null` ise
  "bulunamadı" gösterir. Gerçek hatalar (500, backend kapalı) yine fırlatılır.

Ben `null` öneriyorum. Ama karar senin, review'da konuşuruz.

## 2. Sen yaz (~60 dk)

**AI'ya kod yazdırma.** Takılırsan bana sor. Kod vermem, ipucu veririm. Örnek alacağın dosya:
[`web/src/features/products/useProducts.ts`](../../../OrderInventory/web/src/features/products/useProducts.ts).

### Adım 1: Backend'de tipi düzelt (10 dk, senin alanın)

`GET /api/Product/{id}` şemada **tipsiz** duruyor (`schema.d.ts`'te `content?: never`). Sebebi:
`GetProduct` metodu `IActionResult` döndürüyor, bu yüzden OpenAPI ne döndüğünü bilmiyor.

- `ProductController.GetProduct`'a 200 için `ProductDto`, 404 için de `ProducesResponseType` ekle.
- Backend'i çalıştır, `web/` içinde `npm run api:tipler` ile tipleri yeniden üret.
- **Kontrol:** `schema.d.ts`'te `/api/Product/{id}` → `200` altında `ProductDto` görünüyor.

### Adım 2: Router'ı kur (10 dk)

- `npm install react-router`
- `App.tsx`'te üç route tanımla: `/` → ürün listesi, `/urunler/:id` → detay, `*` → basit bir
  "Sayfa bulunamadı" yazısı.
- `BrowserRouter` uygulamanın en dışını sarmalı. Nereye koyacağına sen karar ver
  (`main.tsx` mi, `App.tsx` mi?).

### Adım 3: `useProduct(id)` hook'u (15 dk)

**Ne yazıyorsun:** Tek bir ürünü backend'den çeken bir hook. `useProducts` liste çekiyordu, bu tek ürün çekecek.
Bu adımda ekranda bir şey değişmez; hook'u Adım 4'teki sayfa kullanacak.

| | |
|---|---|
| **Dosya** | `web/src/features/products/useProduct.ts` (yeni) |
| **Fonksiyon** | `export function useProduct(id: number)` |
| **İçinde** | `useQuery({ queryKey, queryFn })` döndürür, `useProducts.ts` ile aynı kalıp |
| **queryKey** | `['products', id]` |
| **İstek** | `api.GET('/api/Product/{id}', { params: { path: { id } } })` |

`queryFn` içinde `response.status`'a bakıp üç durumu ayır:

| Backend cevabı | `queryFn` ne yapar | Component'te sonuç |
|---|---|---|
| 200 | `data`'yı döndürür | `data` = ürün |
| 404 | `null` döndürür | `data` = `null` → "Ürün bulunamadı" |
| diğer (500, backend kapalı) | `throw new Error(...)` | `isError` = `true` |

**Kontrol:** `npx tsc -b` hatasız. Dosyanın üstündeki `useProduct`'ın üzerine gelince VS Code
dönüş tipinde `ProductDto | null` görmelisin.

### Adım 4: `ProductDetail` sayfası (15 dk)

- Dosya: `web/src/features/products/ProductDetail.tsx` (yeni), `export function ProductDetail()`.
  `App.tsx`'teki `<p>Detay sayfası</p>` yerine bunu koy.
- `useParams()`'tan `id`'yi al (string gelir), `Number(...)` ile çevir, `useProduct`'a ver.
- Yükleniyor, hata ve bulunamadı durumlarının üçünü de ekranda göster.
- Ürün adı, SKU, fiyat ve stoğu yazdır. Düz `<div>`'ler yeterli, güzelleştirmeyi sonra AI yapacak.
- "← Ürünlere dön" linki ekle.

### Adım 5: Kartı linke çevir (5 dk)

- `ProductList.tsx`'teki kartın tıklanınca detaya gitmesini sağla.

### Bitti sayılması için

- [ ] Karta tıklayınca URL `/urunler/<id>` oluyor ve detay açılıyor
- [ ] Detay sayfasındayken **F5** atınca sayfa yine açılıyor
- [ ] Tarayıcının geri tuşu listeye dönüyor
- [ ] `/urunler/99999` → "Ürün bulunamadı" (Network sekmesinde 404 isteği **bir kez** görünüyor)
- [ ] `/olmayan-sayfa` → "Sayfa bulunamadı"
- [ ] `npm run build` ve `npm run lint` temiz

**Bonus:** `/urunler/abc` açılınca ne oluyor? Network sekmesine bak. Bu durumu istek atmadan yakalayabilir misin?

## 3. AI rötuşu (~15 dk)

Çalışan `ProductDetail.tsx`'i AI'ya ver, kabaca şunu iste: *"shadcn Card ve Tailwind ile
güzelleştir. Hook'a, if'lere ve Link'e dokunma."* Sonra `git diff`'e bak: **mantığa dokunmuş mu?**
Dokunduysa geri al ve AI'ya neden kabul etmediğini söyle.

## 4. Review (~30 dk)

Bana "bitti" de. Kodunu bir PR gibi inceleyeceğim, 1-2 şeyi sen düzelteceksin. Sonra
[NOTLAR.md](NOTLAR.md)'yi doldur ve iki repoda commit et.
