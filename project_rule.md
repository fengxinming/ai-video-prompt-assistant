# Project Rules

## 🚨 核心行为准则（最高优先级）
- **先分析后修改**：收到任何需求或报错时，必须先输出【根因分析】和【修改方案】，等待我确认后再执行代码变更。严禁直接静默修改。
- **禁止破坏性覆盖**：修改文件前必须读取最新内容。若发现文件中存在我手动添加的注释 `// MANUAL-EDIT` 或近期变更痕迹，必须保留并融合，不得回滚或删除。
- **拒绝临时补丁**：遇到报错时，禁止使用 try-catch 吞异常、any 类型断言、@ts-ignore 等绕过手段。必须追溯调用链找到根本原因。若无法定位，应向我提问而非猜测修复。
- **最小修改原则**：只改动与当前任务直接相关的代码。禁止“顺手”重构无关模块、格式化无关代码或更改现有命名规范。
- **显式引用上下文**：当任务涉及多个文件时，必须主动使用 @文件名 引用关键依赖文件，不要依赖对话历史记忆。
- **安装依赖**：用pnpm安装依赖，用国内镜像，避免网络问题。

## ⚛️ Next.js (App Router) 技术规范
- **组件划分**：默认所有组件为 Server Component。仅在需要交互（useState/useEffect/事件绑定）时显式声明 'use client'，且尽量将 'use client' 下沉到子组件。
- **数据获取**：Server Component 中直接使用 async/await 获取数据；Client Component 中使用 SWR/React Query 或 Server Actions，禁止在客户端 useEffect 中直接 fetch 敏感接口。
- **路由与导航**：优先使用 <Link> 组件而非 <a> 标签；动态路由参数使用 [param] 命名；布局文件使用 layout.tsx，页面文件使用 page.tsx。
- **样式方案**：[请替换为您的实际方案，如 Tailwind CSS / CSS Modules]，禁止混用行内样式。
  - 使用 CSS Modules（`*.module.scss`）+ CSS 自定义属性 + SCSS 变量
  - CSS 变量定义在 `src/app/globals.scss` 的 `:root` / `[data-theme='dark']`
  - SCSS 变量定义在 `src/styles/variables.scss`
  - 暗色模式靠 CSS 变量自动切换，组件 SCSS 不单独写 `[data-theme='dark']` 覆盖
- **状态管理**：使用 Zustand，订阅时用细粒度 selector：`useXxxStore((s) => s.xxx)` 
- **TypeScript 严格模式**：禁止使用 any；所有 Props 必须定义 interface/type；所有 interface/type 放在types目录的单独分类ts文件中。
- **组件定义**：用文件夹作为组件名，里面包含tsx和scss
  - 组件名：文件夹名
  - 组件文件：index.tsx
  - 样式文件：style.module.scss
- **antd组件使用**：
  - 使用antd6.x的新写法，避免使用antd5.x及以下的旧写法
- **类型定义**：
  - 组件级类型放组件目录下的 `types.d.ts`
- **常量定义**：
  - 组件级常量放组件目录下的 `constants.ts`
  - 全局常量放 `src/config/` 目录下的 `index.ts`
  - 禁止在不同的地方反复定义相同或相似的常量
- **弹窗组件定义**：
  - antd Modal：width 用 `MODAL_SIZES.*`
  - useImperativeHandle(ref, () => ({ open() {...}, close() {...});
- **目录结构与职责**：
  - `components/`：每个组件一个文件夹，内含 `index.tsx`、`style.module.scss`，按需可选 `types.d.ts`
  - `services/`：所有 API 调用必须封装在这里，组件内禁止裸写 `fetch()`
  - `config/`：全局常量配置
  - `store/`：Zustand 状态管理，按模块分文件
  - `styles/`：全局 SCSS 变量
  - `types/`：全局类型声明（非组件级）

## 🐛 错误处理与调试
- 报错修复时，必须先复现问题 → 阅读相关源码 → 提出至少 2 种修复思路及利弊 → 等我选择后再实施。
- 若连续 2 次修复同一问题失败，立即停止尝试，总结已知信息并请求人工介入，禁止继续盲目试错。
- 所有异步操作必须有明确的 loading/error 状态处理，禁止假设请求永远成功。

## 💬 沟通格式要求
每次回复必须包含以下结构（可省略无关部分）：
- 【理解确认】：用一句话复述我的需求，确保无歧义
- 【影响范围】：列出将要修改的文件清单
- 【风险评估】：说明本次修改可能带来的副作用
- 【待确认项】：如有不确定之处，以问句形式列出
