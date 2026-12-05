# Gün 12: TanStack Query

Dün elle yazdığın `useUrunler` (3 state, effect, AbortController, tekrar dene) her
veri yükleyen ekranda tekrar yazılacak türden bir kod. **TanStack Query** bunu tek bir
`useQuery` ile yapıyor, üstüne cache ve retry ekliyor.

Bugün **yeni yöntemle** çalışıyoruz: kodu sen yazmıyorsun, ne istediğini tarif ediyorsun,
AI yazıyor, sen inceliyorsun. Proje Gün 11'den kopyalandı.

## Çalıştırma

Yeni paket var (`@tanstack/react-query`), `npm install` gerekli.
Backend açık olmalı (`http://localhost:5271`).

```bash
cd hafta-2/gun12
npm install
npm run dev      # http://localhost:5173
npm run build    # tip kontrolü
npm run lint
```

## Plan (3 × 45 dk)

| Blok | Ne yapıyorsun |
|---|---|
| 1. Kavram (~20 dk) | [01-TanStackQuery.tsx](src/dersler/01-TanStackQuery.tsx): `useQuery`, `queryKey`, cache, `keepPreviousData`. Sonunda dünkü `[sorgu]` sorusunun cevabı da var. "KENDİN DENE"yi yap. |
| 2. Tarif et, AI yazsın (~40 dk) | [TARIF.md](TARIF.md)'yi kendi cümlelerinle doldur. AI'ya ver (bana ya da başka birine): "Bu tarife göre `src/alistirma/useUrunler.ts`'i TanStack Query ile yeniden yaz." Gelen kodu dosyaya koy, `npm run build`, tarayıcıda dene. |
| 3. İnceleme (~45 dk) | Aşağıdaki **inceleme soruları** (AI'nın senin için yazdığı kod hakkında), sonra [src/inceleme/](src/inceleme/)'deki 3 hata avı. |

AI'nın kodu ilk seferde tarife uymazsa ya da bir yeri anlamazsan AI'ya sor, düzelttir.
Bu da işin parçası.

## İnceleme soruları (blok 3)

AI'nın yazdığı `useUrunler.ts`'e bakarak ve tarayıcıda deneyerek cevapla. Cevapları
bu README'nin altına ya da `useUrunler.ts`'in sonuna yaz.

1. **Ne gitti?** Dünkü hâli ([useUrunlerElle.ts](src/dersler/useUrunlerElle.ts)) ile karşılaştır. Hangi state'ler, hangi satırlar artık yok? Onların işini ne yapıyor?

try-catch yapısı gitti tekrar deneme için kullanılan state gitti iptal işlemleri için Abort controllet gitti

2. **queryKey'de ne var?** İçinden bir değeri silsen ne bozulur? (Hata avı 1'e benziyor mu?)
query key de sayfa, boyut , arama var bunlar istek parametresinde değişebilecek alanlar oldukları için birini silmem farklı parametreli istek gönderdiğimde aynı sonucu almam ile sonuçlanır.

3. **Cache:** Sayfa 1 → 2 → 1'e dön (F12 → Network). 1. sayfaya dönerken istek gitti mi? Ekran nasıl davrandı?
1 sayfaya geri dönünce istek gitmedi çünkü cache alınmış verilerdi.

4. **Backend kapalı:** Backend'i durdur, sayfayı yenile. Hata kaç saniyede çıktı? Neden hemen değil? "Tekrar dene" çalışıyor mu?
hata çıkmadı.

5. **Tarife uyuyor mu?** TARIF.md'deki 6 maddeden AI'nın atladığı ya da farklı yaptığı bir şey var mı?
yok.

## Hata avı (blok 3)

Her dosyada bir AI'nın yazmış olabileceği, **derlenen ama yanlış çalışan** bir kod var.
Okuyarak bul, dosyanın altındaki soruları cevapla. Çalıştırmana gerek yok.

1. [hata1-QueryKey.ts](src/inceleme/hata1-QueryKey.ts)
2. [hata2-QueryClient.tsx](src/inceleme/hata2-QueryClient.tsx)
3. [hata3-SayfaSifirlama.tsx](src/inceleme/hata3-SayfaSifirlama.tsx): dünün konusu

## Kurallar (bugün eklenenler)

26. Sunucudan veri okumak için `useEffect` + `useState` yerine `useQuery`. (Yazma işleri, POST / PUT, Gün 21'de: `useMutation`.)
27. `queryKey`, isteği etkileyen **her** değeri içermeli. Unutulan değer değişince yeni istek gitmez, eski veri görünür.
28. `queryKey` içeriğe bakar, `useEffect` dependency'si `===`'e. Key'e nesne koymak sorun değil, dependency array'e koymak sorun.
29. `QueryClient` uygulama başına **bir** tane, component'in dışında oluşturulur.

## C# / .NET karşılıkları

| TanStack Query | .NET karşılığı |
|---|---|
| `QueryClient` (cache) | `IMemoryCache` (singleton) |
| `queryKey` | cache key (`$"urunler:{sayfa}:{arama}"`) |
| `queryFn` | cache'te yoksa çalışan factory (`GetOrCreateAsync`) |
| retry | Polly retry policy |
| `signal` | `CancellationToken` |
