# Tarif: useUrunler'i TanStack Query ile yeniden yaz

Bu dosyayı **kendi cümlelerinle** doldur, sonra AI'ya ver. Kod yazma, ne istediğini anlat.
Her madde 1-2 cümle yeter. Bilmediğin yer olursa 01-TanStackQuery.tsx'e bak.

## 1. Dışarıdan nasıl görünecek?
<!-- Hook ne alıyor, ne döndürüyor? Magaza.tsx değişecek mi? -->
use urunler dışardan   const { sayfa, boyut, arama } = sorgu; bunları alıyor ve bunları döndüyor:  return {
    urunler: sonuc.urunler,
    toplamSayi: sonuc.toplamSayi,
    toplamSayfa: sonuc.toplamSayfa,
    yukleniyor,
    hata,
    tekrarDene: () => { setDenemeNo((n) => n + 1); },
  };

  mağaza ts mevcut olarak şu şekilde useUrunleri çağırıyor eğer useUrunleri tanStackQuery geçirdiğimizde değişen alanlar olursa burda da güncellememiz gerekiyor.
    const { urunler, toplamSayfa, yukleniyor, hata, tekrarDene } =
    useUrunler({ sayfa, boyut: SAYFA_BOYUTU, arama: gecikmeliArama });



## 2. Ne zaman yeni istek gitmeli?
<!-- Hangi değerler değişince? Bu queryKey'e ne koyulacağını belirler. -->
  const { sayfa, boyut, arama } = sorgu; değişince yeni istek atılabilir eper queryKey de yoksa

## 3. Veriyi ne getiriyor?
<!-- Hangi fonksiyon çağrılacak? İptal nasıl olacak? -->
veriyi urunSayfasiGEtir getiriyor
        const gelen = await urunSayfasiGetir({ sayfa, boyut, arama }, controller.signal);



## 4. Sayfa değişirken ekranda ne görünmeli?
<!-- Liste kaybolsun mu, kalsın mı? -->

liste kalsın


## 5. Backend kapalıyken ne olmalı?
<!-- Hata mesajı, "Tekrar dene" butonu... -->

3 kere denesin sonra ulaşılamıyor vs desin


## 6. AI'ya ek talimat (isteğe bağlı)
<!-- Ör. "sadece useUrunler.ts'i değiştir", "yorum satırlarını Türkçe yaz" -->

