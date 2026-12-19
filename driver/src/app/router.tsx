import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './protected-route'
import { AppShell } from '../components/layout/AppShell'
import { LoginPage } from '../features/auth/LoginPage'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { ParkingPage } from '../features/parking/ParkingPage'
import { ReservationsPage } from '../features/reservations/ReservationsPage'
import { CheckInPage } from '../features/checkin/CheckInPage'
import { HistoryPage } from '../features/history/HistoryPage'
import { ViolationsPage } from '../features/violations/ViolationsPage'
import { MessagesPage } from '../features/messages/MessagesPage'
import { PaymentsPage } from '../features/payments/PaymentsPage'
import { ProfilePage } from '../features/profile/ProfilePage'
import { SettingsPage } from '../features/settings/SettingsPage'

export function AppRouter() {
  return (
    <div className="driver-portal">
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="find-parking" element={<ParkingPage />} />
            <Route path="reservations" element={<ReservationsPage />} />
            <Route path="check-in" element={<CheckInPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="violations" element={<ViolationsPage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>
        <Route path="" element={<Navigate to="/driver/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/driver/dashboard" replace />} />
      </Routes>
    </div>
  )
}
