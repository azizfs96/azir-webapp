import { useState } from 'react'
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
        onLoggedIn={onLoggedIn}
      />
    </div>
  )
}
