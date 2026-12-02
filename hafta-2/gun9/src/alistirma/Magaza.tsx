// Gün 9: Mağaza gerçek backend'den yükleniyor
//
// Bu dosya Gün 8'deki çözümün. Bugün mock API yerine OrderInventory'ye
// bağlanıyoruz, hata durumunu gösteriyoruz ve isteği iptal edebiliyoruz.
//
// Sıra:
//   GÖREV 1 → urunApi.ts (gerçek fetch, DTO → Urun çevirisi)
//   GÖREV 2 → aşağıda (hata state'i, "Tekrar dene")
//   GÖREV 3 → aşağıda + urunApi.ts (AbortController)
//   Bonus   → aşağıda (backend'de arama + debounce)
//
// =====================================================================
//  Dünün geri bildirimi
// =====================================================================
//
//  ISINMA: "Stok kontrolü updater'ın içinde mi dışında mı?" sorusuna
//  "dışında" yazmışsın, ama kodu İÇİNE yazmışsın. Kod doğru, cevap değil.
//  Soru şuydu: kontrolü oncekiSepet'e mi bakarak yapmalıyız, sepet'e mi?
//
//    Dışında:   const kalem = sepet.find(...)            ← bu render'ın fotoğrafı
//               if (kalem.adet >= urun.stok) return;
//               setSepet((onceki) => ...)
//
//    İçinde:    setSepet((oncekiSepet) => {
//                 const kalem = oncekiSepet.find(...)   ← React'in elindeki en güncel sepet
//                 if (kalem.adet >= urun.stok) return oncekiSepet;
//
//  Stokta 1 kalmış ürünün butonuna aynı render içinde iki kez basılırsa
//  (ya da iki ayrı yerden çağrılırsa) "dışında" sürümünde iki çağrı da aynı
//  eski sepet'i görür, ikisi de "yer var" der, sepete 2 girer. Updater'lar ise
//  sırayla çalışır: ikincisi birincinin sonucunu oncekiSepet olarak alır.
//  Kural (Gün 6): yeni değer eskisine bağlıysa, karar da updater'ın içinde verilir.
//
//  GÖREV 1: Effect doğru, [sepet] doğru. Küçük not: değişkenin adı toplamStok
//  ama saydığı şey sepetteki adet. İsimler yalan söylemesin: toplamAdet.
//
//  GÖREV 2 ve 3: Doğru. Cart cevabın da doğru; bunun adı "tek doğru kaynak"
//  (single source of truth): aynı veri iki yerde tutulursa er geç birbirini tutmaz.
//
//  GÖREV 4 (Kampanya) ve debounce bonusu gun8'de duruyor. Debounce'u bugünkü
//  Bonus'ta zaten yapacaksın, Kampanya isteğe bağlı.
//
// =====================================================================
//  Görevler
// =====================================================================
//
// GÖREV 2: Hata durumu
//   Backend kapalıyken şu an ne oluyor? Dene: backend'i durdur, sayfayı yenile.
//   (Sonsuza kadar "yükleniyor..." ve Console'da "Uncaught (in promise)".)
//   1. hata state'i ekle: useState<string | null>(null)
//   2. Effect'teki yukle()'yi try / catch / finally ile sar.
//      Kalıp: 02-YuklemeHataVeri.tsx, UrunTablosu.
//   3. Hata varsa ProductList yerine hata mesajı + "Tekrar dene" butonu göster.
//      Butona basınca istek tekrar gitsin. (02'deki denemeNo yöntemi.)
//   4. Dene: backend kapalı → hata → backend'i aç → "Tekrar dene" → ürünler geldi.
//
//   Soru: Hata varken arama kutusu ve sepet görünsün mü? Sepet doluyken
//   "Tekrar dene"ye basılırsa sepet ne olur, silinir mi? Neden?
//   Cevap:
//
// GÖREV 3: İsteği iptal et
//   Console'da şu an sayfa açılınca kaç "GET" görüyorsun? (StrictMode, Gün 8 03)
//   1. urunApi.ts: urunleriGetir(signal?: AbortSignal), fetch(url, { signal })
//   2. Effect'te AbortController oluştur, signal'ı ver, cleanup'ta abort().
//      Kalıp: 03-YarisVeIptal.tsx, IptalliArama.
//   3. catch'te AbortError'u hata olarak GÖSTERME.
//      (Göstersen ne olurdu? Dene: kontrolü yazmadan önce sayfayı yenile.)
//   4. Network sekmesine bak: ilk istek "(canceled)" görünüyor mu?
//      (Görünmüyorsa: lokal backend çok hızlı, istek iptalden önce bitti.
//       Network → "No throttling" yerine "Slow 4G" seçip tekrar dene.)
//
//   Soru: Bu effect'te yarış durumu (03) olabilir mi? Dependency array'e bak.
//   Cevap:
//
// Bonus: Aramayı backend yapsın (dünün debounce bonusu burada)
//   Şu an tüm ürünler bir kez geliyor, filtreyi tarayıcı yapıyor. 8 üründe sorun
//   yok, 80.000 üründe olur. Backend zaten SearchName parametresi alıyor.
//   1. urunleriGetir(arama: string, signal?: AbortSignal)
//      URL: `...&SearchName=${encodeURIComponent(arama)}`
//   2. aramaGecikmeli state'i: arama değişince bir effect 300 ms sonra
//      güncellesin, cleanup'ta clearTimeout. (Hızlı yazınca timer sürekli
//      sıfırlanır, sadece yazmayı bırakınca 300 ms sonra güncellenir.)
//   3. Ürün yükleyen effect'in dependency array'ine aramaGecikmeli girsin.
//   4. bulunanlar filtresi artık gereksiz mi? Sil ya da tut, nedenini yaz.
//   5. Console'da "mon" yazarken kaç istek gidiyor? Debounce'suz kaç giderdi?
//   Dikkat: Her aramada yukleniyor true olursa liste her tuşta kaybolup gelir.
//   Hoşuna gitmezse: ilk yüklemede "yükleniyor...", sonrakilerde eski liste
//   ekranda kalsın, sadece soluklaşsın. Nasıl ayırt edersin?

import { useEffect, useState } from "react";
import ProductList from "./ProductList";
import type { SepetKalemi } from "./sepet";
import SearchBar from "./SearchBar";
import Cart from "./Cart";
import { urunleriGetir } from "./urunApi";
import type { Urun } from "./urunler";

export default function Magaza() {
  const [arama, setArama] = useState("");
  const [sepet, setSepet] = useState<SepetKalemi[]>([]);

  function sepeteUrunEkle(urun: Urun) {
    setSepet((oncekiSepet) => {
      const mevcutKalem = oncekiSepet.find((kalem) => kalem.urunId === urun.id);
      const sepettekiAdet = mevcutKalem?.adet ?? 0;

      if (sepettekiAdet >= urun.stok) {
        return oncekiSepet;  // stok doldu, hiçbir şey değişmesin
      }

      if (mevcutKalem) {
        return oncekiSepet.map((kalem) =>
          kalem.urunId === urun.id ? { ...kalem, adet: kalem.adet + 1 } : kalem
        );
      }
      return [...oncekiSepet, { urunId: urun.id, adet: 1 }];
    });
  }

  function sepettenCikar(urunId: number) {
    setSepet((oncekiSepet) => {
      return oncekiSepet.map((kalem) =>
        kalem.urunId === urunId ? { ...kalem, adet: kalem.adet - 1 } : kalem
      ).filter((s) => s.adet > 0);
    });
  }


  const [urunListesi, setUrunListesi] = useState<Urun[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState<string | null>(null);
  const [denemeNo, setDenemeNo] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function yukle() {
      setYukleniyor(true);
      setHata(null);
      try {
        const gelen = await urunleriGetir(controller.signal);
        setUrunListesi(gelen);
      } catch (e) {
        if (controller.signal.aborted) return; // iptal bir hata değil, gösterme
        setHata(e instanceof Error ? e.message : "Bilinmeyen hata");
      } finally {
        if (!controller.signal.aborted) setYukleniyor(false);
      }
    }

    yukle();

    return () => controller.abort();
  }, [denemeNo]);




  useEffect(() => {
    const toplamStok = sepet.reduce((toplam, urun) => toplam + urun.adet, 0);

    document.title = toplamStok > 0 ? `Mağaza (${toplamStok})` : "Mağaza";
  }, [sepet]);




  // Hesaplanan değerler (state değil)
  const aranan = arama.trim().toLocaleLowerCase("tr-TR");
  const bulunanlar = urunListesi.filter((u) => u.ad.toLocaleLowerCase("tr-TR").includes(aranan));

  return (
    <>
      <Cart sepet={sepet} onCikar={sepettenCikar} urunler={urunListesi} />
      <SearchBar arama={arama} onAramaDegis={setArama} />

      {yukleniyor && <p className="yukleniyor">Ürünler yükleniyor...</p>}

      {!yukleniyor && hata && (
        <div className="hata-kutusu">
          <p>Ürünler yüklenemedi: {hata}</p>
          <button onClick={() => setDenemeNo((n) => n + 1)}>Tekrar dene</button>
        </div>
      )}

      {!yukleniyor && !hata && (
        <ProductList urunler={bulunanlar} onSepeteEkle={sepeteUrunEkle} sepettekiUrunler={sepet} />
      )}
    </>
  );
}
