import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import NotFound from '@/components/ui/NotFound'
import AppLayout from '@/layouts/AppLayout'
import AuthPage from '@/pages/auth/AuthPage'

const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const CalendarPage = lazy(() => import('@/pages/CalendarPage'))
const PropertiesPage = lazy(() => import('@/pages/properties/PropertiesPage'))
const PropertyFormPage = lazy(() => import('@/pages/properties/PropertyFormPage'))
const PropertyDetailsPage = lazy(() => import('@/pages/properties/PropertyDetailsPage'))
const PeoplePage = lazy(() => import('@/pages/people/PeoplePage'))
const PersonFormPage = lazy(() => import('@/pages/people/PersonFormPage'))
const PersonDetailsPage = lazy(() => import('@/pages/people/PersonDetailsPage'))
const OrdersPage = lazy(() => import('@/pages/orders/OrdersPage'))
const TransactionsPage = lazy(() => import('@/pages/orders/TransactionsPage'))
const InvoicePage = lazy(() => import('@/pages/orders/InvoicePage'))
const ReviewsPage = lazy(() => import('@/pages/ReviewsPage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))

const AppRoutes = () => (
  <Routes>
    <Route path="/sign-in" element={<AuthPage key="sign-in" mode="sign-in" />} />
    <Route path="/sign-up" element={<AuthPage key="sign-up" mode="sign-up" />} />
    <Route element={<AppLayout />}>
      <Route index element={<DashboardPage />} />
      <Route path="/calendar" element={<CalendarPage />} />
      <Route path="/properties" element={<PropertiesPage />} />
      <Route path="/properties/new" element={<PropertyFormPage />} />
      <Route path="/properties/:id" element={<PropertyDetailsPage />} />
      <Route path="/properties/:id/edit" element={<PropertyFormPage />} />
      {['agents', 'customers'].map((collection) => (
        <Route key={collection} path={`/${collection}`}>
          <Route index element={<PeoplePage collection={collection} />} />
          <Route path="new" element={<PersonFormPage collection={collection} />} />
          <Route path=":id" element={<PersonDetailsPage collection={collection} />} />
          <Route path=":id/edit" element={<PersonFormPage collection={collection} />} />
        </Route>
      ))}
      <Route path="/orders" element={<OrdersPage />} />
      <Route path="/transactions" element={<TransactionsPage />} />
      <Route path="/transactions/:id" element={<InvoicePage />} />
      <Route path="/reviews" element={<ReviewsPage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
)
export default AppRoutes
