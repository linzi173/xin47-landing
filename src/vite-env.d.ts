/// <reference types="vite/client" />

interface ImportMetaEnv {
  /* Vite 内置 */
  readonly MODE: string
  readonly BASE_URL: string
  readonly PROD: boolean
  readonly DEV: boolean
  readonly SSR: boolean

  /* Supabase */
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string

  /* 通用联系方式 */
  readonly VITE_CONTACT_PHONE?: string
  readonly VITE_CONTACT_WECHAT?: string

  /* 域名跳转 */
  readonly VITE_PC_DOMAINS?: string
  readonly VITE_MOBILE_DOMAINS?: string

  /* 公司信息 */
  readonly VITE_COMPANY_LEGAL_NAME?: string
  readonly VITE_COMPANY_ENGLISH_NAME?: string
  readonly VITE_COMPANY_ADDRESS?: string
  readonly VITE_COMPANY_EMAIL?: string
  readonly VITE_COMPANY_ICP?: string
  readonly VITE_COMPANY_PUBLIC_SECURITY?: string
  readonly VITE_COMPANY_COPYRIGHT_SINCE?: string
  readonly VITE_COMPANY_DOMAIN?: string

  /* 运营人员对接链接 */
  readonly VITE_OPS_SALES_WEWORK?: string
  readonly VITE_OPS_SALES_QRCODE?: string
  readonly VITE_OPS_CUSTOMER_GROUP?: string
  readonly VITE_OPS_CONSULT_FORM?: string
  readonly VITE_OPS_DEMO_BOOKING?: string
  readonly VITE_OPS_DEMO_VIDEO?: string
  readonly VITE_OPS_BROCHURE_PDF?: string

  /* SEO */
  readonly VITE_SITE_OG_IMAGE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
