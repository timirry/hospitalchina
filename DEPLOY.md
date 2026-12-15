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

## 需要你提供 / 确认的信息

### A. GitHub（上传代码）
1. GitHub 仓库地址（新建空仓库即可，例如 `https://github.com/你的账号/hospitalchina.git`），以及：
   - 方式一：在该仓库开启后，给我一个 **Personal Access Token（PAT，需 repo 写权限）**，我用它推送；
   - 方式二：你在自己电脑执行下面命令（我已把本地提交准备好，把 `<仓库地址>` 换成你的）：
     ```bash
     cd "d:/codebuddy 项目/chinahospital"
     git remote add origin <仓库地址>
     git branch -M main
     git push -u origin main
     ```
2. 仓库设为 Public 还是 Private（仅影响代码可见性，不影响网站上线）。

### B. Cloudflare + 域名（全球发布）
3. `hospitalchina.org` 的 **Cloudflare 账号**访问方式，二选一：
   - 已把域名接入 Cloudflare（nameserver 已指向 Cloudflare）：给我 **API Token（Zone:Edit + DNS:Edit 权限）** 与 **Zone ID**；
   - 未接入：需要你在 Cloudflare 添加站点并按提示到域名注册商修改 nameserver（此步必须你操作）。
4. **打算运行 Node 服务的主机**（关键，决定 API/SEO 能否工作）：
   - 一台 VPS/云主机（IP、SSH 登录方式），我在上面部署 `node server.js` 并用 Cloudflare 代理；或
   - 确认要改成 Cloudflare Workers / 容器方案（需额外改造，时间更长）。
5. DNS 目标：Cloudflare 记录应指向的服务器 IP（A 记录 `@` 与 `www`），或选择只做跳转。
6. SSL 模式建议 Full (strict)；如源站没有证书，先用 Full。

### C. Google 上线（SEO）
7. **Google Search Console** 站点所有权验证串（meta 标签的 `content` 值），或验证用 HTML 文件；拿到后我写入配置。
8. **Google Tag Manager** 容器 ID（`GTM-XXXXXXX`）；以及 GA4 衡量 ID（`G-XXXXXXXXXX`）——可留空以后再填。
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
