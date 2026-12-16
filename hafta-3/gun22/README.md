# Gün 22: Backend'i canlıya al

Gün sonunda:
- API internette çalışıyor olacak: `https://<servis-adın>.onrender.com`
- Verisi bulutta bir PostgreSQL'de duracak.
- Frontend, hangi backend'e bağlanacağını bir ayardan okuyacak.

Frontend'i yarın (Gün 23) yayınlıyoruz. Bugün yazacağın kod tek satır, asıl konu o satırın neden gerektiği.

Yeni olan iki şey var: **environment variable** ve **CORS**.

| Parça | Nerede çalışacak | Ücretsiz planın sınırı |
|---|---|---|
| Backend | [Render](https://render.com/docs/free) | 15 dk istek gelmezse uyur, sonraki ilk istek ~1 dk sürer |
| Veritabanı | [Neon](https://neon.com/docs/introduction/free-plan) | 1 GB |
| Frontend (yarın) | [Cloudflare Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/react/) | Statik dosya istekleri ücretsiz |

Cloudflare'in ücretsiz planı .NET çalıştırmadığı için backend Render'da. Render'ın kendi ücretsiz PostgreSQL'i 30 gün sonra kapandığı için veritabanını Neon'da açıyoruz.

## Başlamadan önce (5 dk)

`/home/mustafaoge/Projects/OrderInventory` içinde:

```bash
git checkout main
git merge feat/protected-routes
git push
git checkout -b feat/deploy
```

## 1. Brifing (~15 dk)

### Bugüne kadar neden ayar gerekmedi?

`client.ts`'te adres yok, istekler `/api/...` diye gidiyor. `npm run dev` çalışırken Vite bunları
`localhost:5271`'e iletiyor (`vite.config.ts` → `proxy`). Bu proxy **sadece geliştirirken var**.
Canlıda frontend ve backend iki ayrı adreste duracak, frontend'in backend'in adresini bilmesi gerekecek.

### Environment variable: ortama göre değişen ayar

Kod aynı kalır, değer ortama göre değişir. Başka bir konudan örnek:

```bash
# web/.env.local
VITE_SUPPORT_EMAIL=test@example.com
```

```tsx
<a href={`mailto:${import.meta.env.VITE_SUPPORT_EMAIL}`}>Destek</a>
```

Bilmen gereken üç kural:

1. Adı `VITE_` ile başlamalı, yoksa kodda `undefined` gelir.
2. Değer **build sırasında** koda yazılır. Değiştirince `npm run dev`'i yeniden başlatman,
   canlıda yeniden build alman gerekir.
3. **Gizli değildir.** Build'in içine yazıldığı için siteyi açan herkes görebilir. API adresi olur,
   şifre olmaz. Şifreler backend'in environment variable'larında durur.

### CORS: tarayıcı "bu site o API'yi okuyabilir mi?" diye sorar

**Origin** = protokol + alan adı + port. `http://localhost:5173` ile `http://localhost:5271`
portları farklı olduğu için iki ayrı origin'dir.

Bir sayfa başka bir origin'e istek atınca, tarayıcı cevapta şu header'ı arar:

```
Access-Control-Allow-Origin: http://localhost:5173
```

Yoksa cevabı JavaScript'e vermez ve Console'a CORS hatası yazar.

| Soru | Cevap |
|---|---|
| Kuralı kim uyguluyor? | Tarayıcı. `curl` ile aynı istek sorunsuz çalışır |
| İzni kim veriyor? | Backend. Frontend kodunu değiştirerek çözülmez |
| API'yi korur mu? | Hayır. Yetkisiz isteği dünkü token kontrolü durdurur |

**Preflight:** `Authorization` header'ı olan ya da JSON gönderen isteklerden önce tarayıcı bir
`OPTIONS` isteği atıp izin sorar. Network'te aynı adrese iki istek görürsen sebebi bu.

## 2. Sen yap (~75 dk)

### Adım 1: Backend adresini ayardan oku (10 dk)

| | |
|---|---|
| **Dosya** | `/home/mustafaoge/Projects/OrderInventory/web/src/api/client.ts` |
| **Şu an** | `createClient<paths>()` |
| **Olacak** | `createClient`'a `baseUrl` alanı olan bir nesne ver. Değeri `VITE_API_URL` ayarından gelsin |

Ayar yoksa `baseUrl` boş kalır ve istekler eskisi gibi proxy'den geçer.

**Ekranda:** değişiklik yok. **Kontrol:** Backend ve `npm run dev` açıkken ürün listesi hâlâ geliyor.

### Adım 2: CORS hatasını gör (10 dk)

`/home/mustafaoge/Projects/OrderInventory/web/.env.local` dosyasını oluştur (git'e girmez):

```bash
VITE_API_URL=http://localhost:5271
```

`npm run dev`'i durdurup yeniden başlat, listeyi aç.

**Kontrol:**
- Ürün listesi **gelmiyor**. Doğru sonuç bu.
- Console'da `blocked by CORS policy` yazıyor.
- Network'te istek artık `localhost:5173`'e değil `localhost:5271`'e gidiyor.

Yarın canlıda göreceğin durumun aynısını kendi bilgisayarında görmüş oldun.
Bana **"CORS hatasını gördüm"** de.

### Adım 3: Backend hazırlığı (ben yapıyorum)

| Ne | Neden |
|---|---|
| CORS izni, izinli adresler ayardan okunuyor | Bugün `localhost:5173`, yarın canlı site |
| Giriş canlıda da çalışıyor, bilgiler ayardan okunuyor | Şu an sadece Development'ta var, canlıda ürün eklenemezdi |
| Girişte dakikalık deneme sınırı | Adres herkese açık olacak, şifre denemesi zorlaşsın |

**Kontrol:** Backend'i yeniden başlat → liste geliyor, Console temiz. Giriş yapıp ürün ekle →
Network'te önce `OPTIONS`, sonra `POST` görünüyor.

Sonra `.env.local`'i sil ve `npm run dev`'i yeniden başlat. Günlük çalışmada proxy yeterli.
Değişiklikleri commit'leyip `main`'e alıyoruz, çünkü Render `main`'i yayınlayacak.

### Adım 4: Veritabanını aç (20 dk)

1. [neon.com](https://neon.com)'da hesap aç, yeni proje oluştur. Bölge olarak Frankfurt'u seç.
2. **Connect** ekranında **connection pooling'i kapat** ve .NET biçimindeki connection string'i kopyala.
   Şuna benzer:

   ```
   Host=ep-....neon.tech;Database=neondb;Username=...;Password=...;SSL Mode=Require
   ```

   `postgresql://` ile başlıyorsa yanlış biçim, uygulama onu okuyamaz.
   Başında ve sonunda tırnak (`"`) varsa sil, yoksa `Format of the initialization string` hatası alırsın.

3. Tabloları oluştur. `/home/mustafaoge/Projects/OrderInventory` içinde sırayla çalıştır:

   ```bash
   docker build --target migrate -t orderinventory-migrate .
   read -rs ConnectionStrings__DefaultConnection   # yapıştır, Enter'a bas (ekranda görünmez)
   export ConnectionStrings__DefaultConnection
   docker run --rm -e ConnectionStrings__DefaultConnection orderinventory-migrate
   unset ConnectionStrings__DefaultConnection
   ```

**Kontrol:** Son satırlarda `Done.` yazıyor. Neon'daki **Tables** ekranında tablolar görünüyor, içleri boş.

> Connection string'in içinde şifre var. Bana, commit'e ya da ekran görüntüsüne koyma. Repo herkese açık.

### Adım 5: Backend'i yayınla (30 dk)

[render.com](https://render.com)'a GitHub ile gir → **New → Web Service** → `OrderInventory` reposu.

| Alan | Değer |
|---|---|
| Language / Runtime | Docker |
| Branch | `main` |
| Region | Frankfurt (sonradan değişmiyor) |
| Instance type | Free |

Environment variable'lar:

| Ad | Değer |
|---|---|
| `ConnectionStrings__DefaultConnection` | Neon'dan aldığın connection string |
| `Login__Email` | Giriş için kullanacağın e-posta |
| `Login__Password` | **Yeni ve güçlü** bir şifre, başka yerde kullanmadığın |
| `Login__SigningKey` | `openssl rand -base64 32` çıktısı |
| `PORT` | `8080` |

Addaki iki alt çizgi (`__`) iç içe ayar demek: `Login__Email`, `Login` bölümünün `Email` alanı.

**Kontrol** (`<adres>` yerine Render'ın verdiği adresi yaz):

- Tarayıcıda `https://<adres>/api/Product/GetAllProducts` → boş bir ürün listesi (JSON) geliyor.
- Terminalde aşağıdaki komut → `401` yazıyor.

  ```bash
  curl -s -o /dev/null -w '%{http_code}\n' -X DELETE https://<adres>/api/Product/1
  ```

- Ana adres (`https://<adres>/`) → 404. Orada bir sayfa yok, bu normal.

**Çalışmazsa** önce Render'daki **Logs** sekmesine bak:

| Gördüğün | Muhtemel sebep |
|---|---|
| Deploy "port" hatasıyla duruyor | `PORT` eksik ya da 8080 değil |
| Liste 500 dönüyor | Connection string yanlış ya da Adım 4'teki tablolar oluşmamış |
| İlk istek çok yavaş | Servis uyuyordu, ~1 dk bekle |

### Bitti sayılması için

- [ ] `.env.local` yokken yerelde her şey eskisi gibi çalışıyor
- [ ] Canlı adreste ürün listesi 200 dönüyor
- [ ] Canlı adreste token'sız silme 401 dönüyor
- [ ] Repoda connection string, şifre ya da anahtar yok

**Bilinen sınır:** Sipariş vermek giriş istemiyor, canlıda da öyle kalıyor. Adresi bilen herkes sipariş oluşturabilir.

## 3. AI rötuşu

Bugün yok, görünüm değişmedi.

## 4. Review (~20 dk)

"Bitti" de ve canlı adresi yaz, birlikte kontrol edelim. Sonra commit.

**Mülakat sorusu:** "Frontend'de CORS hatası aldın. Sorunu nerede çözersin, neden?"
Cevabı Adım 2 ve 3'te gördüğün şeyle anlat.

**Gün 23:** Frontend'i yayınla. `VITE_API_URL` bu kez canlı adres olacak, CORS iznine de yeni sitenin
adresini ekleyeceğiz.
