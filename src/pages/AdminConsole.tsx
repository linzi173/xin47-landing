import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  CircleAlert,
  Database,
  Download,
  Eye,
  FileText,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Megaphone,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Trash2,
  Upload,
} from 'lucide-react'
import {
  DEFAULT_CONTENT,
  exportContent,
  resetContent,
  saveContent,
  type SiteContent,
} from '@/store/content'
import { useContent } from '@/store/useContent'

// =====================================================================
// 分区菜单
// =====================================================================

type SectionKey = 'brand' | 'nav' | 'hero' | 'features' | 'cases' | 'footer'

const SECTIONS: Array<{
  key: SectionKey
  label: string
  icon: typeof Settings
  desc: string
}> = [
  { key: 'brand', label: '品牌', icon: Settings, desc: '名称 / Logo / 标语' },
  { key: 'nav', label: '导航', icon: LayoutGrid, desc: '顶部导航条目' },
  { key: 'hero', label: '首屏', icon: Megaphone, desc: '主标题 / CTA / 数据' },
  { key: 'features', label: '功能', icon: Layers, desc: '核心能力卡片' },
  { key: 'cases', label: '案例', icon: ImageIcon, desc: '客户案例' },
  { key: 'footer', label: '页脚', icon: FileText, desc: '链接列 / 版权' },
]

// =====================================================================
// 主页面
// =====================================================================

export default function AdminConsole() {
  const persisted = useContent()
  const [draft, setDraft] = useState<SiteContent>(persisted)
  const [active, setActive] = useState<SectionKey>('brand')
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null,
  )
  const [confirmReset, setConfirmReset] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // 检测脏状态
  const dirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(persisted),
    [draft, persisted],
  )

  // 持久数据变化时，如本地无脏改则跟随更新
  useEffect(() => {
    if (!dirty) setDraft(persisted)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [persisted])

  // 离开前提示
  useEffect(() => {
    if (!dirty) return
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])

  // toast 自动消失
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 2200)
    return () => window.clearTimeout(t)
  }, [toast])

  // ---- 操作 ----
  const handleSave = useCallback(() => {
    saveContent(draft)
    setToast({ kind: 'ok', text: '已保存，官网已实时同步' })
  }, [draft])

  const handleExport = useCallback(() => {
    const blob = new Blob([exportContent()], {
      type: 'application/json;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `site_content_${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setToast({ kind: 'ok', text: '已导出 JSON' })
  }, [])

  const handleImportFile = useCallback(
    (file: File) => {
      const reader = new FileReader()
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result))
          // 浅校验 + 用默认补全
          const next = mergeWithDefault(parsed)
          setDraft(next)
          setToast({ kind: 'ok', text: '已载入文件，记得点保存' })
        } catch (err) {
          console.error(err)
          setToast({ kind: 'err', text: '导入失败：JSON 格式有误' })
        }
      }
      reader.readAsText(file)
    },
    [],
  )

  const handleReset = useCallback(() => {
    const fresh = resetContent()
    setDraft(fresh)
    setConfirmReset(false)
    setToast({ kind: 'ok', text: '已重置为默认内容' })
  }, [])

  const updateSection = <K extends SectionKey>(
    key: K,
    next: SiteContent[K],
  ) => {
    setDraft((d) => ({ ...d, [key]: next }))
  }

  return (
    <main className="min-h-screen w-full bg-ink-950 text-white">
      {/* 顶部工具栏 */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-ink-950/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-5 sm:px-8 lg:px-10">
          <Link
            to="/site"
            className="glass inline-flex h-9 w-9 items-center justify-center rounded-full text-white/70 hover:text-white"
            aria-label="返回官网"
          >
            <ArrowLeft size={16} />
          </Link>
          <div className="flex items-center gap-2">
            <Database size={16} className="text-neon-500" />
            <h1 className="text-sm font-semibold">内容管理后台</h1>
            <span className="hidden text-[11px] text-white/45 sm:inline">
              · 编辑后点击保存即实时同步到 /site
            </span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {dirty && (
              <span className="hidden items-center gap-1.5 rounded-full bg-amber-400/10 px-2.5 py-1 text-[11px] text-amber-300 sm:inline-flex">
                <CircleAlert size={12} />
                未保存的更改
              </span>
            )}
            <Link
              to="/site"
              target="_blank"
              className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-white/80 hover:text-white"
            >
              <Eye size={13} />
              预览
            </Link>
            <button
              type="button"
              onClick={handleExport}
              className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-white/80 hover:text-white"
            >
              <Download size={13} />
              导出
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-white/80 hover:text-white"
            >
              <Upload size={13} />
              导入
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) handleImportFile(f)
                e.target.value = ''
              }}
            />
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-rose-300 hover:text-rose-200"
            >
              <RotateCcw size={13} />
              重置
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!dirty}
              className="press inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-ink-950 shadow-glow disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                background:
                  'linear-gradient(135deg, #00ff88 0%, #00d4ff 100%)',
              }}
            >
              <Save size={13} />
              保存
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-6 sm:px-8 lg:grid-cols-[220px_1fr] lg:px-10">
        {/* 左侧导航 */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <nav className="glass-strong rounded-2xl p-2">
            {SECTIONS.map((s) => {
              const Icon = s.icon
              const isActive = active === s.key
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setActive(s.key)}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-white/65 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-lg ${
                      isActive
                        ? 'text-neon-500'
                        : 'text-white/45 group-hover:text-white/70'
                    }`}
                    style={
                      isActive
                        ? {
                            background:
                              'linear-gradient(135deg, rgba(0,255,136,0.18), rgba(0,212,255,0.18))',
                            boxShadow:
                              '0 0 0 1px rgba(0,255,136,0.25), inset 0 1px 0 rgba(255,255,255,0.15)',
                          }
                        : undefined
                    }
                  >
                    <Icon size={15} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{s.label}</span>
                    <span className="block truncate text-[11px] text-white/45">
                      {s.desc}
                    </span>
                  </span>
                </button>
              )
            })}
          </nav>
        </aside>

        {/* 右侧编辑区 */}
        <section className="min-w-0">
          {active === 'brand' && (
            <BrandEditor
              value={draft.brand}
              onChange={(v) => updateSection('brand', v)}
            />
          )}
          {active === 'nav' && (
            <NavEditor
              value={draft.nav}
              onChange={(v) => updateSection('nav', v)}
            />
          )}
          {active === 'hero' && (
            <HeroEditor
              value={draft.hero}
              onChange={(v) => updateSection('hero', v)}
            />
          )}
          {active === 'features' && (
            <FeaturesEditor
              value={draft.features}
              onChange={(v) => updateSection('features', v)}
            />
          )}
          {active === 'cases' && (
            <CasesEditor
              value={draft.cases}
              onChange={(v) => updateSection('cases', v)}
            />
          )}
          {active === 'footer' && (
            <FooterEditor
              value={draft.footer}
              onChange={(v) => updateSection('footer', v)}
            />
          )}
        </section>
      </div>

      {/* Toast */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4">
          <div
            className={`glass-strong pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2 text-sm ${
              toast.kind === 'ok' ? 'text-neon-500' : 'text-rose-300'
            }`}
          >
            {toast.kind === 'ok' ? (
              <Check size={14} />
            ) : (
              <AlertTriangle size={14} />
            )}
            {toast.text}
          </div>
        </div>
      )}

      {/* 重置确认对话框 */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-5"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-strong w-full max-w-sm rounded-2xl border border-white/10 p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-rose-500/15 text-rose-300">
                <RotateCcw size={16} />
              </span>
              <div className="flex-1">
                <h3 className="text-sm font-semibold">确定重置为默认内容？</h3>
                <p className="mt-1 text-xs text-white/55">
                  此操作会清空 localStorage 中的自定义内容，且立刻反映到官网。
                </p>
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-full px-3.5 py-1.5 text-xs text-white/70 hover:bg-white/5 hover:text-white"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="press rounded-full bg-rose-500/90 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
              >
                确认重置
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

// =====================================================================
// 通用编辑控件
// =====================================================================

function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between">
        <span className="text-xs font-medium text-white/75">{label}</span>
        {hint && <span className="text-[10px] text-white/35">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white/90 placeholder-white/30 transition focus:border-neon-500/70 focus:outline-none focus:ring-2 focus:ring-neon-500/20 ${
        props.className ?? ''
      }`}
    />
  )
}

function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full resize-y rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm leading-relaxed text-white/90 placeholder-white/30 transition focus:border-neon-500/70 focus:outline-none focus:ring-2 focus:ring-neon-500/20 ${
        props.className ?? ''
      }`}
    />
  )
}

function SelectInput<T extends string>(props: {
  value: T
  onChange: (v: T) => void
  options: Array<{ value: T; label: string }>
}) {
  return (
    <select
      value={props.value}
      onChange={(e) => props.onChange(e.target.value as T)}
      className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white/90 focus:border-neon-500/70 focus:outline-none"
    >
      {props.options.map((o) => (
        <option key={o.value} value={o.value} className="bg-ink-950">
          {o.label}
        </option>
      ))}
    </select>
  )
}

function SectionCard({
  title,
  subtitle,
  children,
  actions,
}: {
  title: string
  subtitle?: string
  children: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="glass-strong rounded-2xl p-5">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-white">{title}</h2>
          {subtitle && (
            <p className="mt-1 text-xs text-white/50">{subtitle}</p>
          )}
        </div>
        {actions}
      </div>
      {children}
    </div>
  )
}

/** 通用数组编辑器：渲染每一项的内容由 renderItem 决定 */
function ArrayEditor<T>({
  items,
  onChange,
  renderItem,
  newItem,
  emptyText = '暂无条目',
  itemTitle,
}: {
  items: T[]
  onChange: (next: T[]) => void
  renderItem: (item: T, update: (patch: Partial<T>) => void) => ReactNode
  newItem: () => T
  emptyText?: string
  itemTitle?: (item: T, index: number) => string
}) {
  const move = (i: number, delta: -1 | 1) => {
    const j = i + delta
    if (j < 0 || j >= items.length) return
    const copy = items.slice()
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
    onChange(copy)
  }
  const remove = (i: number) => {
    const copy = items.slice()
    copy.splice(i, 1)
    onChange(copy)
  }
  const update = (i: number, patch: Partial<T>) => {
    const copy = items.slice()
    copy[i] = { ...copy[i], ...patch }
    onChange(copy)
  }
  return (
    <div className="space-y-3">
      {items.length === 0 && (
        <div className="rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-white/40">
          {emptyText}
        </div>
      )}
      {items.map((item, i) => (
        <div
          key={i}
          className="rounded-xl border border-white/10 bg-black/20 p-4"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-medium text-white/55">
              {itemTitle ? itemTitle(item, i) : `条目 ${i + 1}`}
            </span>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0}
                className="grid h-7 w-7 place-items-center rounded text-white/55 hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                aria-label="上移"
              >
                <ChevronUp size={14} />
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === items.length - 1}
                className="grid h-7 w-7 place-items-center rounded text-white/55 hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                aria-label="下移"
              >
                <ChevronDown size={14} />
              </button>
              <button
                type="button"
                onClick={() => remove(i)}
                className="grid h-7 w-7 place-items-center rounded text-rose-300 hover:bg-rose-500/10 hover:text-rose-200"
                aria-label="删除"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
          {renderItem(item, (patch) => update(i, patch))}
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, newItem()])}
        className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-white/15 px-3 py-1.5 text-xs text-white/65 hover:border-neon-500/60 hover:text-white"
      >
        <Plus size={13} />
        新增
      </button>
    </div>
  )
}

// =====================================================================
// 各 Section 编辑器
// =====================================================================

function BrandEditor({
  value,
  onChange,
}: {
  value: SiteContent['brand']
  onChange: (v: SiteContent['brand']) => void
}) {
  return (
    <SectionCard title="品牌" subtitle="官网导航栏、页脚、Logo 处展示">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="品牌名称">
          <TextInput
            value={value.name}
            onChange={(e) => onChange({ ...value, name: e.target.value })}
          />
        </Field>
        <Field label="Logo 字标" hint="1-3 个字符">
          <TextInput
            value={value.logoMark}
            maxLength={3}
            onChange={(e) => onChange({ ...value, logoMark: e.target.value })}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="品牌标语">
            <TextArea
              value={value.tagline}
              rows={2}
              onChange={(e) => onChange({ ...value, tagline: e.target.value })}
            />
          </Field>
        </div>
      </div>
    </SectionCard>
  )
}

function NavEditor({
  value,
  onChange,
}: {
  value: SiteContent['nav']
  onChange: (v: SiteContent['nav']) => void
}) {
  return (
    <SectionCard title="导航" subtitle="顶部导航条目，支持锚点（#features）或路径（/ops）">
      <ArrayEditor
        items={value}
        onChange={onChange}
        newItem={() => ({ label: '新条目', href: '#' })}
        itemTitle={(item) => item.label || '(未命名)'}
        renderItem={(item, update) => (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="文案">
              <TextInput
                value={item.label}
                onChange={(e) => update({ label: e.target.value })}
              />
            </Field>
            <Field label="链接 / 锚点">
              <TextInput
                value={item.href}
                onChange={(e) => update({ href: e.target.value })}
              />
            </Field>
          </div>
        )}
      />
    </SectionCard>
  )
}

function HeroEditor({
  value,
  onChange,
}: {
  value: SiteContent['hero']
  onChange: (v: SiteContent['hero']) => void
}) {
  return (
    <div className="space-y-5">
      <SectionCard title="首屏文案" subtitle="支持渐变高亮：前缀 + 高亮 + 后缀">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="顶部 Badge">
              <TextInput
                value={value.badge}
                onChange={(e) => onChange({ ...value, badge: e.target.value })}
              />
            </Field>
          </div>
          <Field label="标题前缀">
            <TextInput
              value={value.titlePrefix}
              onChange={(e) =>
                onChange({ ...value, titlePrefix: e.target.value })
              }
            />
          </Field>
          <Field label="高亮文字" hint="渲染为荧光渐变">
            <TextInput
              value={value.titleHighlight}
              onChange={(e) =>
                onChange({ ...value, titleHighlight: e.target.value })
              }
            />
          </Field>
          <Field label="标题后缀">
            <TextInput
              value={value.titleSuffix ?? ''}
              onChange={(e) =>
                onChange({ ...value, titleSuffix: e.target.value })
              }
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="副标题">
              <TextArea
                value={value.subtitle}
                rows={3}
                onChange={(e) =>
                  onChange({ ...value, subtitle: e.target.value })
                }
              />
            </Field>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="CTA 按钮" subtitle="主 / 次按钮文案与跳转链接">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-black/20 p-4">
            <div className="mb-3 text-xs text-white/55">主按钮</div>
            <div className="space-y-3">
              <Field label="文案">
                <TextInput
                  value={value.primaryCta.label}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      primaryCta: { ...value.primaryCta, label: e.target.value },
                    })
                  }
                />
              </Field>
              <Field label="跳转">
                <TextInput
                  value={value.primaryCta.href}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      primaryCta: { ...value.primaryCta, href: e.target.value },
                    })
                  }
                />
              </Field>
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/20 p-4">
            <div className="mb-3 text-xs text-white/55">次按钮</div>
            <div className="space-y-3">
              <Field label="文案">
                <TextInput
                  value={value.secondaryCta.label}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      secondaryCta: {
                        ...value.secondaryCta,
                        label: e.target.value,
                      },
                    })
                  }
                />
              </Field>
              <Field label="跳转">
                <TextInput
                  value={value.secondaryCta.href}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      secondaryCta: {
                        ...value.secondaryCta,
                        href: e.target.value,
                      },
                    })
                  }
                />
              </Field>
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="数据指标" subtitle="首屏底部 4 项数字展示">
        <ArrayEditor
          items={value.stats}
          onChange={(stats) => onChange({ ...value, stats })}
          newItem={() => ({ value: '0', label: '指标' })}
          itemTitle={(item) => `${item.value} · ${item.label}`}
          renderItem={(item, update) => (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="数值">
                <TextInput
                  value={item.value}
                  onChange={(e) => update({ value: e.target.value })}
                />
              </Field>
              <Field label="名称">
                <TextInput
                  value={item.label}
                  onChange={(e) => update({ label: e.target.value })}
                />
              </Field>
            </div>
          )}
        />
      </SectionCard>
    </div>
  )
}

const FEATURE_ICON_OPTIONS: Array<{
  value: SiteContent['features']['items'][number]['icon']
  label: string
}> = [
  { value: 'Database', label: 'Database 数据' },
  { value: 'Workflow', label: 'Workflow 工作流' },
  { value: 'Sparkles', label: 'Sparkles 智能' },
  { value: 'Bolt', label: 'Bolt 性能' },
  { value: 'Shield', label: 'Shield 安全' },
  { value: 'Globe', label: 'Globe 生态' },
]

function FeaturesEditor({
  value,
  onChange,
}: {
  value: SiteContent['features']
  onChange: (v: SiteContent['features']) => void
}) {
  return (
    <div className="space-y-5">
      <SectionCard title="功能区标题">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="顶部 Eyebrow">
            <TextInput
              value={value.eyebrow}
              onChange={(e) => onChange({ ...value, eyebrow: e.target.value })}
            />
          </Field>
          <Field label="标题前缀">
            <TextInput
              value={value.titlePrefix}
              onChange={(e) =>
                onChange({ ...value, titlePrefix: e.target.value })
              }
            />
          </Field>
          <Field label="高亮文字">
            <TextInput
              value={value.titleHighlight}
              onChange={(e) =>
                onChange({ ...value, titleHighlight: e.target.value })
              }
            />
          </Field>
          <div className="sm:col-span-3">
            <Field label="描述">
              <TextArea
                value={value.desc ?? ''}
                rows={2}
                onChange={(e) => onChange({ ...value, desc: e.target.value })}
              />
            </Field>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="功能卡片">
        <ArrayEditor
          items={value.items}
          onChange={(items) => onChange({ ...value, items })}
          newItem={() => ({
            icon: 'Sparkles',
            title: '新功能',
            desc: '描述',
            tag: '标签',
          })}
          itemTitle={(item) => item.title || '(未命名)'}
          renderItem={(item, update) => (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="标题">
                <TextInput
                  value={item.title}
                  onChange={(e) => update({ title: e.target.value })}
                />
              </Field>
              <Field label="标签">
                <TextInput
                  value={item.tag}
                  onChange={(e) => update({ tag: e.target.value })}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="描述">
                  <TextArea
                    value={item.desc}
                    rows={2}
                    onChange={(e) => update({ desc: e.target.value })}
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="图标">
                  <SelectInput
                    value={item.icon}
                    onChange={(v) => update({ icon: v })}
                    options={FEATURE_ICON_OPTIONS}
                  />
                </Field>
              </div>
            </div>
          )}
        />
      </SectionCard>
    </div>
  )
}

function CasesEditor({
  value,
  onChange,
}: {
  value: SiteContent['cases']
  onChange: (v: SiteContent['cases']) => void
}) {
  return (
    <div className="space-y-5">
      <SectionCard title="案例区标题">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="顶部 Eyebrow">
            <TextInput
              value={value.eyebrow}
              onChange={(e) => onChange({ ...value, eyebrow: e.target.value })}
            />
          </Field>
          <Field label="标题前缀">
            <TextInput
              value={value.titlePrefix}
              onChange={(e) =>
                onChange({ ...value, titlePrefix: e.target.value })
              }
            />
          </Field>
          <Field label="高亮数字 / 文字">
            <TextInput
              value={value.titleHighlight}
              onChange={(e) =>
                onChange({ ...value, titleHighlight: e.target.value })
              }
            />
          </Field>
          <div className="sm:col-span-3">
            <Field label="描述">
              <TextArea
                value={value.desc ?? ''}
                rows={2}
                onChange={(e) => onChange({ ...value, desc: e.target.value })}
              />
            </Field>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="客户案例">
        <ArrayEditor
          items={value.items}
          onChange={(items) => onChange({ ...value, items })}
          newItem={() => ({
            logoMark: '客',
            name: '某客户',
            industry: '行业',
            quote: '案例描述',
            metric: '+0%',
            metricLabel: '指标',
          })}
          itemTitle={(item) => `${item.logoMark} · ${item.name}`}
          renderItem={(item, update) => (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Logo 字标" hint="1-2 字">
                <TextInput
                  value={item.logoMark}
                  maxLength={2}
                  onChange={(e) => update({ logoMark: e.target.value })}
                />
              </Field>
              <Field label="客户名称">
                <TextInput
                  value={item.name}
                  onChange={(e) => update({ name: e.target.value })}
                />
              </Field>
              <Field label="行业">
                <TextInput
                  value={item.industry}
                  onChange={(e) => update({ industry: e.target.value })}
                />
              </Field>
              <Field label="核心指标" hint="如 +42%">
                <TextInput
                  value={item.metric}
                  onChange={(e) => update({ metric: e.target.value })}
                />
              </Field>
              <Field label="指标名称">
                <TextInput
                  value={item.metricLabel}
                  onChange={(e) => update({ metricLabel: e.target.value })}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="客户原话 / 案例描述">
                  <TextArea
                    value={item.quote}
                    rows={3}
                    onChange={(e) => update({ quote: e.target.value })}
                  />
                </Field>
              </div>
            </div>
          )}
        />
      </SectionCard>
    </div>
  )
}

function FooterEditor({
  value,
  onChange,
}: {
  value: SiteContent['footer']
  onChange: (v: SiteContent['footer']) => void
}) {
  return (
    <div className="space-y-5">
      <SectionCard title="页脚版权">
        <Field label="版权文字">
          <TextInput
            value={value.copyright}
            onChange={(e) => onChange({ ...value, copyright: e.target.value })}
          />
        </Field>
      </SectionCard>

      <SectionCard title="链接列" subtitle="每列由若干链接组成">
        <ArrayEditor
          items={value.columns}
          onChange={(columns) => onChange({ ...value, columns })}
          newItem={() => ({ title: '新分组', links: [] })}
          itemTitle={(item) => item.title || '(未命名)'}
          renderItem={(item, update) => (
            <div className="space-y-3">
              <Field label="分组标题">
                <TextInput
                  value={item.title}
                  onChange={(e) => update({ title: e.target.value })}
                />
              </Field>
              <ArrayEditor<{ label: string; href: string }>
                items={item.links}
                onChange={(links) => update({ links })}
                newItem={() => ({ label: '新链接', href: '#' })}
                itemTitle={(l) => l.label || '(未命名)'}
                emptyText="该分组暂无链接"
                renderItem={(l, updateLink) => (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="文案">
                      <TextInput
                        value={l.label}
                        onChange={(e) =>
                          updateLink({ label: e.target.value })
                        }
                      />
                    </Field>
                    <Field label="链接">
                      <TextInput
                        value={l.href}
                        onChange={(e) =>
                          updateLink({ href: e.target.value })
                        }
                      />
                    </Field>
                  </div>
                )}
              />
            </div>
          )}
        />
      </SectionCard>
    </div>
  )
}

// =====================================================================
// 工具函数
// =====================================================================

/** 导入 JSON 时合并默认结构，避免缺字段炸渲染 */
function mergeWithDefault(input: unknown): SiteContent {
  if (typeof input !== 'object' || input === null) return DEFAULT_CONTENT
  const result = JSON.parse(JSON.stringify(DEFAULT_CONTENT)) as Record<string, unknown>
  for (const key of Object.keys(input as Record<string, unknown>)) {
    const v = (input as Record<string, unknown>)[key]
    if (v !== undefined) result[key] = v
  }
  return result as unknown as SiteContent
}
