# APPP Website

Australia Premium Products Platform Pty Ltd — 官网（Next.js 静态站点）。

B2B 澳洲产品采购与出口公司官网。站点由 Next.js 生成、**静态导出**后交给 GitHub Pages 托管，
中英文两个版本。

---

## 一、分支关系

| 分支 | 内容 | 说明 |
| --- | --- | --- |
| `main` | **源码**（就是现在这个 Next.js 应用） | 默认分支，日常开发在这里进行 |
| `gh-pages` | **构建产物**（纯静态文件） | GitHub Pages 的托管分支，根目录就是站点 |
| `feature/nextjs-redesign` | 官网改版的历史开发分支 | 已合并进 `main`，保留作存档，后续可删 |

```text
main（源码）─── npm run build ───▶ dist/ ─── npm run publish ───▶ gh-pages（产物）───▶ GitHub Pages
```

要点：

- **GitHub Pages 只读 `gh-pages`**。仓库设置：Settings → Pages → Source → *Deploy from a branch* →
  `gh-pages` / *(root)*。这个设置不需要改，把新产物推上去站点就自动更新。
- `main` 里放什么，对 Pages 没有影响；它只是源码和发布流水线。
- `main` 推送后，GitHub Actions 会自动构建并发布到 `gh-pages`（见 `.github/workflows/deploy-pages.yml`）。
- `gh-pages` 早先是旧版单页站点（`index.html` + `img/`），已被本版本整体替换。

## 二、线上地址

| 语言 | 地址 |
| --- | --- |
| 入口（自动跳中文） | <https://apppcorp.github.io/appp/> |
| 中文版 | <https://apppcorp.github.io/appp/zh/> |
| 英文版 | <https://apppcorp.github.io/appp/en/> |

站点挂在仓库子路径 `/appp` 下，所以：

- `next.config.ts` 里的 `basePath: "/appp"` 必须和 Pages 的实际挂载路径一致；
- 页面里手写的静态资源路径要经过 `src/utils/base-path.ts` 补前缀，否则图片会 404；
- `trailingSlash: true` 不能关 —— GitHub Pages 不做 URL 重写，没有尾斜杠 `/zh` 会 404；
- 发布产物根目录必须有 `.nojekyll`，否则 Jekyll 会把 `_next/` 目录整个忽略掉。

## 三、技术栈

| 依赖 | 版本 | 说明 |
| --- | --- | --- |
| next | 16.4.6 | App Router + Turbopack，`output: "export"` 静态导出 |
| react / react-dom | 19.3.1 | |
| typescript | 6.0.3 | |
| tailwindcss / @tailwindcss/postcss | 4.3.5 | Tailwind v4，CSS-first 配置 |
| daisyui | 5.8.1 | 自定义品牌主题 appp |
| next-intl | 4.15.1 | 多语言：中文（默认）/ 英文 |
| lucide-react | 1.75.0 | 图标 |
| motion | 14.14.0 | 滚动入场动画 |
| sharp | 0.35.5 | 图片处理管线 |

## 四、本地开发

```bash
npm install
npm run dev          # http://localhost:3000/zh （本地不带前缀）
npm run dev:base     # http://localhost:3000/appp/zh （与线上一致，带 /appp 前缀）
npm run check        # tsc 类型检查
npm run images       # 重新生成 public/img 下的 WebP 与 src/utils/images.ts
npm run build        # 静态导出到 dist/
npm run preview      # 本地预览导出的静态站点
```

### 两种开发模式

| 命令 | 地址 | 说明 |
| --- | --- | --- |
| `npm run dev` | http://localhost:3000/ | 本地默认不带前缀，等于 `BASE_PATH= next dev` |
| `npm run dev:base` | http://localhost:3000/appp/ | 和线上形态完全一致：站点挂在 `/appp` 子路径下 |

线上固定带 `/appp` 前缀，本地默认不带（`npm run dev` 直接访问 `http://localhost:3000/`）。
如果想在本地验证带前缀的形态，用 `npm run dev:base`，此时无前缀地址会 404。

发布到线上必须用默认的 `/appp`（GitHub Pages 项目站点固定在这个路径下），
构建时不要覆盖 `BASE_PATH`。

### 预览导出的静态站点

`npm run preview` 把 `dist/` 当普通目录摊开，不认识 `/appp` 前缀，所以访问 `/zh/` 即可；
但产物里的资源路径是按 `/appp` 生成的，预览时图片会 404。要完整预览线上形态，
用本地静态服务器把 `dist/` 挂到 `/appp` 下再访问。

## 五、发布到 GitHub Pages

两条路，任选其一：

**A. GitHub Actions（推荐，push 即发布）**

`main` 一推送，`.github/workflows/deploy-pages.yml` 自动跑：装依赖 → 类型检查 → 静态导出 →
发布到 `gh-pages`。不用本地操作，站点跟着 `main` 走，大约 1~2 分钟生效。

工作流会分两次 checkout：`main` 用来构建，`gh-pages` 检出到 `.publish/` 用来发布。
动作自带的凭据写在 `.publish/.git/config` 里，发布脚本直接用它推送，
所以仓库和工作流里都不需要出现任何 token。

**B. 本地手动发布**

```bash
npm run build
npm run publish      # 把 dist/ 连同 readme.md、.nojekyll 提交并推到 gh-pages
```

`scripts/publish-gh-pages.ts` 会沿用 `gh-pages` 现有历史追加一次提交（不是强推覆盖），
发布内容 = `dist/` 全部文件 + `readme.md` + `.nojekyll`。内容没变时会跳过提交。

CI 与本地共用同一个脚本，区别只在 `PUBLISH_DIR`：
CI 指向已检出的 `.publish/`，本地不设这个变量，脚本自己在临时目录里拉取 `origin/gh-pages` 的历史。

## 六、目录结构

```tree
├── assets/img/                    原始照片（warehouse / oem-service）
├── docs/
│   ├── COPYWRITING_EN.md          英文文案底稿（客户原文提取）
│   └── COPYWRITING_ZH.md          中文文案底稿
├── scripts/
│   ├── build-images.ts            图片调色 + 压缩管线
│   └── publish-gh-pages.ts        把 dist/ 发布到 gh-pages
├── src
│   ├── app
│   │   ├── (root)
│   │   │   ├── layout.tsx         根路径的根布局（自带 html/body）
│   │   │   ├── page.tsx           / → /zh 的静态跳转页
│   │   │   └── root-redirect.tsx  跳转页实现（meta refresh + 脚本）
│   │   ├── [locale]
│   │   │   ├── home/              各版块组件，一个文件一个版块
│   │   │   │   ├── hero.tsx
│   │   │   │   ├── about.tsx
│   │   │   │   ├── services.tsx
│   │   │   │   ├── products.tsx
│   │   │   │   ├── china-market.tsx
│   │   │   │   ├── private-label.tsx
│   │   │   │   ├── why-us.tsx
│   │   │   │   └── contact.tsx
│   │   │   ├── layout.tsx         语言版本布局（根布局之二：generateStaticParams + setRequestLocale）
│   │   │   └── page.tsx
│   │   ├── globals.css            品牌主题（深海军蓝 / 香槟金 / 暖米灰）
│   │   └── reset.css
│   ├── components/                Logo、Figure、Reveal、Button、表单等
│   ├── hooks/use-active-section.ts 导航高亮
│   ├── i18n/                      next-intl 配置（routing / request / navigation）
│   ├── layouts/                   Navbar、Footer
│   ├── messages/
│   │   ├── en/                  英文文案（component / home / meta）
│   │   └── zh/                  中文文案（component / home / meta）
│   ├── types/
│   ├── utils/base-path.ts         子路径前缀处理（/appp）
│   ├── utils/cn.ts                className 拼接（条件类名统一走这里）
│   └── utils/images.ts            图片清单（由 script 自动生成）
├── next.config.ts                 静态导出配置（output / basePath / trailingSlash）
└── .github/workflows/deploy-pages.yml
```

## 七、静态导出的几个约束

Next.js 的 `output: "export"` 不支持服务端能力，这个项目因此做了这些调整：

| 不支持的 | 这个项目怎么绕开 |
| --- | --- |
| Route Handler（`/api/enquiry`） | 已删除，询价表单改为打开访客的邮件客户端 |
| Proxy / Middleware（`src/proxy.ts`） | 已删除，`/` 的跳转改成静态跳转页（`src/app/(root)/root-redirect.tsx`） |
| `headers()` / `redirects()` 配置 | 已从 `next.config.ts` 移除 |
| `redirect()` | `/` 用静态跳转页代替 |
| 动态路由 | `[locale]` 补了 `generateStaticParams()` |
| 服务端组件里读请求 | 布局和页面都调用 `setRequestLocale(locale)`，否则构建报 "used headers()" |
| 图片优化 | `images.unoptimized: true`，直接输出原图，页面用 `<Figure>` 给 srcset |

### 两个根布局

Next 16 要求**每个根布局都自带 `<html>` 和 `<body>`**。这个站点有两条路由分支，所以有两个根布局，
并且**没有** `src/app/layout.tsx`（有了它就会变成所有路由的根布局，`[locale]` 那边就没法再输出 `<html>`）：

| 根布局 | 服务的路由 | 语言 |
| --- | --- | --- |
| `src/app/(root)/layout.tsx` | `/`（跳转页） | 固定 `zh-Hans` |
| `src/app/[locale]/layout.tsx` | `/zh`、`/en` | 按路由参数 |

改这两个文件时注意：`<html>` 的 `lang` 属性决定了 `:lang(zh)` 那套中西文排版规则是否生效。

### dist/ 里为什么会有 dev/

`distDir` 设成 `dist` 之后，**`next dev` 的类型、缓存和 trace 文件也会写进 `dist/dev/`**，
和导出的站点文件混在同一个目录。发布脚本已经把它们排除掉（连同 `.DS_Store`），
所以 `npm run publish` 只会把真正的站点内容推到 `gh-pages`。

## 八、图片管线

原始照片放在 `assets/img/`（约 78MB 手机原片）。`scripts/build-images.ts` 会对入选的 13 张图做统一调色
（降饱和 + 暖色偏移 + 阴影向品牌海军蓝靠拢），导出三档 WebP 到 `public/img/`，并重写
`src/utils/images.ts`。页面通过 `<Figure>` 组件直接输出 `srcset`，不经过运行时图片优化。

改完照片后跑一次 `npm run images` 即可。图片清单里的路径是 `/img/...`，
由 `<Figure>` 在渲染时补上 `/appp` 前缀。

### 图片取舍说明

- 已排除：`assets/img/warehouse/09-11`（肉类）、`warehouse/17`（羊）、`warehouse/24`（控制面板）、
  `assets/img/oem-service/19-23`（Mica 自有品牌儿童补剂）、`oem-service/25`（编织篮纹理）
  —— 对应客户要求删除的品类与旧产品线。
- 保健品品类没有配图：客户明确要求品牌名只能以文字展示、不得使用品牌 Logo，
  所以 `products.tsx` 中该卡片用深色排版卡片代替照片。
- 待客户补充：现有素材全部是仓库、产线、装车现场；**奶粉成品图、保健品成品图缺失**，
  建议客户补拍。

## 九、询价表单

站点是纯静态导出，没有后端可以接收表单，所以提交时用 `mailto:` 打开访客的邮件客户端，
收件人 `sales_appp@outlook.com`，主题和正文已经拼好，访客确认后直接发送。

如果以后要换成自建接口或第三方表单服务（Formspree / Web3Forms 等），改
`src/components/enquiry-form.tsx` 的 `handleSubmit` 即可。

## 十、双语与语言切换

- 路由：`src/i18n/routing.ts` 里 `locales: ["zh", "en"]`、`defaultLocale: "zh"`。
  `/` 固定跳 `/zh`；想按访客语言分流，把 localeDetection 打开并恢复 proxy 即可。
- 默认语言只有这一处定义：改 `defaultLocale`，根路径跳转（`(root)/root-redirect.tsx`）
  和根布局的 `<html lang>` 会一起跟着变。
- 只生成 `zh` / `en` 两个版本，`/fr` 这类不存在的语言一律 404。
- 文案：全部文案在 `src/messages/{zh,en}/` 下，按 `component.json`（导航／页脚／
  语言切换／返回顶部）、`home.json`（首页各版块）、`meta.json`（title／description／
  keywords）三份拆分。底稿见 `docs/COPYWRITING_ZH.md` 与 `docs/COPYWRITING_EN.md`。
- 切换器：`src/components/locale-switcher.tsx`，导航栏、页脚、移动端菜单各一处。
  站内导航全是 `#section` 锚点，所以切换语言时会带上当前锚点，读者不会被甩回页面顶部。
- 中文排版：品牌字体只含拉丁字形，中文按字回退到系统中文字体（苹方／雅黑／思源宋体），
  不额外下载 5MB 的 CJK 网络字体。字号、字距、斜体等中西文差异在
  `src/app/globals.css` 里用 CSS 变量集中控制，`:lang(zh)` 覆盖西文默认值。
- SEO：每个语言版本有独立的 `<title>`／description／OG 与 `hreflang` 互指。

## 十一、本次改版删除的内容

已从全站彻底移除（构建产物中检索均为 0 命中）：

- Migration Services / Visa Application Services / Overseas Student Visa Applications
- Public / Private School Applications / Finance Support and IPO Portfolio / Construction Services
- 全部 Immigration、Visa、Finance、Investment、Construction 相关表述
- 旧的长保健品清单与 Kids Supplement (Own Brand) 清单
- Mission Statement / Company Profile / Our Goals
- "leading distributor"、"Australian government / Parliament support" 等无法证明的宣传
- "our factory" / "our manufacturing facilities" / "our state-of-the-art facilities" 等自有工厂表述
- 传真号码

## 十二、发布前需客户确认

按客户《更改网站内容》文档要求，以下内容需客户确认后才能正式发布：

1. 公司当前地址（现用：PO Box 21471, Sydney, NSW 2002）
2. 公司当前邮箱（现用：<sales_appp@outlook.com>）
3. 传真号码是否仍使用（当前已移除）
4. 询价表单接收邮箱（当前走访客邮件客户端，收到的是访客自己发的邮件）
5. 公司法定英文名称（现用：Australia Premium Products Platform Pty Ltd）
6. 品牌名称拼写（BioCeuticals / Herbs of Gold / Bioglan Medlab）
7. 全部产品照片 —— **目前缺奶粉与保健品成品图**
8. 电脑版 / 平板 / 手机版页面效果
9. 确认 Migration、Visa、Finance、Construction 内容已全部删除

---

## English summary

The site is a **statically exported** Next.js app (no server, no database) published to GitHub Pages.

- **Branches** — `main` holds the source code, `gh-pages` holds the built static files that
  GitHub Pages serves. `feature/nextjs-redesign` is the archived development branch of the
  redesign, already merged into `main`.
- **Live URLs** — <https://apppcorp.github.io/appp/> (entry, redirects to Chinese),
  <https://apppcorp.github.io/appp/zh/> (Chinese), <https://apppcorp.github.io/appp/en/> (English).
- **Publishing** — push to `main` and the GitHub Actions workflow builds and publishes to
  `gh-pages` automatically; `npm run build && npm run publish` does the same thing locally.
- **Enquiry form** — the site is static, so the form opens the visitor's mail client with the
  enquiry pre-filled and addressed to `sales_appp@outlook.com`.