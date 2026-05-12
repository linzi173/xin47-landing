import NavBar from '@/components/pc/NavBar'
import PCHero from '@/components/pc/PCHero'
import PCFeatures from '@/components/pc/PCFeatures'
import PCCases from '@/components/pc/PCCases'
import PCFooter from '@/components/pc/PCFooter'

/**
 * PC 端官网（路由 "/site"）
 * 所有内容从 useContent() 读取，由 /admin 后台编辑后实时同步。
 */
export default function PCSite() {
  return (
    <main className="min-h-screen w-full bg-ink-950 text-white">
      <NavBar />
      <PCHero />
      <PCFeatures />
      <PCCases />
      <PCFooter />
    </main>
  )
}
