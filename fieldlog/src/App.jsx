import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import PhotosPage from './pages/PhotosPage'
import CostsPage from './pages/CostsPage'
import HistoryPage from './pages/HistoryPage'
import AuthPage from './pages/AuthPage'
import SubscribePage from './pages/SubscribePage'
import './styles/global.css'

function AppRoutes() {
  const { user, hasAccess, loading } = useAuth()

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--text3)' }}>
      loading...
    </div>
  )

  if (!user) return <AuthPage />
  if (!hasAccess) return <SubscribePage />

  return (
    <Layout>
      <Routes>
        <Route path="/"        element={<HomePage />} />
        <Route path="/photos"  element={<PhotosPage />} />
        <Route path="/costs"   element={<CostsPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="*"        element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
