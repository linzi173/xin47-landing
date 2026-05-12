# 按钮点击追踪系统（Supabase）

第 1 步交付物：在 Supabase 中创建按钮点击追踪所需的表、索引、统计视图与 RLS 安全策略。

## 目录结构

```
supabase/
├── migrations/
│   └── 20260511_button_click_tracking.sql
└── README.md
```

## 一键部署

### 方式 A：Supabase Dashboard

1. 进入项目 → **SQL Editor** → **New query**
2. 复制 `migrations/20260511_button_click_tracking.sql` 全部内容并执行

### 方式 B：Supabase CLI

```bash
supabase db push
# 或单文件应用：
supabase db execute --file supabase/migrations/20260511_button_click_tracking.sql
```

## 数据模型

### 主表 `public.button_click_events`

| 分组 | 字段 | 类型 | 说明 |
|------|------|------|------|
| 主键 | `id` | uuid | 自动生成 |
| 按钮 | `button_name` *(必填)* | text | 按钮业务名，用于聚合 |
| 按钮 | `button_type` | text | `cta` / `nav` / `social` / `download` / `form` |
| 按钮 | `button_id` | text | DOM id |
| 按钮 | `button_text` | text | 按钮可见文案 |
| 目标 | `target_url` | text | 跳转目标 |
| 位置 | `page_url` *(必填)* | text | 触发点击的完整 URL |
| 位置 | `page_path` | text | 路径部分 |
| 位置 | `page_title` | text | `document.title` |
| 来源 | `referrer_url` | text | `document.referrer` 原始值 |
| 来源 | `referrer_source` | text | 解析后的来源分类 |
| UTM | `utm_source/medium/campaign/term/content` | text | 标准 UTM 参数 |
| 设备 | `device_type` | text | `desktop` / `mobile` / `tablet` |
| 设备 | `browser/browser_version/os/os_version` | text | UA 解析结果 |
| 设备 | `user_agent` | text | 原始 UA |
| 设备 | `screen_resolution` | text | 例 `1920x1080` |
| 设备 | `language` | text | `navigator.language` |
| 网络 | `ip_address` | inet | 由 Edge Function 补全 |
| 网络 | `country/region/city` | text | 由 Edge Function 补全 |
| 会话 | `session_id` | text | 客户端会话 ID |
| 会话 | `visitor_id` | text | 客户端访客 ID |
| 会话 | `user_id` | uuid | 关联 `auth.users` |
| 时间 | `clicked_at` | timestamptz | 点击时间（默认 `now()`） |
| 时间 | `created_at` | timestamptz | 入库时间 |

### 统计视图

| 视图 | 维度 | 用途 |
|------|------|------|
| `v_button_clicks_daily` | 天 × 按钮 | 每日点击趋势 |
| `v_button_clicks_ranking` | 按钮 | 全时段点击排行榜 |
| `v_button_clicks_by_source` | 来源 × UTM medium/campaign | 来源渠道分析 |

> 三个视图均启用 `security_invoker = on`，自动遵循调用者的 RLS 权限。

## 安全策略（RLS）

| 角色 | INSERT | SELECT | UPDATE | DELETE |
|------|:------:|:------:|:------:|:------:|
| `anon` | ✅ | ❌ | ❌ | ❌ |
| `authenticated` | ✅ | ✅ | ❌ | ❌ |
| `service_role` | ✅（绕过 RLS） | ✅ | ✅ | ✅ |

- **匿名上报**：前端使用 `anon key` 即可写入，无需登录
- **数据查看**：仅已登录用户可在前端/后台读取，避免数据泄露
- **后台运维**：使用 `service_role` key（绝不可暴露到前端）

## 前端上报示例

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

export async function trackButtonClick(payload: {
  button_name: string
  button_type?: string
  target_url?: string
}) {
  const url = new URL(window.location.href)
  const params = url.searchParams

  await supabase.from('button_click_events').insert({
    button_name:      payload.button_name,
    button_type:      payload.button_type,
    target_url:       payload.target_url,
    page_url:         window.location.href,
    page_path:        window.location.pathname,
    page_title:       document.title,
    referrer_url:     document.referrer || null,
    utm_source:       params.get('utm_source'),
    utm_medium:       params.get('utm_medium'),
    utm_campaign:     params.get('utm_campaign'),
    utm_term:         params.get('utm_term'),
    utm_content:      params.get('utm_content'),
    user_agent:       navigator.userAgent,
    language:         navigator.language,
    screen_resolution:`${screen.width}x${screen.height}`,
    session_id:       sessionStorage.getItem('sid'),
    visitor_id:       localStorage.getItem('vid'),
    clicked_at:       new Date().toISOString(),
  })
}
```

> 建议把 `device_type / browser / os / referrer_source` 等解析工作放在前端（如 `ua-parser-js`），或在 Supabase Edge Function 中根据 `user_agent` 与 `referrer_url` 统一解析后再入库。

## 常用查询

```sql
-- 最近 7 天每日总点击
select day, sum(click_count) as clicks
from public.v_button_clicks_daily
where day >= current_date - interval '7 days'
group by day order by day;

-- Top 10 按钮
select * from public.v_button_clicks_ranking limit 10;

-- 各来源贡献
select source, sum(click_count) as clicks
from public.v_button_clicks_by_source
group by source order by clicks desc;
```

## 后续步骤建议

- **第 2 步**：前端 SDK 封装 `trackButtonClick`，自动注入 UA / UTM / 会话 ID
- **第 3 步**：Edge Function 中间层，统一补全 `ip_address / country / region / city` 并做反作弊
- **第 4 步**：后台 Dashboard，基于三个视图做可视化
