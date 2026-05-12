import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || ''
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || ''
export const HAS_SUPABASE = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)

/**
 * 仅在配置完整时才创建客户端，避免本地未配置时报错
 * 使用：import { supabase } from '@/lib/supabase'
 */
export const supabase: SupabaseClient | null = HAS_SUPABASE
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false },
    })
  : null

if (!HAS_SUPABASE && import.meta.env.DEV) {
  console.warn(
    '[supabase] 未配置 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY，追踪事件将只打印不上报。',
  )
}
