/**
 * 轻量 UA / referrer 解析器
 * 不引入第三方库，能覆盖最常见场景，足够用于上报统计
 */

export type DeviceType = 'mobile' | 'tablet' | 'desktop'

export interface ParsedUA {
  device_type: DeviceType
  browser: string
  browser_version: string
  os: string
  os_version: string
}

export function parseUA(ua = navigator.userAgent): ParsedUA {
  const u = ua || ''

  // device
  const isTablet = /iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(u)
  const isMobile = /Mobi|Android|iPhone|iPod|IEMobile|BlackBerry|Opera Mini/i.test(u)
  const device_type: DeviceType = isTablet ? 'tablet' : isMobile ? 'mobile' : 'desktop'

  // browser
  let browser = 'Unknown'
  let browser_version = ''
  const browserRules: Array<[RegExp, string]> = [
    [/Edg\/([\d.]+)/, 'Edge'],
    [/OPR\/([\d.]+)/, 'Opera'],
    [/Firefox\/([\d.]+)/, 'Firefox'],
    [/MicroMessenger\/([\d.]+)/, 'WeChat'],
    [/MQQBrowser\/([\d.]+)/, 'QQBrowser'],
    [/UCBrowser\/([\d.]+)/, 'UC'],
    [/CriOS\/([\d.]+)/, 'Chrome'],
    [/Chrome\/([\d.]+)/, 'Chrome'],
    [/Version\/([\d.]+).*Safari/, 'Safari'],
  ]
  for (const [re, name] of browserRules) {
    const m = u.match(re)
    if (m) {
      browser = name
      browser_version = m[1] || ''
      break
    }
  }

  // os
  let os = 'Unknown'
  let os_version = ''
  if (/Windows NT ([\d.]+)/.test(u)) {
    os = 'Windows'
    os_version = RegExp.$1
  } else if (/Android ([\d.]+)/.test(u)) {
    os = 'Android'
    os_version = RegExp.$1
  } else if (/(iPhone|iPad|iPod).*OS ([\d_]+)/.test(u)) {
    os = 'iOS'
    os_version = RegExp.$2.replace(/_/g, '.')
  } else if (/Mac OS X ([\d_.]+)/.test(u)) {
    os = 'macOS'
    os_version = RegExp.$1.replace(/_/g, '.')
  } else if (/Linux/.test(u)) {
    os = 'Linux'
  }

  return { device_type, browser, browser_version, os, os_version }
}

/** 解析 referrer 来源分类 */
export function parseReferrerSource(referrer = document.referrer): string {
  if (!referrer) return 'direct'
  let host = ''
  try {
    host = new URL(referrer).hostname.toLowerCase()
  } catch {
    return 'direct'
  }
  if (host === location.hostname) return 'internal'
  const map: Array<[RegExp, string]> = [
    [/google\./, 'google'],
    [/bing\./, 'bing'],
    [/baidu\./, 'baidu'],
    [/sogou\./, 'sogou'],
    [/so\.com$/, '360'],
    [/yahoo\./, 'yahoo'],
    [/duckduckgo\./, 'duckduckgo'],
    [/(facebook|fb)\./, 'facebook'],
    [/twitter\.|x\.com$/, 'twitter'],
    [/linkedin\./, 'linkedin'],
    [/youtube\./, 'youtube'],
    [/(weibo|t\.cn)\./, 'weibo'],
    [/(zhihu)\./, 'zhihu'],
    [/(douban)\./, 'douban'],
    [/(douyin|tiktok)\./, 'douyin'],
    [/(xiaohongshu|xhslink)\./, 'xiaohongshu'],
    [/(bilibili|b23\.tv)/, 'bilibili'],
  ]
  for (const [re, label] of map) if (re.test(host)) return label
  return host.replace(/^www\./, '')
}

/** 简单访客 ID（localStorage） */
export function getVisitorId(): string {
  const KEY = '__vid'
  try {
    let v = localStorage.getItem(KEY)
    if (!v) {
      v = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
      localStorage.setItem(KEY, v)
    }
    return v
  } catch {
    return ''
  }
}

/** 简单会话 ID（sessionStorage） */
export function getSessionId(): string {
  const KEY = '__sid'
  try {
    let v = sessionStorage.getItem(KEY)
    if (!v) {
      v = `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
      sessionStorage.setItem(KEY, v)
    }
    return v
  } catch {
    return ''
  }
}
