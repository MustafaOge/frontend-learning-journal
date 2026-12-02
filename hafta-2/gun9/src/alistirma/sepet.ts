// Sepet kaleminin tipi. Dün Magaza.tsx'in içindeydi.
// Artık hem Magaza hem Cart kullanacağı için ayrı dosyaya taşıdık.

export interface SepetKalemi {
  urunId: number;
  adet: number;
}
