import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Gün 9: OrderInventory backend'inin adresi.
//   dotnet run (http profili) → http://localhost:5271
//   docker compose            → http://localhost:8080
const BACKEND_URL = 'http://localhost:5271'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // "/api" ile başlayan istekleri Vite backend'e iletir (proxy).
    // Tarayıcı her şeyi localhost:5173'ten istiyor sanır, CORS'a takılmaz.
    // Ayrıntı: src/dersler/01-Fetch.tsx
    proxy: {
      '/api': BACKEND_URL,
    },
  },
})
