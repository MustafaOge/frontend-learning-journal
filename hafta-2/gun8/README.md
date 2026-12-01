# Gün 8: useEffect

2. haftanın ilk günü. Haftanın hedefi ürünleri backend'den çekmek. Bugün bunun
aracını, `useEffect`'i öğreniyoruz ve mağazayı **mock** (sahte) bir API'den yüklüyoruz.
Gerçek `fetch` yarın.

Proje ayarları ve alıştırma dosyaları Gün 7'den kopyalandı. Lint'e
`react/exhaustive-deps` kuralı eklendi (dependency array'e bir değeri yazmayı unutunca uyarır).

## Çalıştırma

```bash
cd hafta-2/gun8
npm install      # ilk seferde
npm run dev      # http://localhost:5173
npm run build    # tip kontrolü
npm run lint
```

Bugün **F12 → Console** sürekli açık dursun.

## Okuma sırası

1. [src/dersler/01-SideEffect.tsx](src/dersler/01-SideEffect.tsx): side effect nedir, olay mı effect mi, render → effect sırası
2. [src/dersler/02-DependencyArray.tsx](src/dersler/02-DependencyArray.tsx): array yok / `[]` / `[x]`, array'e ne yazılır, sonsuz döngü tuzağı
3. [src/dersler/03-Cleanup.tsx](src/dersler/03-Cleanup.tsx): `setInterval` ve cleanup fonksiyonu, StrictMode neden iki kez çalıştırıyor
4. [src/dersler/04-VeriYukleme.tsx](src/dersler/04-VeriYukleme.tsx): mock API'den veri yükleme kalıbı, `yukleniyor` state'i
5. **Alıştırma:** [src/alistirma/Magaza.tsx](src/alistirma/Magaza.tsx) ile başla
   - ISINMA: `sepeteUrunEkle`'de stok kontrolü (Gün 7'den kalan)
   - GÖREV 1: Sekme başlığında sepet adedi
   - GÖREV 2: Ürünleri [urunApi.ts](src/alistirma/urunApi.ts)'den yükle
   - GÖREV 3: [Cart.tsx](src/alistirma/Cart.tsx) ürünleri prop olarak alsın
   - GÖREV 4: [Kampanya.tsx](src/alistirma/Kampanya.tsx) geri sayımı
   - Bonus: Aramada debounce

## Kurallar (bugün eklenenler)

7. Render sadece JSX hesaplar. **Dışarıya dokunan** iş (başlık, timer, istek, localStorage) ya **olayda** ya **useEffect**'te.
8. Kullanıcı bir şey yaptığı için mi? → **olay**. Ekranda bir şey göründüğü için mi? → **useEffect**.
9. Dependency array, effect'in **içinde kullandığı** state/prop'lardır. "Ne zaman çalışsın" diye seçilmez.
10. Açık kalan bir şey başlattıysan (`setInterval`, `addEventListener`) effect'ten **cleanup fonksiyonu** döndür.
11. `useEffect(async () => ...)` yazılmaz. İçeride async fonksiyon tanımla ve çağır.

## C# / .NET karşılıkları

| React | .NET karşılığı (yaklaşık) |
|---|---|
| `useEffect(fn)` | Blazor `OnAfterRender` |
| `useEffect(fn, [])` | Blazor `OnInitializedAsync` (sayfa açılınca veri getir) |
| `useEffect(fn, [id])` | Blazor `OnParametersSetAsync` (parametre değişince yeniden getir) |
| `return () => clearInterval(id)` | `IDisposable.Dispose()` |
| `urunleriGetir(): Promise<Urun[]>` | `Task<List<ProductDto>> GetProductsAsync()` |

## Bugün ne zaman "oturdu" sayılır?

- 02'deki A/B/C çıktılarını butona basmadan **tahmin** edebiliyorsan,
- BozukSaat'in neden 2'şer saydığını kendi cümlenle anlatabiliyorsan,
- GÖREV 2'de arama kutusuna yazarken konsolda **yeni istek gitmiyorsa**,

`useEffect` tamam, yarın gerçek `fetch`, hata yönetimi ve istek iptaline geçeriz.
GÖREV 4 ve bonus ekstra.

## AI ile review

Bitirince şunu sor:
> "useEffect'lerimin dependency array'leri doğru mu, cleanup eksik mi, effect'e koyduğum ama render'da hesaplanabilecek bir şey var mı?"

## Kaynak

- [react.dev: Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- [react.dev: You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [react.dev: Lifecycle of Reactive Effects](https://react.dev/learn/lifecycle-of-reactive-effects)
