import Hero from '@/components/Hero'
import PainPoints from '@/components/PainPoints'
import CoreFeatures from '@/components/CoreFeatures'
import ContactBar from '@/components/ContactBar'
import Footer from '@/components/Footer'

/**
 * 消费者 / 决策者落地页（路由 "/"）
 * 使用 brand.ts 默认配置：HERO / PAIN_POINTS / CORE_FEATURES
 */
export default function ConsumerLanding() {
  return (
    <main className="min-h-screen w-full bg-ink-950 text-white">
      <Hero trackPrefix="home_" />
      <PainPoints />
      <CoreFeatures />
      <ContactBar />
      <Footer />
    </main>
  )
}
