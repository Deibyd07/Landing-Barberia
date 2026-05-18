import Loader           from '@/components/landing/Loader'
import Navbar           from '@/components/landing/Navbar'
import Hero             from '@/components/landing/Hero'
import About            from '@/components/landing/About'
import Services         from '@/components/landing/Services'
import Pricing          from '@/components/landing/Pricing'
import Testimonials     from '@/components/landing/Testimonials'
import Implementation   from '@/components/landing/Implementation'
import Contact          from '@/components/landing/Contact'
import CtaFinal         from '@/components/landing/CtaFinal'
import Footer           from '@/components/landing/Footer'
import WhatsAppFloat    from '@/components/landing/WhatsAppFloat'
import ScrollAnimationInit from '@/components/landing/ScrollAnimationInit'
import CounterInit      from '@/components/landing/CounterInit'

export default function LandingPage() {
  return (
    <>
      <Loader />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Services />
        <Pricing />
        <Testimonials />
        <Implementation />
        <Contact />
        <CtaFinal />
      </main>
      <Footer />
      <WhatsAppFloat />
      <ScrollAnimationInit />
      <CounterInit />
    </>
  )
}
