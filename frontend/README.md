# 多米AI营销助手

> AI驱动的智能营销数据分析工具，快速生成专业的营销活动分析报告

## 功能特性

- **多渠道数据输入**：支持搜索引擎、社交媒体、电商平台、线下活动等多种营销渠道
- **AI智能分析**：基于DeepSeek大模型，自动生成专业的营销分析报告
- **报告对比**：支持多份报告横向对比，直观展示效果差异
- **本地存储**：所有数据仅保存在本地浏览器，保护数据隐私
- **Markdown导出**：一键导出报告为Markdown格式，便于分享和存档

## 技术栈

- Vue 3 + Composition API
- Vite 5
- Pinia（状态管理）
- Vue Router 4
- 原生 CSS（与设计稿一致）
- DeepSeek API（浏览器直连）

## 本地开发

### 环境要求

- Node.js >= 18
- pnpm >= 8

### 安装依赖

```bash
cd frontend
pnpm install
```

### 启动开发服务器

```bash
pnpm run dev
```

访问 http://localhost:5173/domi-assistant/

### 运行测试

```bash
pnpm run test        # 监听模式
pnpm run test:unit   # 单次运行
```

### 代码检查

```bash
pnpm run lint        # ESLint 检查
```

## 构建部署

### 构建生产版本

```bash
pnpm run build
```

构建产物将输出到 `dist/` 目录。

### 部署到 GitHub Pages

1. 在 GitHub 上创建仓库（假设仓库名为 `domi-assistant`）

2. 修改 `vite.config.js` 中的 base 路径（已配置）:

   ```javascript
   base: '/domi-assistant/',
   ```

3. 推送到 GitHub:

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/your-username/domi-assistant.git
   git push -u origin main
   ```

4. 在仓库 Settings → Pages 中:
   - Source: Deploy from a branch
   - Branch: gh-pages
   - Folder: / (root)

5. 启用 GitHub Actions（自动部署）:

   创建 `.github/workflows/deploy.yml`:

   ```yaml
   name: Deploy to GitHub Pages

   on:
     push:
       branches: [main]

   jobs:
     build-and-deploy:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4

         - name: Setup Node
           uses: actions/setup-node@v4
           with:
             node-version: '18'
             cache: 'pnpm'

         - name: Install dependencies
           run: cd frontend && pnpm install

         - name: Build
           run: cd frontend && pnpm run build

         - name: Deploy
           uses: peaceiris/actions-gh-pages@v3
           with:
             github_token: ${{ secrets.GITHUB_TOKEN }}
             publish_dir: ./frontend/dist
   ```

6. 访问 `https://your-username.github.io/domi-assistant/`

### 其他静态部署

构建产物 `dist/` 为纯静态文件，可部署到任意静态托管服务：

- Vercel
- Netlify
- Cloudflare Pages
- 阿里云 OSS
- 腾讯云 COS

## 使用说明

### 首次使用

1. 进入应用后，点击「开始智能分析」按钮
2. 系统会弹出API Key配置窗口
3. 输入您的DeepSeek API Key（从 [DeepSeek平台](https://platform.deepseek.com) 获取）
4. 可选配置Base URL和模型（已有默认值）
5. 点击保存，开始使用

### 生成报告

1. 填写分析周期（开始/结束日期）
2. 添加营销渠道数据（花费、曝光、点击、转化、收入）
3. 选择分析维度和报告模板
4. 点击「开始智能分析」
5. 等待AI生成报告

### 管理历史报告

1. 点击顶部时钟图标进入历史报告页
2. 可查看、对比、删除历史报告
3. 选择2份报告，点击「开始对比」进行横向分析

### 导出报告

在报告查看页，点击导出按钮可下载Markdown格式的报告文件。

## 注意事项

- API Key仅存储在浏览器本地localStorage中，不会上传到任何服务器
- 清除浏览器数据会导致历史报告丢失，建议定期导出重要报告
- 浏览器需支持localStorage和fetch API
- 建议使用Chrome、Firefox、Safari、Edge等现代浏览器

## 目录结构

```
frontend/
├── index.html
├── package.json
├── vite.config.js
├── vitest.config.js
├── public/
│   └── vite.svg
└── src/
    ├── main.js
    ├── App.vue
    ├── api/
    │   ├── deepseek.js          # DeepSeek API 客户端
    │   └── deepseek.test.js     # API 测试
    ├── router/
    │   └── index.js             # Vue Router 配置
    ├── stores/
    │   └── index.js             # Pinia 状态管理
    ├── styles/
    │   └── global.css           # 全局样式
    ├── utils/
    │   ├── storage.js           # localStorage 封装
    │   └── storage.test.js     # 存储测试
    └── views/
        ├── PageInput.vue        # 数据输入页
        ├── PageReport.vue       # 报告展示页
        ├── PageHistory.vue      # 历史报告页
        └── PageCompare.vue      # 报告对比页
```

## License

MIT
