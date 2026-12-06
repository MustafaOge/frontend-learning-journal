# Gün 13: Gerçek kodu okuma — retry akışı

Bugün yeni bir hata dosyası çözmüyoruz ve Gün 12'de kalan sorulara geri dönmüyoruz.
Mağazada gerçekten kullanılan `useUrunler` kodunu okuyup bir satırın neden var olduğunu
ve hangi durumda kullanıcıya yanlış bir durum gösterebileceğini anlamaya çalışıyoruz.

## Açılacak kod

- [useUrunler.ts](../gun12/src/alistirma/useUrunler.ts): `tekrarDeneniyor` ve `useQuery`
- [Magaza.tsx](../gun12/src/alistirma/Magaza.tsx): yükleniyor ve hata durumlarının ekrandaki karşılığı
- [urunApi.ts](../gun12/src/alistirma/urunApi.ts): isteğin nasıl yapıldığı

Bu dosyalar, çalışan mağazanın kodudur; yeni bir örnek veya bilerek bozulmuş kod değildir.
Bugün kod yazmak ya da cevapları ölçmek gerekmiyor.

## Çalışma akışı

1. **Kodun izini sür:** `Magaza` içindeki `tekrarDene` çağrısından başlayıp `useUrunler`'deki
   `refetch`'e ve `tekrarDeneniyor` koşuluna kadar oku. Anlamadığın satırları işaretle.
2. **Soruyu sen seç:** Bir satırın ne yaptığını veya neden gerektiğini merak ediyorsan önce
   o satırı ve sorunu bana yaz. Cevap, işaret ettiğin koddan başlayacak.
3. **İki hata senaryosunu konuş:**
   - Yeniden deneme kontrolü kaldırılıp `yukleniyor` yalnızca `q.isPending`'e bağlanırsa,
     hata almış bir sorgu tekrar istenirken ekranda hangi durum görünür? `q.isError` ve
     `q.isFetching` birlikteyken mevcut satır hangi durumu ayırıyor?
   - `queryKey`'den `arama` çıkarılırsa, sayfa ve boyut aynı kalırken arama metni değiştiğinde
     hangi durumda ekranda yeni aramaya ait olmayan ürünler kalabilir?

Soruların cevabını kod satırlarına bakarak anlat; istek süresi veya istek sayısı ölçme.
Bir senaryo anlaşılmıyorsa tahmin etmek yerine o satır hakkında kendi sorunu sor.

## Bugünkü kapsam

- Bugünün hedefi, retry durumunu mevcut uygulama kodundan anlayabilmek.
- Gün 12'de yanıtlanmış README ve hata avı soruları bu çalışmanın parçası değil.
- Kalıcı uygulamaya geçişte de aynı yöntem kullanılacak: önce gerçek kod okunacak, belirsiz
  satırlar sorulacak, sonra değişikliğin hangi durumda bozulabileceği konuşulacak.
