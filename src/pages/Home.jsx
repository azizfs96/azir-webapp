import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header.jsx'
import LoginBanner from '../components/LoginBanner.jsx'
import Hero from '../components/Hero.jsx'
import BrandStrip from '../components/BrandStrip.jsx'
import CategoryGrid from '../components/CategoryGrid.jsx'
import SuppliersStrip from '../components/SuppliersStrip.jsx'
import ServiceCards from '../components/ServiceCards.jsx'
import Footer from '../components/Footer.jsx'
import LoginModal from '../components/LoginModal.jsx'

// Pre-login homepage.
export default function Home({ onLoggedIn }) {
  const [loginOpen, setLoginOpen] = useState(false)
  const openLogin = () => setLoginOpen(true)
  const navigate = useNavigate()

  // after login always land on the merchant HOME page, whatever URL we were on
  const handleLoggedIn = () => {
    navigate('/', { replace: true })
    onLoggedIn?.()
  }

  return (
    <div dir="rtl" className="min-h-screen bg-white text-gray-900">
      <Header onLogin={openLogin} />
      <main>
        <LoginBanner onLogin={openLogin} />
        <Hero />
        <BrandStrip />
        <CategoryGrid />
        <SuppliersStrip />
        <ServiceCards />
      </main>
      <Footer />
      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onLoggedIn={handleLoggedIn}
      />
    </div>
  )
}
