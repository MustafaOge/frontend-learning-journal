// GÖREV 1: Arama kutusu component'i
//
// Magaza.tsx'teki <input type="search"> buraya taşınacak.
//
// 1. Aşağıya SearchBar component'ini yaz. Prop'lar hazır (interface).
//    Input'u Magaza'dan kes, buraya yapıştır.
//    setArama artık burada yok. Onun yerine hangi prop'u çağıracaksın?
// 2. Magaza'da input'un yerine <SearchBar ... /> koy.
//
// Soru: Dün Harcama formunda input'ların state'i formun İÇİNDE kaldı.
// Burada arama state'i neden SearchBar'da değil, Magaza'da duruyor?
// (İpucu: Arama metnini SearchBar'dan başka kim kullanıyor?)
// Cevap:  aranan ve bulunanlarda kullandığı için orda tanımladık. 

export interface SearchBarProps {
  arama: string;
  onAramaDegis: (yeniArama: string) => void;
}

export default function SearchBar({ arama, onAramaDegis }: SearchBarProps) {
  return (
    <input
      type="search"
      className="arama-kutusu"
      placeholder="Ürün ara..."
      value={arama}
      onChange={(e) => onAramaDegis(e.target.value)}
    />
  );
}