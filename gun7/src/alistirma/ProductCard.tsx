// Gün 5'teki çözümün. Bugün bu dosyada görev yok.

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
      <p>{urun.kategori}</p>
      <div className="urun-fiyat">{urun.fiyat.toLocaleString("tr-TR")} ₺</div>
      <p>Stok: {urunStok}</p>
      {urun.etiketler?.map((etiket) => (
        <span key={etiket} className="urun-etiket">
          {etiket}
        </span>
      ))}
      {tukendi && <span className="etiket-tukendi">Tükendi</span>}

      <button disabled={tukendi} onClick={() => onSepeteEkle(urun)}>
        Sepete ekle
      </button>
    </div>
  );
}
