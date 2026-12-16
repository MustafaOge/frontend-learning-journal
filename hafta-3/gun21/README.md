# Gün 21: Token'ı API'ye gönder, sayfaları koru

Gün sonunda:
- Giriş yapmadan ürün eklenemeyecek, düzenlenemeyecek, silinemeyecek. Bunu **sunucu** engelleyecek.
- Giriş yapınca token her isteğe kendiliğinden eklenecek.
- Giriş yapmadan `/urunler/yeni` açılırsa giriş sayfasına gidilecek.

Yeni olan iki şey var: **middleware** (her isteğin geçtiği tek nokta) ve **korumalı route**.

## Başlamadan önce (10 dk)

**1. Sorunu gör.** Backend ve `npm run dev` açıkken, giriş **yapmadan** adres çubuğuna
`/urunler/yeni` yaz, bir ürün ekle. Ekleniyor. Dün sadece butonu gizledik, kapı hâlâ açık.

**2. Branch aç.** `/home/mustafaoge/Projects/OrderInventory` içinde:

```bash
git checkout main
git merge feat/giris
git push
git checkout -b feat/protected-routes
```

`main`'e Gün 19 da henüz alınmamıştı. `feat/giris` onun üstüne kurulduğu için bu merge ikisini birden alır.

**3.** Bana **"branch hazır"** de. Backend'i (Adım 0) ben yapacağım.

## 1. Brifing (~15 dk)

### Sunucu seni nereden tanıyor?

Sunucu bir önceki isteği hatırlamaz. Her istekte kim olduğunu yeniden söylemen gerekir.
Bunun yeri `Authorization` header'ı:

```
Authorization: Bearer eyJhbGciOi...
```

Header yoksa ya da token geçersizse sunucu **401** döner.

| | Ne işe yarar | Güvenlik sağlar mı? |
|---|---|---|
| Butonu gizlemek, sayfayı korumak | Kullanıcı yapamayacağı işi görmez | Hayır, istek elle de atılabilir |
| Sunucunun token'ı kontrol etmesi | Yetkisiz isteği reddeder | **Evet** |

### Middleware: her isteğin geçtiği tek nokta

Header'ı her hook'a tek tek yazmak yerine `api` nesnesine bir kez söylüyoruz.
Başka bir konudan örnek, her isteğe seçili dili ekliyor:

```ts
let language: string | null = null

export function setLanguage(value: string | null) {
  language = value
}

api.use({
  onRequest({ request }) {                                // her istek gitmeden önce çalışır
    if (language) request.headers.set('Accept-Language', language)
    return request
  },
})
```

**Neden `useAuth()` değil de düz bir değişken?** Hook'lar sadece component'lerin ve başka hook'ların
içinde çağrılabilir. `client.ts` ikisi de değil. O yüzden token'ın bir kopyasını ona biz veriyoruz.

### Korumalı route: `<Navigate>`

`navigate('/')` bir olaydan sonra çağrılır (tıklama, `onSuccess`). `<Navigate to="/" />` ise bir
component'tir: render edildiği anda yönlendirir. Örnek, sepet boşsa ödeme sayfasını açmıyor:

```tsx
export function RequireCart({ children }: { children: ReactNode }) {
  const { items } = useCart()
  if (items.length === 0) return <Navigate to="/sepet" replace />
  return children
}

<Route path="/odeme" element={<RequireCart><Checkout /></RequireCart>} />
```

`children`, etiketin arasına yazılan şeydir. Burada `<Checkout />`. `replace` de korumalı adresi
geçmişte bırakmaz, böylece "geri" tuşu kullanıcıyı aynı yere takmaz.

## 2. Sen yaz (~60 dk)

Yollar `/home/mustafaoge/Projects/OrderInventory/web/src/` klasörüne göre. Import'larda takılma,
VS Code'un önerisini (Ctrl + .) kabul et.

### Adım 0: Backend kontrolü (ben yapıyorum)

| İşlem | Giriş gerekli mi? |
|---|---|
| Ürün ekle, düzenle, sil | Evet, yoksa 401 |
| Ürünleri listele, detayı gör | Hayır |
| Sipariş ver, siparişi gör | Hayır, bugün açık kalıyor |

**Kontrol:** Backend'i yeniden başlat, giriş yap, ürün eklemeyi dene →
"Ürün eklenemedi (HTTP 401)". Giriş yaptın ama token'ı henüz göndermiyorsun, bu yüzden doğru sonuç.

### Adım 1: `onLogin` prop'unu kaldır (10 dk)

`AuthContext` varken `App`'in `Login`'e `setToken` taşımasına gerek yok.

| Dosya | Ne değişecek |
|---|---|
| `features/auth/Login.tsx` | `onLogin` prop'u gitsin. `setToken`'ı `useAuth()`'tan al, `onSuccess`'te `onLogin(token)` yerine onu çağır |
| `App.tsx` | `<Login onLogin={setToken} />` → `<Login />` |

**Ekranda:** değişiklik yok. **Kontrol:** Giriş yap → menüde hâlâ "Çıkış yap" görünüyor.

### Adım 2: 401 için anlaşılır mesaj (5 dk)

`features/products/` içindeki üç hook'a (`useCreateProduct`, `useUpdateProduct`, `useDeleteProduct`)
409 ve 404 satırlarının yanına birer satır ekle:

| Backend cevabı | `mutationFn` ne yapar |
|---|---|
| 401 | `throw new Error('Oturum geçersiz, yeniden giriş yapın')` |

Bunu token'ı göndermeden **önce** yapıyoruz, çünkü 401'i şu an kolayca görebiliyorsun.

**Kontrol:** Giriş yap → ürün ekle → formda yeni mesaj görünüyor, yazdıkların duruyor.

### Adım 3: Token'ı her isteğe ekle (25 dk)

**3a. `api/client.ts`**: brifingdeki dil örneğinin aynısı. `api` tanımının altına:

| | |
|---|---|
| **Değişken** | `let accessToken: string \| null = null` |
| **Fonksiyon** | `export function setAccessToken(token: string \| null)`, değişkeni günceller |
| **Middleware** | token varsa `Authorization` header'ına `` `Bearer ${accessToken}` `` yazar |

`Bearer` ile token arasında **bir boşluk** var. **Ekranda:** değişiklik yok, kimse henüz
`setAccessToken`'ı çağırmıyor.

**3b. `features/auth/AuthContext.tsx`**: token değişince `client.ts`'in de haberi olsun.
State'in setter'ının adını `setTokenState` yap, sonra `setToken` adında kendi fonksiyonunu yaz:

```tsx
const [token, setTokenState] = useState<string | null>(null)

function setToken(newToken: string | null) {
  // 1. client.ts'e haber ver
  // 2. state'i güncelle
}
```

`value={{ token, setToken }}` aynı kalıyor. Bu yüzden `Login` ve "Çıkış yap" butonu hiç değişmeden
ikisini birden yapmış oluyor.

**Kontrol:** Önce sayfayı yenile (F5) ve yeniden giriş yap.
- Ürün ekle → 201, listeye dönüyor.
- Network → `CreateProduct` → Headers → Request Headers: `Authorization: Bearer ...` var.
- Çıkış yap → bir ürüne tıkla → o istekte `Authorization` yok.

### Adım 4: Korumalı sayfalar (15 dk)

| | |
|---|---|
| **Dosya** | `features/auth/RequireAuth.tsx` (yeni) |
| **Component** | `export function RequireAuth({ children }: { children: ReactNode })` |
| token yok | `/giris` adresine yönlendirir |
| token var | `children`'ı gösterir |

Sonra `App.tsx`'te `/urunler/yeni` ve `/urunler/:id/duzenle` route'larını `<RequireAuth>` ile sar.

**Kontrol:**
- Giriş yapmadan adres çubuğuna `/urunler/yeni` yaz → giriş sayfası açılıyor.
- Giriş yap → "Yeni ürün ekle" → form açılıyor. O sayfadayken "Çıkış yap" → giriş sayfasına düşüyorsun.

İkincisinde `navigate` yazmadın. Token `null` olunca `RequireAuth` yeniden render oldu ve
`<Navigate>` döndürdü.

### Bitti sayılması için

- [ ] Giriş yapınca ekle, düzenle ve sil çalışıyor
- [ ] Bu üç istekte `Authorization` header'ı var, çıkış yapınca yok
- [ ] Giriş yapmadan korumalı iki adres de giriş sayfasına gidiyor
- [ ] Liste, detay ve sipariş giriş yapmadan da çalışıyor
- [ ] `npm run build` ve `npm run lint` temiz

**Bilinen sınırlar:** F5 atınca oturum kapanıyor, çünkü token sadece bellekte. Token ~15 dakika geçerli.
Süresi dolunca Adım 2'deki mesajı görürsün; çıkış yapıp yeniden girmen yeterli.

### Bonus (isteğe bağlı): Girişten sonra kaldığın yere dön

`/urunler/yeni` yazan kişi girişten sonra listeye değil, o sayfaya gitsin.
İpucu: `RequireAuth`'ta `useLocation()` ve `<Navigate state={{ from: ... }}>`, `Login`'de
`useLocation().state`. Başlamak istersen bana söyle, birlikte bakalım.

## 3. AI rötuşu

Bugün yok, görünüm değişmedi.

## 4. Review (~20 dk)

"Bitti" de, kodunu PR gibi inceleyeyim. Sonra commit.

**Mülakat sorusu:** "Butonu gizledin, sayfayı da korudun. Sunucuda neden yine kontrol ediyorsun?"
Cevabı bugünün ilk adımında gördüğün şeyle anlat.

**Gün 22:** Deploy. Uygulamayı canlıya alıyoruz.
