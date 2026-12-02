// 02 - Yükleniyor / Hata / Veri
//
// Dün iki durum vardı: yükleniyor ve veri. Mock API hiç hata vermiyordu.
// Gerçek backend verir: kapalı olabilir, 500 dönebilir, adres yanlış olabilir.
// Ekran üç durumu da göstermeli.

import { useEffect, useState } from "react";

// Backend'in döndürdüğü JSON'un tipi. C# tarafı:
//   public record ProductDto(int Id, string name, string sku, decimal price, int StockQuantity);
// ASP.NET JSON'a çevirirken isimleri camelCase yapar: Id → id, StockQuantity → stockQuantity.
interface ProductDto {
  id: number;
  name: string;
  sku: string;
  price: number; // C# decimal → JSON'da sayı → TS'te number
  stockQuantity: number;
}

// GetAllProducts tek bir dizi değil, sayfalı bir sonuç döndürür:
//   public record PagedResult<T>(IReadOnlyList<T> Items, int TotalCount, ...)
// Burada sadece kullandığımız alanları yazdık.
interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

// =====================================================================
//  ADIM 1: Üç state, try / catch / finally
// =====================================================================

function UrunTablosu({ url }: { url: string }) {
  const [urunler, setUrunler] = useState<ProductDto[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState<string | null>(null);
  const [denemeNo, setDenemeNo] = useState(0);

  useEffect(() => {
    async function yukle() {
      setYukleniyor(true);
      setHata(null);

      try {
        console.log(`[02] GET ${url} (deneme ${denemeNo})`);
        const res = await fetch(url);

        // 01'de gördük: 404/500 hata fırlatmaz. Biz fırlatıyoruz ki
        // aşağıdaki catch hem ağ hatasını hem HTTP hatasını yakalasın.
        // C#: res.EnsureSuccessStatusCode()
        if (!res.ok) {
          throw new Error(`Sunucu ${res.status} döndü`);
        }

        // DİKKAT: Bu satır bir KONTROL değil, bir SÖZ.
        // C#'taki ReadFromJsonAsync<ProductDto>() JSON'u gerçekten tipe çevirir.
        // TS tipleri ise çalışırken yoktur: backend alanın adını değiştirse
        // (stockQuantity → stock) derleyici bilemez, ekranda "undefined" görürsün.
        const sayfa: PagedResult<ProductDto> = await res.json();
        setUrunler(sayfa.items);
      } catch (e) {
        // TS'te catch'e gelen değerin tipi unknown. JS'te her şey throw edilebilir
        // (throw "metin" bile), C#'taki gibi hep Exception gelmez. Önce kontrol et.
        setHata(e instanceof Error ? e.message : "Bilinmeyen hata");
      } finally {
        // Başarılı da olsa hatalı da olsa yükleme bitti.
        setYukleniyor(false);
      }
    }

    yukle();
  }, [url, denemeNo]);

  if (yukleniyor) {
    return <p className="yukleniyor">Ürünler yükleniyor...</p>;
  }

  if (hata) {
    return (
      <div className="hata-kutusu">
        <p>Ürünler yüklenemedi: {hata}</p>
        <button onClick={() => setDenemeNo((n) => n + 1)}>Tekrar dene</button>
      </div>
    );
  }

  if (urunler.length === 0) {
    return <p>Backend'de hiç ürün yok. (README → npm run urunleri-yukle)</p>;
  }

  return (
    <table className="tablo">
      <thead>
        <tr>
          <th>SKU</th>
          <th>Ad</th>
          <th>Fiyat</th>
          <th>Stok</th>
        </tr>
      </thead>
      <tbody>
        {urunler.map((u) => (
          <tr key={u.id}>
            <td>{u.sku}</td>
            <td>{u.name}</td>
            <td>{u.price.toLocaleString("tr-TR")} ₺</td>
            <td>{u.stockQuantity}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Sıra:
//   1. İlk render: yukleniyor = true → "yükleniyor..."
//   2. Effect: istek gider
//   3a. Başarılı: setUrunler → finally: setYukleniyor(false) → tablo
//   3b. Hatalı:   setHata     → finally: setYukleniyor(false) → hata + buton
//
// "Tekrar dene" nasıl çalışıyor?
//   Butona basınca denemeNo 1 artar. denemeNo dependency array'de olduğu için
//   effect tekrar çalışır. Effect'in içinde denemeNo'yu sadece log'da kullanıyoruz,
//   asıl görevi "değişince effect'i yeniden tetiklemek".
//
// Neden yukle() fonksiyonunu effect'in dışına çıkarıp butondan çağırmadık?
//   Olurdu, ama o zaman yukle() url'i kullandığı için effect'in dependency'si
//   olurdu ve her render'da yeni bir fonksiyon olduğu için effect her render'da
//   çalışırdı. Lint seni uyarır. (Çözümü var, useCallback, ama bugünün konusu değil.)

// =====================================================================
//  ADIM 2: Hata yaratmak
// =====================================================================

export default function YuklemeHataVeri() {
  const [bozukAdres, setBozukAdres] = useState(false);

  const url = bozukAdres
    ? "/api/Product/GetAllProductz" // yazım hatası → 404
    : "/api/Product/GetAllProducts?PageSize=5";

  return (
    <>
      <h2>02 - Yükleniyor / Hata / Veri</h2>
      <label className="satir">
        <input
          type="checkbox"
          checked={bozukAdres}
          onChange={(e) => setBozukAdres(e.target.checked)}
        />
        Yanlış adrese istek at
      </label>
      <div className="kutu">
        <UrunTablosu url={url} />
      </div>
    </>
  );
}

// ---------------------------------------------------------------------
//  KENDİN DENE:
//  1) Kutuyu işaretle, kaldır. Her seferinde yeni istek gidiyor mu? Hangi
//     dependency yüzünden?
//  2) Backend'i durdur, sayfayı yenile. Hata ve "Tekrar dene" çıktı mı?
//     Backend'i tekrar başlat, "Tekrar dene"ye bas. Sayfa yenilemeden düzeldi mi?
//  3) yukle()'nin başındaki setHata(null) satırını sil. Backend kapalıyken hata al,
//     backend'i aç, "Tekrar dene"ye bas. Ne görüyorsun? Neden?
//  4) finally yerine setYukleniyor(false)'u try'ın sonuna yazsaydık ne olurdu?
//  5) (TS, Gün 3) Üç ayrı state yerine tek bir state ile:
//
//       type Durum =
//         | { tip: "yukleniyor" }
//         | { tip: "hata"; mesaj: string }
//         | { tip: "basarili"; urunler: ProductDto[] };
//
//     Bu tipte "hem yükleniyor hem hata" diye bir durum yazabilir misin?
//     Üç ayrı state'te yazabiliyor musun? Hangisi daha güvenli?
// ---------------------------------------------------------------------
