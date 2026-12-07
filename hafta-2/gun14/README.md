# Gün 14: CSS düzeni (flexbox, grid, responsive) ve hafta tekrarı

Mağazanın düzeni şimdiye kadar hazır CSS sınıflarıyla geldi. Bugün o sınıfların ne yaptığını
okuyoruz, sonra mağazanın nasıl görüneceğini sen tarif ediyorsun, AI yazıyor.
Proje Gün 12'den kopyalandı; ders ve hata avı dosyaları çıkarıldı.

## Çalıştırma

```bash
cd hafta-2/gun14
npm install
npm run dev      # http://localhost:5173  (backend açık olmalı: http://localhost:5271)
npm run build    # tip kontrolü
```

## Plan (3 × 45 dk)

| Blok | Ne yapıyorsun |
|---|---|
| 1. Kavram (~30 dk) | [01-FlexGrid.tsx](src/dersler/01-FlexGrid.tsx): butonlara basıp flex ve grid'in davranışını gör. Sonra [index.css](src/index.css)'te `Gün 14` yazan yerleri oku: mağazadaki gerçek kurallar. Dosyanın sonundaki "KENDİN DENE". |
| 2. Tarif et, AI yazsın (~45 dk) | [TARIF.md](TARIF.md)'ye mağazanın nasıl görünmesini istediğini yaz. AI'ya ver: "Bu tarife göre mağazanın düzenini yap." Tarayıcıda hem geniş ekranda hem telefon görünümünde (F12 → Ctrl+Shift+M) dene. |
| 3. Hafta tekrarı (~30 dk) | Aşağıdaki tabloyu oku, emin olmadığın satırı işaretle ve sor. Sonra 2 senaryo. |

## Blok 2'den sonra: AI'nın düzenini kontrol et

CSS'te "derlenmedi" diye bir hata yok. Yanlış CSS de sessizce çalışır, ancak bakınca görürsün.
O yüzden kontrol etmenin yolu ekrana bakmak:

- Tarifteki 4 maddenin her biri ekranda görünüyor mu? Görünmeyeni AI'ya söyle, düzelttir.
- F12 → Elements → `grid` / `flex` rozetine tıkla. AI'nın hangi kutuya ne verdiğini çizgilerle görürsün.
- Anlamadığın bir CSS satırı olursa sor. "Bu satır silinse ne değişir?" iyi bir sorudur.

## Hafta 2 tekrarı

| Gün | Ana fikir | Mağazada nerede |
|---|---|---|
| 8 | `useEffect`: render'dan **sonra** çalışan side effect, dependency array değişince tekrar çalışır | Gün 12'de yerini `useQuery` aldı ([useUrunlerElle.ts](../gun12/src/dersler/useUrunlerElle.ts)'te hâlâ duruyor) |
| 9 | `fetch` hata fırlatmaz, `res.ok`'a sen bakarsın. `AbortController` eski isteği iptal eder | [urunApi.ts](src/alistirma/urunApi.ts) |
| 10 | Custom hook: state + mantığı component'ten çıkarıp tekrar kullanmak | [useSepet.ts](src/alistirma/useSepet.ts), [useDebounce.ts](src/alistirma/useDebounce.ts) |
| 11 | Sayfalama ve arama backend'de. Debounce: her harfte değil, yazma bitince istek | `urunSayfasiGetir`, Magaza'daki `aramaDegisti` |
| 12 | `useQuery`: loading / error / retry / cache tek hook'ta. `queryKey` isteği etkileyen her değeri içerir | [useUrunler.ts](src/alistirma/useUrunler.ts) |
| 13 | Gerçek kodu okumak: bir satırın neden var olduğunu, silinince ne bozulacağını sormak | `tekrarDeneniyor` |
| 14 | Flex tek yönde, grid satır + sütun dizer. Media query ekran genişliğine göre kural değiştirir | [index.css](src/index.css) |

Emin olmadığın satır varsa sor. Hepsini tekrar okumana gerek yok.

## İki senaryo

Koda bakarak düşün, gerekirse tarayıcıda dene. Cevabı kısa yaz ya da bana anlat.

1. **AI'nın düzeni:** Ürün adı çok uzun olursa (ör. 60 karakter) ya da sepete 15 farklı ürün
   eklenirse senin tarif ettiğin düzen ne olur? Bir yer taşar, kayar ya da ezilir mi?

   Cevap:

2. **Hafta tekrarı:** Magaza'da `useDebounce`'u kaldırıp `arama`'yı doğrudan `useUrunler`'e
   versen, "klavye" yazarken ne olur? `queryKey` ve `signal` bu durumda seni ne kadar kurtarır,
   neyi kurtaramaz?

   Cevap:

## Sorularım

Kodu okurken takıldığın satırları buraya yaz (dosya + satır + neyi anlamadığın).

-

## Kurallar (bugün eklenenler)

30. Elemanlar tek yönde dizilecekse `flex`, satır + sütun olacaksa `grid`.
31. Önce kendiliğinden sığan kuralı dene (`auto-fill` + `minmax`, `flex-wrap`). Media query'yi sadece düzen gerçekten değişecekse yaz.
32. CSS'te derleme hatası yoktur, kontrolün yolu ekrana bakmaktır: F12'deki `grid` / `flex` rozetleri ve telefon görünümü.
