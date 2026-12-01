// Gün 8: Mağaza backend'den veri bekliyor
//
// Bu dosya Gün 7'deki çözümün. Bugün ürünleri sabit diziden değil,
// mock API'den (urunApi.ts) yükleyeceğiz. Gerçek backend yarın.
//
// Sıra:
//   ISINMA  → aşağıda (stok kontrolü, Gün 7'den kalan)
//   GÖREV 1 → aşağıda (sayfa başlığında sepet)
//   GÖREV 2 → aşağıda (ürünleri API'den yükle)
//   GÖREV 3 → Cart.tsx
//   GÖREV 4 → Kampanya.tsx
//
// Her görevden sonra ekranda ve konsolda dene.

import { useEffect, useState } from "react";
import ProductList from "./ProductList";
import type { SepetKalemi } from "./sepet";
import SearchBar from "./SearchBar";
import Cart from "./Cart";
import { urunleriGetir } from "./urunApi";
import type { Urun } from "./urunler";

// ISINMA: sepeteUrunEkle'de stok kontrolü
//   Buton stokta disabled oluyor, ama fonksiyonun kendisi hâlâ stoğun üstüne
//   ekleyebilir (mesela başka bir yerden çağrılırsa). sepeteUrunEkle'nin içinde,
//   mevcutKalem.adet >= urun.stok ise sepeti değiştirmeden döndür.
//   Soru: Bu kontrol updater'ın (oncekiSepet) İÇİNDE mi olmalı, dışında mı? Neden?
// dışında olmalı soruyu tam anlamadım


// GÖREV 1: Sekme başlığında sepet
//   Tarayıcı sekmesinde "Mağaza (3)" yazsın, 3 = sepetteki toplam adet.
//   Sepet boşsa sadece "Mağaza".
//   1. Magaza'da toplamAdet'i hesapla (Cart'ta da var, şimdilik iki yerde olsun).
//   2. useEffect ile document.title'ı ayarla. Dependency array'e ne yazılır?
//   3. Arama kutusuna yazarken effect çalışıyor mu? console.log ile kontrol et.
//      Çalışıyorsa dizin eksik/yanlış.
//
// GÖREV 2: Ürünleri API'den yükle
//   1. urunler import'unu sil. Yerine: import { urunleriGetir } from "./urunApi";
//      (Urun tipini import etmeye devam et.)
//   2. İki yeni state:
//        const [urunListesi, setUrunListesi] = useState<Urun[]>([]);
//        const [yukleniyor, setYukleniyor] = useState(true);
//   3. useEffect ile sayfa açılınca urunleriGetir() çağır, sonucu state'e yaz.
//      Kalıp: 04-VeriYukleme.tsx, KitapListesi. Dependency array?
//   4. bulunanlar artık urunListesi'nden filtrelensin.
//   5. Yüklenirken ProductList yerine <p className="yukleniyor">Ürünler yükleniyor...</p>
//      Arama kutusu ve sepet yüklenirken de görünsün mü? Sen karar ver.
//   6. Konsolda "[mock API]" satırını say. Arama yazarken yeni istek GİTMEMELİ.
//
//   Soru: bulunanlar'ı da state yapıp effect içinde mi hesaplamalıyız?
//   (Gün 6, kural 3.)
//   Cevap: bulunanlar state yapmamıza gerek yoktur zaten urunlerden hesaplanabilir
//
// Bonus (debounce): Gerçek backend'de arama her tuşta sunucuya gitseydi?
//   aramaGecikmeli adında bir state daha tut. arama değişince bir useEffect
//   setTimeout ile 300 ms sonra aramaGecikmeli'yi güncellesin, cleanup'ta
//   clearTimeout. Filtreyi aramaGecikmeli ile yap. Hızlı yazınca ne oluyor?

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

  useEffect(() => {
    async function yukle() {
      const gelen = await urunleriGetir();

      setUrunListesi(gelen);
      setYukleniyor(false);

    }
    yukle();
  }, []);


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
      <>
        {yukleniyor ? <p className="yukleniyor"> Ürünler yükleniyor...</p> :
          <ProductList urunler={bulunanlar} onSepeteEkle={sepeteUrunEkle} sepettekiUrunler={sepet} />}
      </>
    </>
  );
}
