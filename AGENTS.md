# AI Pet Name Generator

## 项目介绍

这是一个从 `temp/landing.html` 迁移而来的 Next.js 单页宠物命名工具。页面通过服务端输出 SEO 内容，并在客户端提供宠物类型、性别、命名风格、关键词、生成、重置和复制等交互。`temp/` 是视觉与内容基准，不是产品运行代码。

## 前端目录结构

- `app/`：App Router 路由、全局样式和元数据。
- `app/page.tsx`：产品首页组合入口。
- `app/design-system/page.tsx`：仅开发环境可访问的设计系统预览。
- `app/[slug]/page.tsx`：静态生成的 SEO 命名专题落地页路由。
- `components/ui/`：无业务语义的基础组件（Button、Chip、Card、Container、SectionHeading）。
- `components/landing/`：首页业务组件与生成器状态。
- `components/seo/NameLandingPage.tsx`：可复用的 SEO 专题页面模板。
- `lib/seo-pages.ts`：SEO 页面索引、分类、内链校验及已下线页面的 301 映射（`retiredSeoSlugs`）。
- `lib/seo-content/`：按 dogs / cats / styles 分文件手写的专题内容（分组名字、含义、建议、FAQ）。
- `public/`：从原型复用的静态品牌资源。
- `temp/`：原生 HTML、品牌规范和原始素材，仅作迁移参考。

## 设计系统架构

设计变量集中在 `app/globals.css` 的 `:root`：颜色、字体、字号、行高、间距、圆角、阴影、焦点和容器宽度均通过 token 使用。基础组件只依赖这些 token；页面组件通过组合基础组件完成布局。桌面、平板（≤920px）与手机（≤560px）响应规则也集中维护。

## 组件复用规范

开发页面时，必须优先复用已有组件。如果已有组件能通过 `props`、`variant` 或 `className` 扩展，应优先扩展，不得重新创建相似组件。只有现有组件在语义、交互或结构上确实无法满足需求时才能新增组件。新增通用组件放入 `components/ui/`；包含具体业务语义的组件放入对应业务目录。禁止在页面中重复堆叠可抽象的样式或复制 token 数值。

## 后续开发注意事项

- 保持按钮、输入和可点击控件的键盘焦点、禁用和按压状态完整。
- 新颜色、间距、圆角或阴影先添加为设计 token，再在组件中使用。
- 组件变体应保持 API 小而明确；业务数据与视觉组件分离。
- 修改响应布局时同时验证 1180px、920px 和 560px 三个边界。
- `/design-system` 仅用于本地开发验证，生产环境必须返回 404。
- `temp/landing.html` 是像素还原的参考基准；产品实现以 React/Next.js 组件为唯一运行来源。
- 新增 SEO 页面时在 `lib/seo-content/` 对应文件增加一条独立配置，所有页面只通过 `app/[slug]/page.tsx` 渲染；不得为单个专题新建路由目录或复制模板。
- 每个名字的含义必须针对该专题单独撰写并核实来源，禁止共享名字库或模板化含义（AdSense 曾因低价值内容拒审）。主题重叠的页面应合并，并在 `retiredSeoSlugs` 中加 301。
- 扩展到数百个 SEO 页面时，保持每个主题有真实且不同的内容价值，避免仅替换关键词的薄内容页面。
- 季节性内容（Festive 风格、首页节日入口、圣诞装饰）统一由 `lib/generator-options.ts` 的 `isFestiveSeason` 控制（12 月 1 日至 1 月 6 日，按访客本地时间），在客户端挂载后判断，不依赖重新部署；调整日期只改这一处。
- 收藏候选名只存在访客浏览器的 localStorage；分享链接把名字放在 URL 的 `#` 片段里，服务端不存储。

- 真实动物照片的透明 PNG 原图放在 `assets/pets/`（不部署）。新增或替换后运行 `npm run images:pets`，脚本会裁掉透明边并在 `public/images/pets/` 输出多尺寸 WebP。新图要先在 `scripts/build-pet-images.mjs` 加一条配方，再把脚本打印的宽高比填进 `lib/pet-images.ts`。页面统一用 `components/landing/PetPhoto.tsx` 渲染，不要直接引用原图。同一脚本还会从 `avatar-dog.png` 裁出小金毛的脸，生成网站图标（`favicon.ico`、`icon-192/512.png`、`apple-touch-icon.png`）和左上角品牌标识（`brand-dog-*.webp`）。

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
