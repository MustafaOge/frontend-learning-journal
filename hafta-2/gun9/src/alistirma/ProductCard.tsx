// Gün 7'deki çözümün.
//
// GÖREV 1'de Urun tipinden kategori çıkınca burası kırılacak. TypeScript'in
// gösterdiği satırda kategori yerine SKU'yu göster.

import { type Urun } from "./urunler";

interface ProductCardProps {
  urun: Urun;
  onSepeteEkle: (sepetUrun: Urun) => void;
  sepettekiAdet: number;
}

export default function ProductCard({ urun, onSepeteEkle, sepettekiAdet }: ProductCardProps) {
  const urunStok = urun.stok - sepettekiAdet;

  const tukendi = urun.stok < 1 || urunStok < 1;
  return (
    <div className={tukendi ? "urun-kart tukendi" : "urun-kart"}>
      <h3>{urun.ad}</h3>
      <div className="urun-fiyat">{urun.fiyat.toLocaleString("tr-TR")} ₺</div>
      <p>Stok: {urunStok}</p>
      <p>Sku: {urun.sku}</p>

      {tukendi && <span className="etiket-tukendi">Tükendi</span>}

      <button disabled={tukendi} onClick={() => onSepeteEkle(urun)}>
        Sepete ekle
      </button>
    </div>
  );
}
