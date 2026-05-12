import { MessageCircle, Phone, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import RippleButton from './RippleButton'
import { CONTACTS } from '@/config/brand'

/**
 * 三个联系按钮：
 * - 微信咨询（复制微信号）
 * - 立即拨打（tel: 协议）
 * - 在线留言（业务跳转，可挂任意 URL / 弹窗）
 *
 * 同时承担：
 * - Section 内的 CTA 区域（id="contact"）
 * - 移动端常驻底部 Dock（滚出 Hero 后出现）
 */
export default function ContactBar() {
  return (
    <>
      <ContactSection />
      <FloatingDock />
    </>
  )
}

function ContactSection() {
  return (
    <section id="contact" className="section bg-ink-900 pb-28 sm:pb-24">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-25" />
      <div className="relative z-10 mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl">
          准备好开启
          <span className="text-gradient-neon"> AI 化升级</span> 了吗？
        </h2>
        <p className="mt-3 text-sm text-white/65 sm:text-base">
          专业顾问 1V1 沟通，30 分钟梳理你的业务场景与落地方案
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <ContactButtons size="lg" />
        </div>

        <p className="mt-6 text-xs text-white/40">
          免费咨询 · 无承诺合同 · 资料保密
        </p>
      </div>
    </section>
  )
}

/** 滚动到非 Hero 区域后浮现的底部 Dock（移动端关键转化区） */
function FloatingDock() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      // 滚出 70vh 后显示
      setVisible(window.scrollY > window.innerHeight * 0.6)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      className={[
        'safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-3',
        'transition-all duration-500 sm:hidden',
        visible
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-6 opacity-0',
      ].join(' ')}
    >
      <div className="glass-strong pointer-events-auto mx-auto flex max-w-md items-center gap-2 rounded-2xl p-2 shadow-2xl ring-1 ring-white/10">
        <ContactButtons size="md" compact />
      </div>
    </div>
  )
}

function ContactButtons({
  size = 'lg',
  compact = false,
}: {
  size?: 'md' | 'lg'
  compact?: boolean
}) {
  const onWeChat = () => {
    // 复制微信号
    try {
      navigator.clipboard?.writeText(CONTACTS.wechat)
      alert(`已复制微信号：${CONTACTS.wechat}`)
    } catch {
      alert(`微信号：${CONTACTS.wechat}`)
    }
  }

  return (
    <>
      <RippleButton
        variant="primary"
        size={size}
        fullWidth={!compact}
        icon={<MessageCircle size={18} />}
        onClick={onWeChat}
        track={{
          button_name: 'contact_wechat',
          button_type: 'contact',
          button_text: '微信咨询',
        }}
      >
        {compact ? '微信' : '微信咨询'}
      </RippleButton>

      <RippleButton
        variant="cyan"
        size={size}
        fullWidth={!compact}
        icon={<Phone size={18} />}
        href={`tel:${CONTACTS.phone}`}
        track={{
          button_name: 'contact_phone',
          button_type: 'contact',
          target_url: `tel:${CONTACTS.phone}`,
          button_text: '立即拨打',
        }}
      >
        {compact ? '电话' : '立即拨打'}
      </RippleButton>

      <RippleButton
        variant="ghost"
        size={size}
        fullWidth={!compact}
        icon={<Send size={18} />}
        href="mailto:hello@example.com"
        track={{
          button_name: 'contact_message',
          button_type: 'contact',
          target_url: 'mailto:hello@example.com',
          button_text: '在线留言',
        }}
      >
        {compact ? '留言' : '在线留言'}
      </RippleButton>
    </>
  )
}
