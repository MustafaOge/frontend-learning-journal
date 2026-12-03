// App: kök component. Bugünün ders component'lerini ve alıştırmayı alt alta diziyor.

import CustomHook from "./dersler/01-CustomHook";
import UseDebounce from "./dersler/02-UseDebounce";
import Magaza from "./alistirma/Magaza";

function App() {
  return (
    <main>
      <h1>Gün 10: Custom hook</h1>

      <CustomHook />
      <UseDebounce />

      <h2>Alıştırma: Magaza'yı hook'larla sadeleştir</h2>
      <Magaza />
    </main>
  );
}

export default App;
