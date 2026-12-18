import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import '@/assets/scss/app.scss'
import { AuthProvider } from '@/auth/AuthProvider'
import { ThemeProvider } from '@/layouts/ThemeProvider'
import AppRoutes from '@/routes/AppRoutes'
import { DataProvider } from '@/store/DataProvider'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ThemeProvider>
        <DataProvider>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </DataProvider>
        <ToastContainer theme="colored" autoClose={3500} />
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
