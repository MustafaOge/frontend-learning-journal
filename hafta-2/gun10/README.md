# Gün 10: Custom hook

Magaza.tsx büyüdü: 4 state, 2 effect ve sepet fonksiyonları aynı dosyada. Bugün bu
mantığı **custom hook**'lara taşıyoruz. C#'taki "extract method"un React'taki karşılığı.

Bugün yeni bir kavram yok, sadece kodu düzenliyoruz (refactoring). Ekranda hiçbir şey
değişmeyecek. Proje Gün 9'dan kopyalandı.

## Çalıştırma

Backend açık olmalı (Gün 9 README'sindeki gibi, `http://localhost:5271`).

```bash
cd hafta-2/gun10
npm install      # ilk seferde
npm run dev      # http://localhost:5173
npm run build    # tip kontrolü
npm run lint
```

## Plan (3 × 45 dk)

| Blok | Ne yapıyorsun |
|---|---|
| 1. Okuma | [01-CustomHook.tsx](src/dersler/01-CustomHook.tsx): hook nedir, kuralları. [02-UseDebounce.tsx](src/dersler/02-UseDebounce.tsx): yazmayı bırakınca güncellenen değer. |
| 2. Alıştırma | [Magaza.tsx](src/alistirma/Magaza.tsx)'nın başındaki geri bildirimi oku. GÖREV 1 ([useBelgeBasligi.ts](src/alistirma/useBelgeBasligi.ts)) ve GÖREV 2 ([useUrunler.ts](src/alistirma/useUrunler.ts)) |
| 3. Alıştırma | GÖREV 3 ([useDebounce.ts](src/alistirma/useDebounce.ts)), iki "Cevap:" sorusu. Zaman kalırsa bonus. |

Takılırsan dosyadaki adımlar sırayla gidiyor. Bir adımda kalırsan bana hangi adımda
olduğunu yaz, ipucu veririm.

## Kurallar (bugün eklenenler)

17. Custom hook, adı `use` ile başlayan ve içinde hook çağıran bir fonksiyondur.
18. Hook'lar sadece component'in **en üstünde** çağrılır. `if`, `for` veya iç fonksiyonun içinde çağrılmaz.
19. Custom hook **mantığı** paylaştırır, **state'i** değil. İki component aynı hook'u çağırırsa her biri kendi state'ini alır.
20. Debounce: değer değişince hemen değil, bir süre daha değişmezse güncelle. Cleanup'ta `clearTimeout`.

## C# / .NET karşılıkları

| React | .NET karşılığı |
|---|---|
| Custom hook'a çıkarmak | Extract method / bir service sınıfına taşımak |
| Hook'un döndürdüğü nesne (`{ urunler, tekrarDene }`) | Sınıfın public üyeleri |
| Hook'un içindeki state'ler (`denemeNo`) | `private` alanlar |
| Her çağrı kendi state'ini alır | Her `new` ayrı bir nesne oluşturur |
| `setTimeout` / `clearTimeout` | `Task.Delay` + `CancellationToken` |
