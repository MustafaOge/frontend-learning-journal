// App: kök component. Bugünün ders component'lerini ve alıştırmayı alt alta diziyor.

import SideEffect from "./dersler/01-SideEffect";
import DependencyArray from "./dersler/02-DependencyArray";
import Cleanup from "./dersler/03-Cleanup";
import VeriYukleme from "./dersler/04-VeriYukleme";
import Magaza from "./alistirma/Magaza";

function App() {
  return (
    <main>
      <h1>Gün 8: useEffect</h1>

      <SideEffect />
      <DependencyArray />
      <Cleanup />
      <VeriYukleme />

      <h2>Alıştırma: Mağaza API'den yükleniyor</h2>
      <Magaza />
    </main>
  );
}

export default App;
