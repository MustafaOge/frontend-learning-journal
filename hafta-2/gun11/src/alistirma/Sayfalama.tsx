// GÖREV 2'nin parçası: sayfa butonları
//
// SearchBar gibi "aptal" (presentational) bir component: kendi state'i yok,
// sayfa ve toplamSayfa'yı prop olarak alıyor, tıklanınca onSayfaDegis'i çağırıyor.
// State Magaza'da duruyor (Gün 5: state'i yukarı taşıma).
//
// "Önceki" butonu hazır. Senin işin:
//   TODO 1: "Sonraki" butonunu yaz (Önceki'nin aynası). Son sayfada pasif olsun.
//   TODO 2: Tek sayfa varsa (toplamSayfa <= 1) hiçbir şey gösterme: return null.
// Kalıp: dersler/02-Sayfalama.tsx, bölüm 4 (butonlar ne zaman pasif).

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
