# Frontend Learning Journal

C# / .NET backend geçmişimin üzerine **React + TypeScript** öğrenerek full stack geliştiriciye dönüşme sürecimin günlük kaydı.

Her hafta bir klasör (`hafta-1`, `hafta-2`, ...), içinde her gün bir klasör. Gün numaraları haftalar boyunca devam eder (`hafta-1/gun1` … `gun7`, `hafta-2/gun8` … `gun14`). Klasörlerde konu anlatımlı örnek dosyalar, alıştırmalar ve çözümler. Örneklerde C# karşılıklarını (LINQ, `Task<T>`, `readonly` vb.) not ederek ilerliyorum.

## Yol haritası (~4 hafta)

| Hafta | Odak | Durum |
|---|---|---|
| [1](hafta-1/) | JS/TS temelleri, Vite ile React projesi, component / props / state | ✅ Tamamlandı |
| [2](hafta-2/) | `useEffect`, API'den veri çekme, ürün listesi ekranı | 🟡 Devam ediyor (Gün 8/14) |
| 3 | Form, routing, sipariş oluşturma ekranı | ⚪ |
| 4 | Hata yönetimi, deploy (Vercel / Netlify) | ⚪ |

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
