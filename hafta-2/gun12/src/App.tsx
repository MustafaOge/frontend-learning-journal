// App: kök component. Bugünün dersini ve alıştırmayı alt alta diziyor.
// src/inceleme/ altındaki dosyalar ekrana konmadı, sadece okunacak.

import TanStackQuery from "./dersler/01-TanStackQuery";
import Magaza from "./alistirma/Magaza";

function App() {
  return (
    <main>
      <h1>Gün 12: TanStack Query</h1>

      <h2>01 - TanStack Query</h2>
      <TanStackQuery />

      <h2>Alıştırma: Mağaza</h2>
      <Magaza />
    </main>
  );
}

export default App;
