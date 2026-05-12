import Hero from '@/components/Hero'
import PainPoints from '@/components/PainPoints'
import CoreFeatures from '@/components/CoreFeatures'
import ContactBar from '@/components/ContactBar'
import Footer from '@/components/Footer'
import {
  OPS_CORE_FEATURES,
  OPS_CORE_FEATURES_HEADING,
  OPS_HERO,
  OPS_PAIN_POINTS,
  OPS_PAIN_POINTS_HEADING,
} from '@/config/brand'

/**
 * 运营人员专属落地页（路由 "/ops"）
 * 复用同一套组件与设计系统，仅切换文案配置
 */
export default function OpsLanding() {
  return (
    <main className="min-h-screen w-full bg-ink-950 text-white">
      <Hero content={OPS_HERO} trackPrefix="ops_" />
      <PainPoints items={OPS_PAIN_POINTS} heading={OPS_PAIN_POINTS_HEADING} />
      <CoreFeatures
        items={OPS_CORE_FEATURES}
        heading={OPS_CORE_FEATURES_HEADING}
      />
      <ContactBar />
      <Footer />
    </main>
  )
}
