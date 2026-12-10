# Gün 15: Gerçek uygulamayı kur

Bugünden itibaren kod, journal'daki gün klasörlerinde değil, kendi backend'inin reposunda:
`OrderInventory/web/`. Bugünün sonunda bu klasörde çalışan bir React uygulaması olacak ve
backend'den ürünleri çekip listeleyecek.

## 1. Brifing (~15 dk)

### Vite projesi = .NET projesi

| Frontend | .NET |
|---|---|
| `package.json` | `.csproj` (paketler + script'ler) |
| `npm install` | `dotnet restore` |
| `npm run dev` | `dotnet watch` |
| `npm run build` | `dotnet publish` (çıktı: `dist/`) |

Bunları Gün 4'ten beri kullanıyorsun. Bugün tek fark, projeyi sıfırdan AI'ya kurduracak olman.

### Tailwind + shadcn/ui: stil işini AI'ya bırakmak
 
- **Tailwind:** Stil, CSS dosyasında değil class isimlerinde yazılır: `className="flex gap-4 p-4"`.
  Ayrıntısını bilmen gerekmiyor. AI yazar, sen ekrana bakarsın. Gün 14'te gördüğün
  flex/grid fikri yeterli.
- **shadcn/ui:** Hazır component'ler (Button, Card, Input, Table...). **Önemli fark:** Bunlar
  npm paketi değil. `npx shadcn add button` komutu component'in kaynak kodunu senin projene
  kopyalar (`src/components/ui/button.tsx`). Kod artık senin, istediğin gibi değiştirebilirsin.

### Swagger'dan API tipleri: DTO'yu iki kere yazmamak

Gün 9'da `ProductDto`'yu TypeScript'te elle yazmıştın. Backend değişseydi frontend bunu fark
etmeyecekti. Artık bu işi bir araç yapacak:

- **openapi-typescript:** Backend'in `http://localhost:5271/openapi/v1.json` şemasını okuyup
  `src/api/schema.d.ts` dosyasını üretir. Backend'deki tüm endpoint'ler ve DTO'lar TS tipi olur.
- **openapi-fetch:** Bu tiplerle çalışan bir `fetch`. Endpoint yolunu yanlış yazarsan ya da
  backend'de bir alanın adı değişirse **TypeScript hata verir**.

> **.NET karşılığı:** NSwag ile Swagger'dan C# client üretmek gibi. Backend değişince tipleri
> yeniden üretirsin, derleyici neyin bozulduğunu söyler.

Vite proxy (`/api` → backend) Gün 9'daki ile aynı, CORS'a takılmamak için.

## 2. Yaptır (~75 dk)

### Hedef: bitti sayılması için

- [x] `OrderInventory/web/` altında Vite + React + TypeScript projesi var, `npm run dev` açılıyor
- [x] Tailwind çalışıyor, shadcn kurulu, en az `button` ve `card` component'leri eklenmiş
- [x] `/api` istekleri backend'e gidiyor (Vite proxy, `http://localhost:5271`)
- [x] `npm run api:tipler` gibi bir script backend'in şemasından `schema.d.ts` üretiyor
- [x] TanStack Query kurulu. Ana sayfa ürünlerin ilk sayfasını shadcn `Card`'larıyla listeliyor,
      yükleniyor ve hata durumları da var
- [x] Ürün tipi elle yazılmamış, üretilen şemadan geliyor

OrderInventory'de önce bir branch aç: `git checkout -b feat/web-kurulum`.
Backend çalışıyor olmalı, tip üretimi şemayı oradan okuyacak.

### Prompt'u sen yazıyorsun

İşte de böyle olacak. İyi bir prompt'un 4 parçası var:

```
Bağlam:   Ne var? (repo, backend, port, hangi endpoint'ler)
Hedef:    Ne istiyorum? (yukarıdaki maddeler, kendi cümlelerinle)
Kısıtlar: Hangi araçlar, nereye, neye dokunmasın? (ör. "web/ dışına dokunma")
Bitti:    Nasıl anlarım? (ör. "npm run dev'de ürünler kartlarda görünsün")
```

**İpucu:** Hepsini tek prompt'ta isteme, 3 adımda yaptır ve her adımdan sonra çalıştır:
1. Proje + Tailwind + shadcn (ekranda bir shadcn Button görünsün)
2. Proxy + tip üretimi (`schema.d.ts` oluşsun, içinde Product'ı bul)
3. TanStack Query + ürün listesi

Bir adım bozulursa hata mesajını AI'ya olduğu gibi ver. Ne yaptığını anlamadığın bir komut
çalıştırmak isterse önce sor. Kontrol için: [AI-KONTROL-LISTESI.md](../../AI-KONTROL-LISTESI.md).

## 3. Anla ve kapat (~30 dk)

Bitince bana "bitti" de. Ortaya çıkan kodun kritik 2-3 noktasını anlatacağım: bir şey
bozulursa nereye bakarsın, hangi dosya neden var.

Sonra [NOTLAR.md](NOTLAR.md)'yi doldur ve iki repoda da commit et.
