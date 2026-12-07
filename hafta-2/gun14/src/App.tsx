// App: kök component. Bugünün dersini ve mağazayı alt alta diziyor.

import FlexGrid from "./dersler/01-FlexGrid";
import Magaza from "./alistirma/Magaza";

function App() {
  return (
    <main>
      <h1>Gün 14: CSS düzeni</h1>

      <h2>01 - Flexbox, Grid, Responsive</h2>
      <FlexGrid />

      <h2>Mağaza</h2>
      <Magaza />
    </main>
  );
}

export default App;
