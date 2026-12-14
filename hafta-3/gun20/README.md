# Gün 20 – Giriş yapınca menü nasıl değişir?

**Hedef (45 dk)** — OrderInventory'de `/giris` sayfasından giriş yap. Ürün listesine dönünce
menüde “Çıkış yap” görünsün. Şifre yanlışsa formda kal ve hatayı göster.

Bugün kodu AI yazabilir. Senin işin, **hangi cevapta hangi ekranın açılacağını** tarif etmek
ve bunu tarayıcıda doğrulamak.

## 1. Dünkü koddan başla (5 dk)

`web/src/features/orders/OrderCreateForm.tsx` içinde `onSuccess` satırını bul.
Dün `useCreateOrder` sipariş ID'sini döndürüyordu. Bugün `useLogin` bir token döndürecek.

Girişten sonra form ekrandan kalkıyor ama menü kalıyor. Token'ı sadece formda tutarsan
menü giriş yapıldığını nasıl öğrenecek? İkisinin ortak üst bileşeni olan `App`'te tut.
Bu, Gün 7'deki [state'i yukarı taşıma](https://react.dev/learn/sharing-state-between-components) fikri.

```tsx
// App.tsx içinde
const [token, setToken] = useState<string | null>(null)

// <Routes> içinde
<Route path="/giris" element={<Login onLogin={setToken} />} />
```

`onLogin`, C#'taki `Action<string>` gibi düşünebileceğin bir fonksiyon.
`Login` bu fonksiyonu çağırınca `App` güncellenir. Menüde hangi butonun görüneceğini
`token` belirler. Ayrıca bir `isLoggedIn` state'i tutmaya gerek yok.

## 2. AI'ya giriş akışını yaptır (20 dk)

OrderInventory'de henüz giriş endpoint'i yok. Aşağıdaki iki görevi sırayla ver.

### Backend hazırlığı

> OrderInventory.Api'ye yalnızca Development ortamında çalışan bir test girişi ekle.
> `POST /api/Auth/Login` isteği `{ email, password }` alsın. Doğru bilgilerle 200 ve
> `{ accessToken }` şeklinde kısa ömürlü bir JWT, yanlış bilgilerle 401 dönsün.
> İstek ve başarılı yanıt tipleri OpenAPI'de görünsün. Tek bir test hesabı yeterli.
> Test hesabını ve imzalama anahtarını user-secrets üzerinden yapılandır.
> Değerleri koda veya loglara yazma. Kurulum komutlarını yer tutucularla göster.
> Mevcut ürün ve sipariş işlemlerini değiştirme.

Yerel test ayarlarını yaptıktan sonra `OrderInventory/` içinde API'yi başlat.
Çalışıyorsa yeniden başlat.

```bash
dotnet run --project src/OrderInventory.Api --launch-profile http
```

İkinci terminalde `OrderInventory/web/` içinde `npm run api:tipler` çalıştır.
`src/api/schema.d.ts` içinde `/api/Auth/Login` ve `accessToken` göründüğünde devam et.

### Frontend

> `web/src/features/auth/useLogin.ts` ve `Login.tsx` oluştur. `useCreateOrder.ts` ve
> `OrderCreateForm.tsx` örneklerini izle. Mevcut `api.POST` istemcisini ve üretilen tipleri kullan.
> E-posta ve şifre zorunlu olsun. Şifre alanı maskeli olsun. İstek sürerken butonu devre dışı bırak.
> 401'de “E-posta veya şifre hatalı”, bağlantı sorununda “Sunucuya ulaşılamadı” göster.
> Diğer başarısız yanıtları ve token'ı eksik 200 yanıtını da hata olarak ele al.
> Başarıda `useLogin` token'ı döndürsün. `Login`, `onLogin(token)` çağırıp `/` adresine gitsin.
> `App.tsx` içinde `/giris` rotasını ekle. Token'ı yalnızca React state'inde tut.
> Menüde “Giriş yap” bağlantısı veya token'ı temizleyen “Çıkış yap” butonu göster.
> Token'ı tarayıcı depolamasına veya konsola yazma.
> Yeni paket ekleme.

## 3. Kod inceleme provası (5 dk)

AI aşağıdaki kodu yazdı diyelim. **Şifre yanlışsa kullanıcı nerede kalır?**

```tsx
login.mutate(values, { onSuccess: onLogin })
navigate('/')
```

<details>
<summary>Önce tahmin et, sonra düzeltmeyi aç</summary>

`mutate` isteği başlatır. Sonraki satır cevabı beklemeden kullanıcıyı listeye götürür.
401 geldiğinde hatayı gösterecek form artık ekranda yoktur. Yönlendirmeyi başarı adımına taşı.

```tsx
login.mutate(values, {
  onSuccess: (token) => {
    onLogin(token)
    navigate('/', { replace: true })
  },
})
```

Şimdi AI'nın yazdığı `useLogin.ts` dosyasına bak. 401 gelince `throw` ediyor mu?
Hata mesajını `return` ederse mutation başarılı sayılır ve o mesaj token gibi kullanılabilir.

</details>

## 4. Tarayıcıda kanıtla (15 dk)

`web/` içinde `npm run dev` çalıştır. DevTools → Network'te `Login` filtresini aç.

| Dene | Beklenen sonuç |
|---|---|
| Boş formu gönder | Alan hataları görünür, istek gitmez. |
| Geçerli e-posta ve yanlış şifre gir | Tek POST, 401. Adres hâlâ `/giris`, hata formda. |
| Doğru bilgilerle tekrar dene | 200. Liste açılır, menüde “Çıkış yap” görünür. |
| Bir ürünün adına tıkla | Detay açılır, menü hâlâ “Çıkış yap” gösterir. |
| Çıkış yap | Sayfayı yenilemeden “Giriş yap” görünür. |
| Tekrar giriş yapıp F5'e bas | “Giriş yap” görünür. Sayfa yenilenince bellekteki state sıfırlanır. |

Son olarak `web/` içinde `npm run build` ve `npm run lint` çalıştır.

**Mülakat provası** — “Giriş isteği 200 döndü ama menü değişmedi. Nereye bakarsın?”
Kendi kodunda `return data.accessToken` → `onSuccess` → `onLogin` → `App` zincirini göster.

**Gün 21** — Bugün yalnızca menü değişti. Ürün işlemleri hâlâ herkese açık.
Yarın token'ı API'ye gönderecek ve yetkiyi sunucuda kontrol edeceğiz.
Bu [yerel test girişi](https://learn.microsoft.com/en-us/aspnet/core/security/authentication/configure-jwt-bearer-authentication?view=aspnetcore-10.0)
canlı ortam için tasarlanmadı.
