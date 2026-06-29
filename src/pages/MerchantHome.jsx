import Hero from '../components/Hero.jsx'
import BrandStrip from '../components/BrandStrip.jsx'
import CategoryGrid from '../components/CategoryGrid.jsx'
import SuppliersStrip from '../components/SuppliersStrip.jsx'
import ServiceCards from '../components/ServiceCards.jsx'

// Merchant landing (Figma 2180:54).
export default function MerchantHome() {
  return (
    <>
      <Hero />
      <BrandStrip />
      <CategoryGrid />
      <SuppliersStrip />
      <ServiceCards />
    </>
  )
}
