// GÖREV 1: Sekme başlığını değiştiren hook (ısınma, ~10 dk)
//
// Magaza'daki ikinci useEffect (document.title olan) buraya taşınacak.
// İskelet hazır, sadece effect'in içine tek satır yaz: document.title'ı baslik yap.
// Sonra Magaza.tsx'teki GÖREV 1 adımlarına dön.

import { useEffect } from "react";


export function useBelgeBasligi(baslik: string) {
  useEffect(() => {
    document.title = baslik;
  }, [baslik]);
}

// Bu hook bir şey döndürmüyor. Hook'un değer döndürmesi şart değil:
// bazen sadece "şu effect'i çalıştır" demek için yazılır.
