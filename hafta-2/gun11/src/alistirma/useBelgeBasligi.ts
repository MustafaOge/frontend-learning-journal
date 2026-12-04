// Gün 10'daki çözümün. Bugün bu dosyada görev yok.

import { useEffect } from "react";


export function useBelgeBasligi(baslik: string) {
  useEffect(() => {
    document.title = baslik;
  }, [baslik]);
}

// Bu hook bir şey döndürmüyor. Hook'un değer döndürmesi şart değil:
// bazen sadece "şu effect'i çalıştır" demek için yazılır.
