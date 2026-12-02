// App: kök component. Bugünün ders component'lerini ve alıştırmayı alt alta diziyor.

import Fetch from "./dersler/01-Fetch";
import YuklemeHataVeri from "./dersler/02-YuklemeHataVeri";
import YarisVeIptal from "./dersler/03-YarisVeIptal";
import Magaza from "./alistirma/Magaza";

function App() {
  return (
    <main>
      <h1>Gün 9: Gerçek API, hata ve iptal</h1>

      <Fetch />
      <YuklemeHataVeri />
      <YarisVeIptal />

      <h2>Alıştırma: Mağaza backend'den yükleniyor</h2>
      <Magaza />
    </main>
  );
}

export default App;
