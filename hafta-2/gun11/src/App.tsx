// App: kök component. Bugünün ders component'lerini ve alıştırmayı alt alta diziyor.

import QueryString from "./dersler/01-QueryString";
import Sayfalama from "./dersler/02-Sayfalama";
import Magaza from "./alistirma/Magaza";

function App() {
  return (
    <main>
      <h1>Gün 11: Sayfalama ve backend'de arama</h1>

      <QueryString />
      <Sayfalama />

      <h2>Alıştırma: Mağaza sayfa sayfa</h2>
      <Magaza />
    </main>
  );
}

export default App;
