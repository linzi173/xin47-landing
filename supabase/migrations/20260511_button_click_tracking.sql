-- =====================================================================
-- 按钮点击追踪系统 (Button Click Tracking)
-- File: 20260511_button_click_tracking.sql
-- Target: Supabase / PostgreSQL
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. Extensions
-- ---------------------------------------------------------------------
create extension if not exists "uuid-ossp";


-- ---------------------------------------------------------------------
-- 1. Main table: button_click_events
-- ---------------------------------------------------------------------
create table if not exists public.button_click_events (
  id                uuid        primary key default uuid_generate_v4(),

  -- 按钮信息 -----------------------------------------------------------
  button_name       text        not null,                 -- 按钮业务名（必填）
  button_type       text,                                 -- cta / nav / social / download / form ...
  button_id         text,                                 -- DOM id（可选）
  button_text       text,                                 -- 按钮可见文案（可选）

  -- 目标 / 位置 --------------------------------------------------------
  target_url        text,                                 -- 按钮跳转目标
  page_url          text        not null,                 -- 触发点击时所在的完整 URL
  page_path         text,                                 -- 路径部分（便于聚合）
  page_title        text,                                 -- document.title

  -- 来源分析 -----------------------------------------------------------
  referrer_url      text,                                 -- document.referrer 原始值
  referrer_source   text,                                 -- 解析后的来源：google / bing / direct / social / ...

  -- UTM 参数 -----------------------------------------------------------
  utm_source        text,
  utm_medium        text,
  utm_campaign      text,
  utm_term          text,
  utm_content       text,

  -- 设备信息 -----------------------------------------------------------
  device_type       text,                                 -- desktop / mobile / tablet
  browser           text,
  browser_version   text,
  os                text,
  os_version        text,
  user_agent        text,
  screen_resolution text,                                 -- 例如 "1920x1080"
  language          text,                                 -- navigator.language

  -- 网络 / 地理（可选，通常由 Edge Function 补全） -----------------------
  ip_address        inet,
  country           text,
  region            text,
  city              text,

  -- 会话标识 -----------------------------------------------------------
  session_id        text,                                 -- 客户端生成的会话 id
  visitor_id        text,                                 -- 客户端匿名访客 id（localStorage）
  user_id           uuid        references auth.users(id) on delete set null,

  -- 时间戳 -------------------------------------------------------------
  clicked_at        timestamptz not null default now(),   -- 点击发生时间
  created_at        timestamptz not null default now()    -- 写入数据库时间
);

comment on table  public.button_click_events                   is '按钮点击事件追踪表';
comment on column public.button_click_events.button_name       is '按钮业务名称（必填，用于聚合统计）';
comment on column public.button_click_events.button_type       is '按钮类型：cta / nav / social / download / form ...';
comment on column public.button_click_events.target_url        is '按钮跳转的目标链接';
comment on column public.button_click_events.page_url          is '点击发生的完整页面 URL';
comment on column public.button_click_events.referrer_source   is '解析后的来源分类（google/bing/direct/social/...）';
comment on column public.button_click_events.utm_source        is 'UTM 来源参数';
comment on column public.button_click_events.device_type       is '设备类型：desktop / mobile / tablet';
comment on column public.button_click_events.visitor_id        is '客户端匿名访客 ID（localStorage 持久化）';
comment on column public.button_click_events.session_id        is '客户端会话 ID（sessionStorage）';
comment on column public.button_click_events.clicked_at        is '点击发生时间（客户端时间）';


-- ---------------------------------------------------------------------
-- 2. Indexes
-- ---------------------------------------------------------------------
create index if not exists idx_bce_clicked_at      on public.button_click_events (clicked_at desc);
create index if not exists idx_bce_button_name     on public.button_click_events (button_name);
create index if not exists idx_bce_button_type     on public.button_click_events (button_type);
create index if not exists idx_bce_page_url        on public.button_click_events (page_url);
create index if not exists idx_bce_page_path       on public.button_click_events (page_path);
create index if not exists idx_bce_referrer_source on public.button_click_events (referrer_source);
create index if not exists idx_bce_utm_source      on public.button_click_events (utm_source);
create index if not exists idx_bce_utm_campaign    on public.button_click_events (utm_campaign);
create index if not exists idx_bce_session_id      on public.button_click_events (session_id);
create index if not exists idx_bce_visitor_id      on public.button_click_events (visitor_id);
create index if not exists idx_bce_user_id         on public.button_click_events (user_id);

-- 组合索引：按钮 + 时间，加速“某按钮某段时间的点击”查询
create index if not exists idx_bce_button_name_clicked_at
  on public.button_click_events (button_name, clicked_at desc);


-- ---------------------------------------------------------------------
-- 3. Views（security_invoker = on，视图遵循调用者 RLS）
-- ---------------------------------------------------------------------

-- 3.1 每日统计：按天 × 按钮聚合
create or replace view public.v_button_clicks_daily
with (security_invoker = on) as
select
  (clicked_at at time zone 'UTC')::date as day,
  button_name,
  button_type,
  count(*)                              as click_count,
  count(distinct session_id)            as session_count,
  count(distinct visitor_id)            as unique_visitor_count
from public.button_click_events
group by 1, 2, 3
order by 1 desc, 4 desc;

comment on view public.v_button_clicks_daily is '按天 × 按钮聚合的点击统计';


-- 3.2 排行榜：全时段按钮点击排名
create or replace view public.v_button_clicks_ranking
with (security_invoker = on) as
select
  button_name,
  button_type,
  count(*)                              as total_clicks,
  count(distinct session_id)            as total_sessions,
  count(distinct visitor_id)            as total_visitors,
  min(clicked_at)                       as first_click_at,
  max(clicked_at)                       as last_click_at
from public.button_click_events
group by 1, 2
order by total_clicks desc;

comment on view public.v_button_clicks_ranking is '按钮点击排行榜（全时段）';


-- 3.3 来源统计：按 UTM / referrer_source 聚合
create or replace view public.v_button_clicks_by_source
with (security_invoker = on) as
select
  coalesce(nullif(utm_source, ''), nullif(referrer_source, ''), 'direct') as source,
  utm_medium,
  utm_campaign,
  count(*)                              as click_count,
  count(distinct session_id)            as session_count,
  count(distinct visitor_id)            as unique_visitor_count
from public.button_click_events
group by 1, 2, 3
order by click_count desc;

comment on view public.v_button_clicks_by_source is '按来源 / UTM 聚合的点击统计';


-- ---------------------------------------------------------------------
-- 4. Row Level Security
-- ---------------------------------------------------------------------
alter table public.button_click_events enable row level security;

-- 4.1 允许匿名 + 已认证用户 INSERT（上报点击数据）
drop policy if exists "bce_insert_anyone" on public.button_click_events;
create policy "bce_insert_anyone"
  on public.button_click_events
  for insert
  to anon, authenticated
  with check (true);

-- 4.2 只允许已认证用户 SELECT
drop policy if exists "bce_select_authenticated" on public.button_click_events;
create policy "bce_select_authenticated"
  on public.button_click_events
  for select
  to authenticated
  using (true);

-- 默认 UPDATE / DELETE 不开放给 anon / authenticated
-- 后台维护请使用 service_role（自动绕过 RLS）


-- ---------------------------------------------------------------------
-- 5. Grants
-- ---------------------------------------------------------------------
grant insert on public.button_click_events to anon, authenticated;
grant select on public.button_click_events to authenticated;

grant select on public.v_button_clicks_daily     to authenticated;
grant select on public.v_button_clicks_ranking   to authenticated;
grant select on public.v_button_clicks_by_source to authenticated;
