import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import Introduction from '../components/Introduction'
import Services from '../components/Services'
import HowItWorks from '../components/HowItWorks'
import WhyChoose from '../components/WhyChoose'
import Featured from '../components/Featured'
import CTA from '../components/CTA'
import Footer from '../components/Footer'

function Home() {
  return (
    <div className="min-h-screen bg-white font-sans text-forest-950 selection:bg-sprout-200 selection:text-forest-950">
      <Navbar />
      <main>
        <Hero />
        <Introduction />
        <Services />
        <HowItWorks />
        <WhyChoose />
        <Featured />
        <CTA />
      </main>
      <Footer />
    </div>
  )
}

export default Home
