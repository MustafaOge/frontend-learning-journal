import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './App.tsx'

// Gün 12: TanStack Query'nin cache'i bu nesnede duruyor.
// Uygulama başına BİR tane, component'in dışında oluşturulur (neden? src/inceleme/hata2).
const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Altındaki her component useQuery kullanabilir. (C#: services.AddSingleton gibi.) */}
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)
