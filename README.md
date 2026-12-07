# Frontend Learning Journal

C# / .NET backend geçmişimin üzerine **React + TypeScript** öğrenerek full stack geliştiriciye dönüşme sürecimin günlük kaydı.

Her hafta bir klasör (`hafta-1`, `hafta-2`, ...), içinde her gün bir klasör. Gün numaraları haftalar boyunca devam eder (`hafta-1/gun1` … `gun7`, `hafta-2/gun8` … `gun14`). Gün 14'e kadar klasörlerde ders dosyaları ve alıştırmalar var. Gün 15'ten itibaren kod gerçek uygulamada ([OrderInventory](https://github.com/MustafaOge/OrderInventory) reposunun `web/` klasörü), buradaki gün klasörlerinde sadece brifing ve günlük notlarım duruyor.

## Yol haritası (30 gün)

Hedef: kendi .NET backend'ime (OrderInventory) React ile CRUD ekranları yazabilmek. 30. günün sonunda canlıda çalışan bir uygulama.

| Hafta | Odak | Durum |
|---|---|---|
| [1](hafta-1/) | JS/TS temelleri, Vite ile React projesi, component / props / state | ✅ Tamamlandı |
| [2](hafta-2/) | `useEffect`, gerçek API, custom hook, TanStack Query, CSS | ✅ Tamamlandı |
| 3 | Gerçek uygulama: kurulum, ürünler, sepet, sipariş formu | 🟡 |
| 4 | Login, admin CRUD, hata yönetimi, test, deploy | ⚪ |
| 5 | Son rötuşlar ve değerlendirme (Gün 29–30) | ⚪ |

### Çalışma yöntemi (Gün 15'ten itibaren)

İşte kodu çoğunlukla AI araçlarına yazdıracağım. O yüzden amaç her detayı ezberlemek değil;
AI'yı yönlendirebilmek, ürettiği kodu anlayıp doğru mu karar verebilmek ve uygulamanın nasıl
çalıştığını bilmek. Her gün gerçek uygulamaya **bir gerçek özellik** ekleniyor. Günde **3 × 45 dk**:

1. **Brifing** (~15 dk): o günün özelliği için gerçekten gereken 2-3 kavram, .NET karşılıklarıyla.
2. **Yaptır** (~75 dk): özelliği kendi prompt'umla AI'ya yaptırırım, çalıştırırım, beğenmediğimi düzelttiririm.
3. **Anla ve kapat** (~30 dk): üretilen kodun kritik 2-3 noktası (hata nerede saklanır, karar neden böyle), günlük notu (`NOTLAR.md`), commit.

Quiz ve hazır soru yok; sorular benden geliyor. AI'nın kodunu kontrol ederken baktığım şeyler
[AI-KONTROL-LISTESI.md](AI-KONTROL-LISTESI.md)'de, her gün büyüyor.

**Neyi öğreniyorum:** React'in zihinsel modeli, server state / client state, routing, form + validation,
JWT ve CORS, debug (Network, Console, React DevTools, TS hataları), proje yapısı, build, deploy.
**AI'ya bırakıyorum:** CSS / Tailwind detayları, JSX ayrıntısı, kütüphane API ezberi, boilerplate.

Gün 1–11 klasik düzendeydi (ders dosyası + elle alıştırma), Gün 12–14 "tarif et, AI yazsın, incele" denemesiydi.

### Gün gün plan

| Gün | Konu |
|---|---|
| 1–3 | ✅ JS (ES6+, array metotları, async/await), TypeScript temelleri |
| 4–7 | ✅ React: JSX, component, props, state, olaylar, immutability, state'i yukarı taşıma |
| 8 | ✅ `useEffect`, mock API |
| 9 | ✅ Gerçek API, hata durumu, `AbortController` |
| 10 | ✅ Custom hook: `useDebounce`, `useUrunler`, `useSepet` |
| 11 | ✅ Sayfalama ve backend'de arama |
| 12 | ✅ TanStack Query: loading / error / retry tek hook'ta |
| 13 | ✅ [Gerçek kodu okuma](hafta-2/gun13/README.md): mağazanın retry akışı |
| 14 | ✅ [CSS: flexbox, grid, responsive](hafta-2/gun14/README.md) |
| 15 | [Gerçek uygulamayı kur](hafta-3/gun15/README.md): Vite + Tailwind + shadcn/ui, Swagger'dan API tipleri, ilk ürün listesi |
| 16–17 | Ürün listesi ve detay sayfası: React Router, URL'de sayfa / arama |
| 18 | Sepet: global state, `localStorage` |
| 19–20 | Sipariş formu: `react-hook-form` + `zod`, POST, backend hatalarını forma yansıtma |
| 21–22 | Login (JWT), korumalı sayfalar, çıkış |
| 23–24 | Admin: ürün ekle / düzenle / sil (mutation, cache invalidation) |
| 25 | Hata yönetimi: toast bildirimleri, error boundary |
| 26 | Test: Vitest + React Testing Library |
| 27–28 | Deploy: frontend + backend, environment variable'lar, production'da CORS |
| 29 | Uygulamanın README'si, ekran görüntüleri, son düzeltmeler |
| 30 | Değerlendirme: ne öğrendim, sırada ne var |

## Çalıştırma

[Node.js](https://nodejs.org/) 22.18+ gerekir (Vite 8 ve `.ts` dosyalarını doğrudan `node` ile çalıştırmak için).

```bash
cd hafta-1/gun1
node 01-let-const.js
```

Gün 4'ten itibaren klasörler birer Vite + React projesi:

```bash
cd hafta-1/gun4
npm install
npm run dev
```

Gün 15'ten itibaren kod [OrderInventory](https://github.com/MustafaOge/OrderInventory) reposunun `web/`
klasöründe. İki repoyu tek VS Code penceresinde açmak için [frontend.code-workspace](frontend.code-workspace)
dosyası var (**File → Open Workspace from File...**). Bunun için iki reponun yan yana klonlanmış olması gerekir:

```
Projects/
├── frontend-learning-journal/
└── OrderInventory/
```

## Kaynaklar

- [react.dev](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
