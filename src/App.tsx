import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from './theme/ThemeProvider'
import { AuthProvider } from './lib/AuthContext'
import { VoiceProvider } from './lib/VoiceContext'
import { PublicOnly, RequireAuth } from './components/auth/RouteGuards'
import { OnboardingPage } from './pages/onboarding/OnboardingPage'
import { LoginPage } from './pages/login/LoginPage'
import { HomePage } from './pages/HomePage'
import { RecordsPage } from './pages/RecordsPage'
import { PreparePage } from './pages/PreparePage'
import { SettingsPage } from './pages/SettingsPage'
import { IntakePage } from './pages/IntakePage'
import { ScannerPage } from './pages/ScannerPage'
import { SelfCarePage } from './pages/SelfCarePage'
import { DoctorChatPage } from './pages/DoctorChatPage'
import { useAuth } from './lib/AuthContext'

function RootRedirect() {
  const { isAuthenticated } = useAuth()
  return <Navigate to={isAuthenticated ? '/home' : '/login'} replace />
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <VoiceProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<RootRedirect />} />
              <Route
                path="/login"
                element={
                  <PublicOnly>
                    <LoginPage />
                  </PublicOnly>
                }
              />
              <Route
                path="/onboarding"
                element={
                  <PublicOnly>
                    <OnboardingPage />
                  </PublicOnly>
                }
              />
              <Route
                path="/home"
                element={
                  <RequireAuth>
                    <HomePage />
                  </RequireAuth>
                }
              />
              <Route
                path="/records"
                element={
                  <RequireAuth>
                    <RecordsPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/prepare"
                element={
                  <RequireAuth>
                    <PreparePage />
                  </RequireAuth>
                }
              />
              <Route
                path="/settings"
                element={
                  <RequireAuth>
                    <SettingsPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/intake"
                element={
                  <RequireAuth>
                    <IntakePage />
                  </RequireAuth>
                }
              />
              <Route
                path="/scanner"
                element={
                  <RequireAuth>
                    <ScannerPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/scan"
                element={
                  <RequireAuth>
                    <ScannerPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/self-care"
                element={
                  <RequireAuth>
                    <SelfCarePage />
                  </RequireAuth>
                }
              />
              <Route
                path="/doctor-chat"
                element={
                  <RequireAuth>
                    <DoctorChatPage />
                  </RequireAuth>
                }
              />
              <Route path="*" element={<RootRedirect />} />
            </Routes>
          </BrowserRouter>
        </VoiceProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
