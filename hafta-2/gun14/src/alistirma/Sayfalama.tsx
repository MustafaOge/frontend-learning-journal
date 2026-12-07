// Sayfa butonları (Gün 11'deki çözümün).
// Kendi state'i yok: sayfa ve toplamSayfa prop olarak geliyor (Gün 5: state'i yukarı taşıma).

export interface SayfalamaProps {
  sayfa: number;
  toplamSayfa: number;
  onSayfaDegis: (yeniSayfa: number) => void;
}

export default function Sayfalama({ sayfa, toplamSayfa, onSayfaDegis }: SayfalamaProps) {
  if (toplamSayfa <= 1) return null;

  return (
    <div className="sayfalama">
      <button disabled={sayfa <= 1} onClick={() => onSayfaDegis(sayfa - 1)}>
        ‹ Önceki
      </button>
      <span>
        Sayfa {sayfa} / {toplamSayfa}
      </span>
      {<button disabled={sayfa >= toplamSayfa} onClick={() => onSayfaDegis(sayfa + 1)}>
        Sonraki ›
      </button>}
    </div>
  );
}
