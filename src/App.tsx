import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ComingSoonProvider } from './components/ComingSoon'
import { Layout } from './components/Layout'
import { AuthProvider } from './lib/auth'
import { Admin } from './pages/Admin'
import { Login, RequireAuth, Signup } from './pages/Auth'
import { Checkout } from './pages/Checkout'
import { Confirmation } from './pages/Confirmation'
import { CoverDetail } from './pages/CoverDetail'
import { Dashboard } from './pages/Dashboard'
import { Home } from './pages/Home'
import { HowItWorks } from './pages/HowItWorks'
import { NotFound } from './pages/NotFound'
import { Quote } from './pages/Quote'
import { Wallet } from './pages/Wallet'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ComingSoonProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/quote" element={<Quote />} />
              <Route path="/cover/:id" element={<CoverDetail />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
              <Route path="/confirmation/:id" element={<RequireAuth><Confirmation /></RequireAuth>} />
              <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
              <Route path="/wallet" element={<RequireAuth><Wallet /></RequireAuth>} />
              <Route path="/admin" element={<RequireAuth admin><Admin /></RequireAuth>} />
              <Route path="/404" element={<NotFound />} />
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Route>
          </Routes>
        </ComingSoonProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
