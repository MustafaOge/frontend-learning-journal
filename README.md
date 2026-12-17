# Frontend Learning Journal

C# / .NET backend geçmişimin üzerine **React + TypeScript** öğrenerek full stack geliştiriciye dönüşme sürecimin günlük kaydı.

Her hafta bir klasör (`hafta-1`, `hafta-2`, ...), içinde her gün bir klasör. Gün numaraları haftalar boyunca devam eder (`hafta-1/gun1` … `gun7`, `hafta-2/gun8` … `gun14`). Gün 14'e kadar klasörlerde ders dosyaları ve alıştırmalar var. Gün 15'ten itibaren kod gerçek uygulamada ([OrderInventory](https://github.com/MustafaOge/OrderInventory) reposunun `web/` klasörü), buradaki gün klasörlerinde sadece brifing ve günlük notlarım duruyor.

## Yol haritası

Hedef: kendi .NET backend'ime (OrderInventory) React ile CRUD ekranları yazabilmek. Gün 23'ün sonunda canlıda çalışan bir uygulama.

| Hafta | Odak | Durum |
|---|---|---|
| [1](hafta-1/) | JS/TS temelleri, Vite ile React projesi, component / props / state | ✅ Tamamlandı |
| [2](hafta-2/) | `useEffect`, gerçek API, custom hook, TanStack Query, CSS | ✅ Tamamlandı |
| [3](hafta-3/) | Gerçek uygulama, routing, form, mutation, giriş (JWT) | 🟡 |
| 4 | Deploy | ⚪ |

### Çalışma yöntemi (Gün 16–19)

Hedefim full stack (.NET + React). İşte AI ile çalışacağım ama AI'nın yazdığını yargılayabilmem için
önemli kısmı bir kez kendim yazmış olmam gerekiyor. Ayrım kuralım:
**"Bunu bir bug'da ya da mülakatta kafamda çalıştırmam gerekir mi?"** Evet ise elle yazarım, hayır ise AI yazar.

| Ben yazarım (mantık, akış) | AI yazar (görünüm, kurulum) |
|---|---|
| state, props, veri akışı | Tailwind class'ları, shadcn component'leri |
| `useQuery` / `useMutation`, loading / error | config, paket kurulumu |
| routing, URL'deki state | API tiplerinin üretilmesi |
| form mantığı, validation, submit | layout, ikonlar, responsive |
| auth akışı, token, korumalı sayfa | tekrar eden boilerplate |

Her gün gerçek uygulamaya **bir özellik**, günde **3 × 45 dk**:

1. **Brifing** (~15 dk): o günün 2-3 kavramı, .NET karşılıklarıyla.
2. **Ben yazarım** (~60 dk): özelliğin mantığını AI'ya kod yazdırmadan yazarım; ekran çirkin olabilir.
   Takılırsam kod değil ipucu isterim (ipucu → kavram → pseudo code).
3. **AI rötuşu** (~15 dk): çalışan kodu "güzelleştir, mantığa dokunma" diye AI'ya veririm, `git diff` ile kontrol ederim.
4. **Review** (~30 dk): kodum PR gibi incelenir, 1-2 şeyi düzeltirim, `NOTLAR.md`, commit.

Haftada bir **AI'sız prova** (45 dk): küçük bir ekranı sıfırdan, AI'sız yazarım. Mülakat provası.
AI'nın kodunu kontrol ederken baktığım şeyler [AI-KONTROL-LISTESI.md](AI-KONTROL-LISTESI.md)'de.

**Hazır sayılmam için:** liste + arama + detay + form ekranını AI'sız ~45 dakikada yazabilmek,
bir bug'ı Network / Console / React DevTools ile bulabilmek, AI'nın kodundaki yanlışı gerekçesiyle gösterebilmek.

Gün 1–11 klasik düzendeydi (ders dosyası + elle alıştırma), Gün 12–14 "tarif et, AI yazsın, incele",
Gün 15 "AI'ya yaptır" denemesiydi.

**Gün 20'de** 45 dakikalık bir kod inceleme pratiği yapıyorum. Beklenen davranışı tarif ediyorum,
kodu AI yazıyor. Başarı ve hata akışlarını kodda takip edip tarayıcıda doğruluyorum.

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
| 15 | ✅ [Gerçek uygulamayı kur](hafta-3/gun15/README.md): Vite + Tailwind + shadcn/ui, Swagger'dan API tipleri, ilk ürün listesi |
| 16 | ✅ [Routing: ürün detay sayfası](hafta-3/gun16/README.md), 404 |
| 17 | ✅ [Ürün ekleme formu](hafta-3/gun17/README.md): `react-hook-form` + `zod`, `useMutation`, cache invalidation |
| 18 | ✅ [Ürün düzenleme formu](hafta-3/gun18/README.md), backend hatasını forma yansıtma. Gün sonu: **kontrol noktası** |
| 19 | ✅ [Ürün silme + sipariş verme](hafta-3/gun19/README.md) |
| 20 | ✅ [Giriş formu ve çıkış](hafta-3/gun20/README.md), JWT'yi React state'inde tutma, AI kodunu inceleme. Elle pratik: `&&` ile koşullu render, prop ile indirme, `AuthContext` + `useAuth` |
| 21 | ✅ [Token'ı API'ye gönderme, korumalı sayfalar](hafta-3/gun21/README.md): `onLogin` prop'unu `useAuth`'a taşıma, middleware, `RequireAuth`, ürün yönetimi için korumalı endpoint'ler |
| 22 | ✅ [Backend'i canlıya alma](hafta-3/gun22/README.md): environment variable'lar, CORS, Neon + Render |
| 23 | ✅ [Frontend'i canlıya alma](hafta-3/gun23/README.md): canlı API adresi, production'da CORS, canlıda son kontrol |

Sonraya kalanlar: sepet (`localStorage`), toast / error boundary, Vitest, README ve ekran görüntüleri.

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
