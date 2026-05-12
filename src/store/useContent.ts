import { useSyncExternalStore } from 'react'
import { loadContent, subscribeContent, type SiteContent } from './content'

/**
 * 订阅 PC 官网内容；任意地方调用 saveContent() 后，所有使用该 Hook 的组件会自动重渲染。
 *
 * 使用：
 *   const content = useContent()
 *   return <h1>{content.brand.name}</h1>
 */
export function useContent(): SiteContent {
  return useSyncExternalStore(
    subscribeContent,
    loadContent,
    loadContent, // SSR snapshot：不接入 SSR 时与 client 一致
  )
}
