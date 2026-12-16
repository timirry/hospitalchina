# hospitalchina.org 上线部署指南

## 重要前提：本站是 Node.js 动态服务，不是纯静态站

本站由 `server.js` 提供：多语言路由、各页面动态 SEO（title/description/hreflang/canonical）、
`/api/*` JSON 接口、AI 问答、管理后台。因此：

- **不能**直接把 `public/` 丢到 Cloudflare Pages 当作静态站发布——那样 API、动态 SEO、多语言子目录路由全部失效，Google 也拿不到正确页面。
- 可行方案（按推荐顺序）：
  1. **VPS / 云主机 + Cloudflare DNS（推荐，改动最小）**：在服务器跑 `node server.js`，Cloudflare 只做 DNS 解析 + CDN + SSL，域名指向该服务器。
  2. **Cloudflare Workers（需改造）**：把 `server.js` 改写为 Worker，数据从文件改为 KV/D1/R2，工作量大。
  3. **Cloudflare Container / 其他容器平台**：打包 Docker 跑同一个 Node 服务，Cloudflare 做 DNS。

## 已完成的上线准备（本地）

- `git init` 已初始化，首次提交已完成：`853351a`。
- `.gitignore` 已排除 `config.json`（内含真实 DeepSeek key）、`.env*`、密钥文件、`node_modules` 等，密钥不会被推到 GitHub。
- `config.example.json` 提供无密钥模板，新增可选 Google 上线字段：`gtmId`、`gaMeasurementId`、`gscVerification`、`orgBusinessRegistration`。
- SEO 已对齐 genericdrug.world：
  - `<meta name="robots" content="index, follow, max-image-preview:large">`
  - `theme-color`、完整 Open Graph / Twitter Card、`og:image` 绝对 URL
  - `Organization + WebSite` 的 `@graph` JSON-LD（保留 MedicalOrganization）
  - Google Search Console 验证 meta（配置 `GSC_VERIFICATION` 后自动注入）
  - GTM 容器（配置 `GTM_ID` 后自动注入）
  - sitemap 增加 `lastmod` / `changefreq` / `priority`
- 仓库约 279MB（主要是医生真实照片），GitHub 单文件均 < 100MB，可正常推送。

## 当前状态诊断（2026-12-16）

- GitHub 仓库 `https://github.com/timirry/hospitalchina` 已建好且为空；本地 `origin` 已指向它，`main` 分支有 2 个提交待推送。
- 系统中已有的 fine-grained PAT（`github_pat_11...`）**只对 `timirry/genericdrug` 有写权限**，对 `hospitalchina` 是 403（API 实测：genericdrug 建 blob 201，hospitalchina 403 "Resource not accessible by personal access token"）。所以无法用它推送 hospitalchina。
- 浏览器未登录 GitHub，也未登录 Cloudflare。
- `hospitalchina.org` 的 nameserver 已指向 Cloudflare（coby/veronica.ns.cloudflare.com），**但没有任何 A/CNAME/TXT 解析记录**，因此 `https://hospitalchina.org` 返回 502。
- 未提供 Cloudflare API Token（env / git / 配置文件 / wrangler 登录态均无）。
- GSC 验证值已收到：`google-site-verification=vUd4Kt4Hqbf208sri2E0eipXtUxLNRZ6KHVzaKTEm5o`。meta 标签已写入本地 `config.json` 并验证可渲染；**DNS TXT 记录仍需加到 Cloudflare 才能完成 GSC 验证**。

## 需要你提供 / 确认的信息

### A. GitHub（上传代码）—— 二选一
1. **方式一（推荐）**：编辑你现有的 fine-grained PAT，把 `hospitalchina` 仓库加入授权范围；或新建一个对 `hospitalchina` 有 Contents:write 的 PAT，把它发给我，我立即推送。
   - GitHub → 头像 → Settings → Developer settings → Personal access tokens → Fine-grained tokens → 选中 token → Repository access → Only select repositories → 勾选 `timirry/hospitalchina` → Save。
2. **方式二（你自己推）**：本地已准备好，直接执行：
   ```bash
   cd "d:/codebuddy 项目/chinahospital"
   git push -u origin main
   ```
   若弹登录，用有该仓库写权限的账号/PAT。

### B. Cloudflare + 域名（全球发布）—— 必须你登录或给 Token
3. Cloudflare API Token（权限：Zone:Edit + DNS:Edit，Zone Resources 选 `hospitalchina.org`），以及该站点 Zone ID。获取：Cloudflare Dashboard → My Profile → API Tokens → Create Token → Edit zone DNS 模板 → 选 `hospitalchina.org`。
   - 或者：在浏览器登录 Cloudflare，我可以继续用界面帮你配置。
4. **运行 Node 服务的主机**（关键，决定 API/SEO 能否工作）：
   - 一台 VPS/云主机（IP、SSH 登录方式），我在上面部署 `node server.js` 并用 Cloudflare 代理；或
   - 确认改成 Cloudflare Pages Functions / Workers / 容器方案（需额外改造，时间更长）。
5. DNS 目标 IP：A 记录 `@` 与 `www` 指向的服务器 IP。
6. SSL 模式：源站配好证书用 Full (strict)，否则先用 Full。

### C. Google 上线（SEO）
7. GSC 验证值已收到并写入 meta 标签；**同时需要在 Cloudflare 添加 DNS TXT 记录**：
   - 类型 `TXT`，名称 `hospitalchina.org`，值 `google-site-verification=vUd4Kt4Hqbf208sri2E0eipXtUxLNRZ6KHVzaKTEm5o`。
8. **GTM 容器 ID**（`GTM-XXXXXXX`）与 GA4 衡量 ID（`G-XXXXXXXXXX`）——可留空以后再填。
9. 联系邮箱与 WhatsApp 是否沿用 `timirry@foxmail.com` / `wa.me/timirry`（结构化数据里已使用）。

## 我拿到 A/B/C 后可以做的事

- 推送代码到 GitHub；
- 通过 Cloudflare API 配置 DNS 记录、代理、SSL 模式；
- 在主机上部署 Node 服务（systemd / PM2）、配置环境变量（密钥不入库）、配置 HTTPS 回源；
- 写入 GSC 验证、GTM/GA4、重新生成 sitemap 并提交给 Google；
- 验证 `https://hospitalchina.org` 全站与 14 语言路由、sitemap、robots 正常。

## 安全提醒

- 当前 `config.json` 内有真实 DeepSeek API key，已被 `.gitignore` 排除，**不要手动把它加入 git**。
- 生产环境建议改用环境变量 `DEEPSEEK_API_KEY`、`SITE_ORIGIN`、`GTM_ID`、`GSC_VERIFICATION` 注入。
