# 多米AI营销助手 (domi-assistant)

AI 驱动的营销数据分析工具。用户输入营销数据（手动或上传 CSV），AI 自动生成专业的分析报告。

## 功能

- 多渠道数据输入（搜索引擎 / 社交媒体 / 电商平台 / 线下活动）
- CSV 文件导入（支持中英文表头）
- AI 驱动的营销分析报告生成（DeepSeek API）
- 自定义报告维度（摘要 / 渠道表现 / 关键洞察 / 优化建议 / 核心指标 / 漏斗分析 / ROI 分析）
- 报告历史管理与对比

## 技术栈

- **前端**: Vue 3 + Vite + Pinia
- **AI**: DeepSeek API (deepseek-chat)
- **测试**: Vitest

## 快速开始

```bash
cd frontend
npm install
npm run dev
```

访问 http://localhost:5173/domi-assistant/

## 项目结构

```
domi-assistant/
├── frontend/          # Vue 3 前端应用
│   ├── src/
│   │   ├── views/     # 页面组件
│   │   ├── stores/    # Pinia 状态管理
│   │   ├── api/       # DeepSeek API 调用
│   │   └── services/  # 工具函数（CSV 解析等）
│   └── package.json
├── docs/              # 产品文档（PRD、API 契约、开发计划）
├── .sdd/              # SDD 项目管理文件
└── prototypes/        # 原型设计文件
```

## 配置文件

首次使用时需在页面弹窗中配置 DeepSeek API Key（存于浏览器 localStorage）。
