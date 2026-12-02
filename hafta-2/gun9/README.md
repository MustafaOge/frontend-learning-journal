# Gün 9: Gerçek API, hata ve iptal

Dün mağaza mock API'den yükleniyordu. Bugün **OrderInventory** backend'ine bağlanıyor.
Gerçek backend'le üç yeni dert geliyor: CORS, hata durumları ve sırası karışan cevaplar.

Proje ayarları ve alıştırma dosyaları Gün 8'den kopyalandı. `vite.config.ts`'e
`/api` proxy'si eklendi.

## Backend'i hazırla (bir kez)

OrderInventory projesinde, bağlantı cümlesi artık `user-secrets`'ta duruyor
(appsettings'te şifre yok). Ayarlı değilse API her istekte **500** döner:

```bash
cd OrderInventory
dotnet user-secrets set "ConnectionStrings:DefaultConnection" \
  "Host=localhost;Port=5432;Database=OrderInventoryDb;Username=postgres;Password=<şifren>" \
  --project src/OrderInventory.Api

# Tablolar yoksa:
dotnet ef database update --project src/OrderInventory.Infrastructure --startup-project src/OrderInventory.Api

dotnet run --project src/OrderInventory.Api --launch-profile http   # http://localhost:5271
```

Docker Compose ile çalıştırıyorsan port 8080: `vite.config.ts`'teki `BACKEND_URL`'i değiştir.

Backend çalışırken örnek ürünleri ekle (Klavye, Mouse, Monitör...):

```bash
cd hafta-2/gun9
npm run urunleri-yukle
```

İkinci kez çalıştırmak zarar vermez, aynı SKU'lu ürünler atlanır.

## Çalıştırma

```bash
cd hafta-2/gun9
npm install      # ilk seferde
npm run dev      # http://localhost:5173
npm run build    # tip kontrolü
npm run lint
```

Bugün **F12 → Console** ve **F12 → Network** açık dursun. Backend'i ara ara
bilerek durdurup (Ctrl+C) tekrar başlatacağız.

## Okuma sırası

1. [src/dersler/01-Fetch.tsx](src/dersler/01-Fetch.tsx): `fetch`, `res.ok`, 404'ün neden hata fırlatmadığı, CORS ve proxy
2. [src/dersler/02-YuklemeHataVeri.tsx](src/dersler/02-YuklemeHataVeri.tsx): üç durum, `try / catch / finally`, "Tekrar dene"
3. [src/dersler/03-YarisVeIptal.tsx](src/dersler/03-YarisVeIptal.tsx): race condition, bayrakla yok sayma, `AbortController`
4. **Alıştırma:** önce [src/alistirma/Magaza.tsx](src/alistirma/Magaza.tsx)'nın başındaki dünkü geri bildirimi oku
   - GÖREV 1: [urunApi.ts](src/alistirma/urunApi.ts) gerçek `fetch`, `ProductDto` → `Urun` çevirisi
   - GÖREV 2: Magaza'da hata durumu ve "Tekrar dene"
   - GÖREV 3: `AbortController` ile isteği iptal et
   - Bonus: Aramayı backend yapsın, debounce ile (dünün bonusu)

Dünden kalan: `gun8`'deki GÖREV 4 (Kampanya geri sayımı) isteğe bağlı.

## Kurallar (bugün eklenenler)

12. `fetch` sadece cevap **hiç gelmezse** hata fırlatır. 404 ve 500'ü `res.ok` ile **sen** kontrol edersin.
13. `await res.json()` ile yazdığın tip bir **söz**, kontrol değil. Backend alan adını değiştirirse TS bilmez.
14. Backend'in DTO'sunu ekranın tipine **tek bir yerde** çevir (`urunApi.ts`). Component'ler backend'in isimlerini bilmesin.
15. Veri yükleyen her ekranda üç durum var: **yükleniyor, hata, veri**. Boş liste dördüncüsü.
16. Dependency'ye bağlı istek atan effect'te cleanup ile **eski isteği iptal et** (`AbortController`). `AbortError` hata değildir, kullanıcıya gösterme.

## C# / .NET karşılıkları

| React / tarayıcı | .NET karşılığı |
|---|---|
| `await fetch(url)` | `await http.GetAsync(url)` |
| `res.ok` | `res.IsSuccessStatusCode` |
| `if (!res.ok) throw ...` | `res.EnsureSuccessStatusCode()` |
| `await res.json()` | `await res.Content.ReadFromJsonAsync<T>()` (ama C# tipi gerçekten kontrol eder) |
| `catch (e)`: `e` tipi `unknown` | `catch (Exception e)` |
| `new AbortController()` | `new CancellationTokenSource()` |
| `fetch(url, { signal })` | `GetAsync(url, cts.Token)` |
| `controller.abort()` | `cts.Cancel()` |
| `e.name === "AbortError"` | `OperationCanceledException` |
| `dtoToUrun(dto)` | AutoMapper `Map<Urun>(dto)` |
| Vite proxy | (geliştirmede) YARP / reverse proxy |

## Bugün ne zaman "oturdu" sayılır?

- 01'de dört butondan hangilerinin `catch`'e düşeceğini basmadan **tahmin** edebiliyorsan,
- Backend kapalıyken mağazada hata ve "Tekrar dene" çıkıyor, backend'i açıp butona basınca **sayfa yenilemeden** ürünler geliyorsa,
- 03'te "bayrak" ile "abort" arasındaki farkı kendi cümlenle anlatabiliyorsan,

gerçek API ile çalışmak tamam. Bonus ekstra.

## Not

Bu kalıbı (yükleniyor / hata / veri / iptal / tekrar dene) gerçek projelerde genelde
[TanStack Query](https://tanstack.com/query) gibi bir kütüphane yazar. Önce elle
yazıyoruz ki kütüphane geldiğinde neyi senin yerine yaptığını bilesin.

## AI ile review

Bitirince şunu sor:
> "urunApi.ts'te hata kontrolüm eksik mi, DTO çevirim doğru mu? Magaza'daki effect'te iptal ve hata durumlarını doğru ayırıyor muyum, kullanıcı hiç sonsuza kadar 'yükleniyor' görebilir mi?"

## Kaynak

- [MDN: Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [MDN: AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
- [react.dev: Fetching data (You Might Not Need an Effect)](https://react.dev/learn/you-might-not-need-an-effect#fetching-data)
- [Vite: server.proxy](https://vite.dev/config/server-options#server-proxy)
