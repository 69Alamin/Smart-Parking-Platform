import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import ScrollToTop from './components/ScrollToTop'
import MainLayout from './layouts/MainLayout'
import AuthLayout from './layouts/AuthLayout'
import Home from './pages/Home'
import FindParking from './pages/FindParking'
import LocationDetails from './pages/LocationDetails'
import Pricing from './pages/Pricing'
import Support from './pages/Support'
import Login from './pages/Login'
import Register from './pages/Register'
import NotFound from './pages/NotFound'

const AdminApp = lazy(() => import('../../Admin/src/App'))
const ManagerApp = lazy(() => import('../../Manager/src/ManagerApp'))
const DriverApp = lazy(() => import('../../driver/src/App'))

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Pages with navbar + footer */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/find-parking" element={<FindParking />} />
          <Route path="/find-parking/:id" element={<LocationDetails />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/support" element={<Support />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Auth pages (split-screen, no navbar) */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route path="/admin/*" element={<Suspense fallback={null}><AdminApp /></Suspense>} />
        <Route path="/manager/*" element={<Suspense fallback={null}><ManagerApp /></Suspense>} />
        <Route path="/driver/*" element={<Suspense fallback={null}><DriverApp /></Suspense>} />
      </Routes>
    </>
  )
}
