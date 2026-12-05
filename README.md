# Frontend Learning Journal

C# / .NET backend geçmişimin üzerine **React + TypeScript** öğrenerek full stack geliştiriciye dönüşme sürecimin günlük kaydı.

Her hafta bir klasör (`hafta-1`, `hafta-2`, ...), içinde her gün bir klasör. Gün numaraları haftalar boyunca devam eder (`hafta-1/gun1` … `gun7`, `hafta-2/gun8` … `gun14`). Klasörlerde konu anlatımlı örnek dosyalar, alıştırmalar ve çözümler. Örneklerde C# karşılıklarını (LINQ, `Task<T>`, `readonly` vb.) not ederek ilerliyorum.

## Yol haritası (30 gün)

Hedef: kendi .NET backend'ime (OrderInventory) React ile CRUD ekranları yazabilmek. 30. günün sonunda canlıda çalışan bir uygulama.

| Hafta | Odak | Durum |
|---|---|---|
| [1](hafta-1/) | JS/TS temelleri, Vite ile React projesi, component / props / state | ✅ Tamamlandı |
| [2](hafta-2/) | `useEffect`, gerçek API, custom hook, TanStack Query, CSS | 🟡 Devam ediyor (Gün 11/14) |
| 3 | Routing, global state (sepet), formlar, sipariş oluşturma | ⚪ |
| 4 | Admin CRUD, hata yönetimi, login, test, deploy | ⚪ |
| 5 | Son rötuşlar ve değerlendirme (Gün 29–30) | ⚪ |

### Günlük çalışma düzeni

Günde **3 × 45 dk**. Gün 12'den itibaren yöntem: **ben tarif ederim, AI yazar, ben incelerim.**
İleride kodu çoğunlukla AI yazacak; asıl beceri onu okuyup yanlışını görebilmek.

1. **Kavram** (~20 dk): kısa ders dosyası, sadece "neden böyle çalışıyor"
2. **Tarif et, AI yazsın** (~40 dk): özelliği kendi cümlelerimle tarif ederim (`TARIF.md`), kodu AI yazar, ben çalıştırırım
3. **İnceleme** (~45 dk): yazılan kod hakkında "ne zaman çalışır, ne bozulur" soruları ve içine bilerek hata konmuş kodlarda hata avı

Gün 4–11 arası klasik düzendeydi: ders dosyaları + adım adım elle yazılan alıştırmalar.

### Gün gün plan

| Gün | Konu |
|---|---|
| 1–3 | ✅ JS (ES6+, array metotları, async/await), TypeScript temelleri |
| 4–7 | ✅ React: JSX, component, props, state, olaylar, immutability, state'i yukarı taşıma |
| 8 | ✅ `useEffect`, mock API |
| 9 | ✅ Gerçek API, hata durumu, `AbortController` |
| 10 | ✅ Custom hook: `useDebounce`, `useUrunler`, `useSepet` |
| 11 | ✅ Sayfalama ve backend'de arama |
| 12 | TanStack Query: loading / error / retry tek hook'ta |
| 13 | Kalıcı uygulamaya geçiş (`order-inventory-web`), mağaza oraya taşınır |
| 14 | CSS: flexbox, grid, responsive; hafta tekrarı |
| 15 | React Router: sayfalar ve menü |
| 16 | Ürün detay sayfası, URL parametreleri |
| 17 | Sepeti global yap: Context + `useReducer` |
| 18 | Sepeti `localStorage`'da sakla, hafta tekrarı |
| 19 | Formlar: elle controlled form ve validation |
| 20 | `react-hook-form` + `zod` |
| 21 | Sipariş oluşturma (POST), backend hatalarını forma yansıtma |
| 22 | Admin: ürün ekle / düzenle / sil |
| 23 | Hata yönetimi: toast bildirimleri, error boundary |
| 24 | Login (JWT), token'ı isteklere ekleme |
| 25 | Korumalı sayfalar, çıkış yapma |
| 26 | Test: Vitest + React Testing Library ile ilk testler |
| 27 | Deploy: frontend (Vercel), environment variable'lar |
| 28 | Deploy: backend, production'da CORS |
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

## Kaynaklar

- [react.dev](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
