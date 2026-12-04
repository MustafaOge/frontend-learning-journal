// Gün 7'deki çözümün. Bugün bu dosyada görev yok.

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