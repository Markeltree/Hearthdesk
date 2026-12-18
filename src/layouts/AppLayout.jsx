import { Suspense, useEffect } from 'react'
import { Container } from 'react-bootstrap'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/auth/AuthProvider'
import { BRAND } from '@/config/brand'
import ErrorBoundary from './ErrorBoundary'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import { useTheme } from './ThemeProvider'

const AppLayout = () => {
  const { user } = useAuth()
  const { drawerOpen, closeDrawer } = useTheme()
  const location = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  if (!user) return <Navigate to="/sign-in" replace state={{ from: location.pathname + location.search }} />
  return (
    <div className="wrapper">
      <Topbar />
      <Sidebar />
      {drawerOpen && <div className="offcanvas-backdrop fade show" onClick={closeDrawer} />}
      <main className="page-content">
        <Container fluid>
          <ErrorBoundary key={location.pathname}>
            <Suspense fallback={<div className="text-center py-5 text-muted">Loading…</div>}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </Container>
        <footer className="footer text-center">
          {new Date().getFullYear()} © {BRAND.name}
        </footer>
      </main>
    </div>
  )
}
export default AppLayout
