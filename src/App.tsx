import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { EmailGateProvider } from './components/EmailGate'
import { Layout } from './components/Layout'
import { Checkout } from './pages/Checkout'
import { Confirmation } from './pages/Confirmation'
import { CoverDetail } from './pages/CoverDetail'
import { Dashboard } from './pages/Dashboard'
import { Home } from './pages/Home'
import { HowItWorks } from './pages/HowItWorks'
import { NotFound } from './pages/NotFound'
import { Quote } from './pages/Quote'

export default function App() {
  return (
    <BrowserRouter>
      <EmailGateProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/quote" element={<Quote />} />
            <Route path="/cover/:id" element={<CoverDetail />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/confirmation/:id" element={<Confirmation />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/404" element={<NotFound />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Route>
        </Routes>
      </EmailGateProvider>
    </BrowserRouter>
  )
}
