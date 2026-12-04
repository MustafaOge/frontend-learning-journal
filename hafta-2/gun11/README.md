# Gün 11: Sayfalama ve backend'de arama

Şu ana kadar mağaza tüm ürünleri (ilk 100'ü) çekip aramayı tarayıcıda yapıyordu.
Bugün bu iş backend'e geçiyor: tarayıcı sadece **ekrandaki sayfayı** istiyor,
arama da backend'de yapılıyor. Dünkü `useDebounce` burada asıl işine yarıyor.

Yeni hook yok. Sayfa ve arama birer state, istek atan effect'in dependency'si oluyorlar.
Proje Gün 10'dan kopyalandı.

## Çalıştırma

Backend açık olmalı (Gün 9 README'sindeki gibi, `http://localhost:5271`).

```bash
cd hafta-2/gun11
npm install      # ilk seferde
npm run dev      # http://localhost:5173
npm run build    # tip kontrolü
npm run lint
```

Bugün **F12 → Network** açık dursun: her sayfa değişiminde giden isteği göreceksin.

## Plan (3 × 45 dk)

| Blok | Ne yapıyorsun |
|---|---|
| 1. Okuma | [01-QueryString.tsx](src/dersler/01-QueryString.tsx): backend'in sayfalama parametreleri, `URLSearchParams`. [02-Sayfalama.tsx](src/dersler/02-Sayfalama.tsx): sayfa state'i, butonlar, aramada sayfayı sıfırlama. |
| 2. Alıştırma | [Magaza.tsx](src/alistirma/Magaza.tsx)'nın başındaki geri bildirimi oku. GÖREV 1 ([urunApi.ts](src/alistirma/urunApi.ts)), GÖREV 2'nin başı ([useUrunler.ts](src/alistirma/useUrunler.ts)) |
| 3. Alıştırma | GÖREV 2'nin sonu ([Sayfalama.tsx](src/alistirma/Sayfalama.tsx), Magaza), GÖREV 3 (sepet), iki "Cevap:" sorusu. Zaman kalırsa bonus. |

Takılırsan bana hangi görevin hangi adımında olduğunu yaz, ipucu veririm.

## Kurallar (bugün eklenenler)

21. Liste büyüyebilecekse filtreleme ve sayfalama **backend'de** yapılır. Tarayıcı sadece gösterdiği kadarını ister.
22. Query string'i elle birleştirme, `URLSearchParams` kullan. Özel karakterleri (`&`, boşluk, `#`) o kodlar.
23. Arama (veya filtre) değişince **sayfayı 1'e al**. Bunu effect'te değil, olayın içinde (`onChange`) yap.
24. Dependency array'e her render'da yeniden oluşan nesne koyma (`[sorgu]`). İçindeki basit değerleri koy (`[sayfa, boyut, arama]`).
25. Ekranın başka sayfasında olmayabilecek bir veriye ihtiyacın varsa (sepetteki ürünün adı, fiyatı) onu **yanında sakla**, listeden arama.

## C# / .NET karşılıkları

| React / tarayıcı | .NET karşılığı |
|---|---|
| `new URLSearchParams({ ... })` | `QueryHelpers.AddQueryString(url, dict)` |
| `?PageNumber=2&PageSize=3` | `[FromQuery] GetAllProductsRequest request` |
| Backend'de sayfalama | `.Skip((page - 1) * size).Take(size)` |
| `totalPages` | `PagedResult.TotalPages` (hesaplanan property) |
| Sepet kalemine fiyatı kopyalamak | `OrderItem.UnitPrice` |
