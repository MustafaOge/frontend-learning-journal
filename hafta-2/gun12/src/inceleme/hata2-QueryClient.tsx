// HATA AVI 2 (~10 dk)
//
// main.tsx'teki kurulumu biri "daha düzenli olsun" diye bir component'e taşımış.
// Uygulama açılıyor, veriler geliyor. Ama bir şey bozuk.

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

export function UygulamaHata2({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient();

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

// 1) Bu component her render olduğunda ne olur? Cache'e ne olur?
// Cevap: bilmiyorum anlamadım
//
// 2) Kullanıcı bunu nasıl fark eder? (Sayfa 1 → 2 → 1'e dönmeyi düşün.
//    UygulamaHata2'nin yeniden render olması için üstündeki bir state'in
//    değişmesi yeter, mesela bir tema butonu.)
// Cevap:
//
// 3) Düzeltme: main.tsx'te nasıl yapılmış?
// Cevap:
