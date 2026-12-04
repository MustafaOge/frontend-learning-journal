// Gün 7'deki çözümün. Bugün bu dosyada görev yok.

import ProductCard from "./ProductCard";
import type { SepetKalemi } from "./sepet";
import type { Urun } from "./urunler";

interface ProductListProps {
  urunler: Urun[];
  onSepeteEkle: (sepetUrun: Urun) => void;
  sepettekiUrunler: SepetKalemi[];
}


export default function ProductList({ urunler, onSepeteEkle, sepettekiUrunler }: ProductListProps) {
  if (urunler.length === 0) {
    return <p>Gösterilecek ürün yok.</p>;
  }
  const toplamUrun = urunler.length;
  const tukenenSayisi = urunler.filter((u) => u.stok < 1).length;

  return (
    <>
      <p>
        {toplamUrun} ürün, {tukenenSayisi} tanesi tükendi
      </p>
      <div className="urun-listesi">
        {urunler.map((urun) => (
          <ProductCard
            key={urun.id}
            urun={urun}
            onSepeteEkle={onSepeteEkle}
            sepettekiAdet={
              sepettekiUrunler.find((u) => u.urunId === urun.id)?.adet ?? 0
            }
          />
        ))}
      </div>
    </>
  );
}
