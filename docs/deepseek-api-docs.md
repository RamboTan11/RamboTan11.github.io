# DeepSeek API 文档

> 来源：https://api-docs.deepseek.com/zh-cn/
> 保存时间：2026-06-25

---

## 基础信息

DeepSeek API 使用与 OpenAI/Anthropic 兼容的 API 格式，通过修改配置，可以使用 OpenAI/Anthropic SDK 来访问 DeepSeek 模型。

| 参数 | 值 |
|------|-----|
| base_url (OpenAI) | `https://api.deepseek.com` |
| base_url (Anthropic) | `https://api.deepseek.com/anthropic` |
| api_key | 用户提供的 API Key |
| model | `deepseek-v4-flash` / `deepseek-v4-pro` |

> ⚠️ 注意：`deepseek-chat` 与 `deepseek-reasoner` 将于 2026/07/24 弃用。

---

## 模型说明

| 模型 | 说明 | 特点 |
|------|------|------|
| deepseek-v4-flash | 轻量快速 | 支持思考模式，响应快，适合日常任务 |
| deepseek-v4-pro | 高性能 | 更强推理能力，适合复杂分析任务 |

### Thinking Mode（思考模式）

DeepSeek 支持思考模式：在输出最终答案前，先输出推理过程，提高准确性。

| 参数 | 说明 |
|------|------|
| `thinking.type` | `enabled` 开启思考模式，`disabled` 关闭 |
| `reasoning_effort` | 推理强度：`high` 或 `max` |

> 注意：思考模式下不支持 `temperature`、`top_p` 等参数。

---

## 调用示例

### curl

```bash
curl https://api.deepseek.com/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${DEEPSEEK_API_KEY}" \
  -d '{
    "model": "deepseek-v4-pro",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "Hello!"}
    ],
    "thinking": {"type": "enabled"},
    "reasoning_effort": "high",
    "stream": false
  }'
```

### Python (OpenAI SDK)

```python
from openai import OpenAI

client = OpenAI(
    api_key="your-api-key",
    base_url="https://api.deepseek.com"
)

response = client.chat.completions.create(
    model="deepseek-v4-pro",
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "Hello!"}
    ],
    extra_body={
        "thinking": {"type": "enabled"},
        "reasoning_effort": "high"
    },
    stream=False
)

print(response.choices[0].message.content)
```

### Node.js (OpenAI SDK)

```javascript
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: 'your-api-key',
  baseURL: 'https://api.deepseek.com'
});

const response = await client.chat.completions.create({
  model: 'deepseek-v4-pro',
  messages: [
    { role: 'system', content: 'You are a helpful assistant.' },
    { role: 'user', content: 'Hello!' }
  ],
  extra_body: {
    thinking: { type: 'enabled' },
    reasoning_effort: 'high'
  }
});

console.log(response.choices[0].message.content);
```

---

## 请求参数

### 必选参数

| 参数 | 类型 | 说明 |
|------|------|------|
| model | string | `deepseek-v4-flash` 或 `deepseek-v4-pro` |
| messages | array | 对话消息数组 |

### 可选参数

| 参数 | 类型 | 说明 |
|------|------|------|
| thinking | object | 思考模式配置 `{"type": "enabled"/"disabled"}` |
| reasoning_effort | string | 推理强度 `high` 或 `max` |
| max_tokens | integer | 最大输出 token 数 |
| temperature | number | 采样温度（思考模式下不生效） |
| top_p | number | 核采样（思考模式下不生效） |
| stream | boolean | 是否流式输出 |
| response_format | object | 指定输出格式 `{"type": "json_object"}` |
| tools | array | 工具调用列表 |
| user | string | 用户标识 |

---

## 响应格式

### 非思考模式响应

```json
{
  "id": "chatcmpl-xxx",
  "object": "chat.completion",
  "created": 1234567890,
  "model": "deepseek-v4-pro",
  "choices": [{
    "index": 0,
    "message": {
      "role": "assistant",
      "content": "这是AI的回答内容"
    },
    "finish_reason": "stop"
  }],
  "usage": {
    "prompt_tokens": 100,
    "completion_tokens": 50,
    "total_tokens": 150
  }
}
```

### 思考模式响应

思考模式下，推理过程通过 `reasoning_content` 返回：

```json
{
  "choices": [{
    "message": {
      "content": "最终答案",
      "reasoning_content": "推理过程..."
    }
  }]
}
```

---

## 价格信息

| 模型 | 输入（缓存命中）/ 1M tokens | 输入（缓存未命中）/ 1M tokens | 输出 / 1M tokens |
|------|---------------------------|------------------------------|------------------|
| deepseek-v4-flash | $0.0028 | $0.14 | $0.28 |
| deepseek-v4-pro | $0.003625 | $0.435 | $0.87 |

---

## 最佳实践

### 1. 选择合适的模型

- **日常任务、简单分析** → 使用 `deepseek-v4-flash`（更快更便宜）
- **复杂分析、需要强推理** → 使用 `deepseek-v4-pro`

### 2. 思考模式使用

- 复杂分析任务开启思考模式：`thinking: {"type": "enabled"}`
- 简单任务关闭思考模式以加快响应
- 推理强度根据任务复杂度选择 `high` 或 `max`

### 3. JSON 输出

如果需要结构化输出，使用 `response_format`:

```python
response = client.chat.completions.create(
    model="deepseek-v4-pro",
    messages=[
        {"role": "system", "content": "你是一个JSON输出助手"},
        {"role": "user", "content": "分析以下数据"}
    ],
    response_format={"type": "json_object"}
)
```

### 4. 错误处理

常见错误码：

| 错误码 | 说明 | 处理方式 |
|--------|------|----------|
| 401 | API Key 无效 | 检查 API Key |
| 429 | 请求频率超限 | 降低请求频率 |
| 500 | 服务器错误 | 重试 |

### 5. Tool Calls（工具调用）

DeepSeek 支持 Tool Calls，可以在思考过程中调用外部工具。

> 重要：使用工具调用时，必须将 `reasoning_content` 完全传递回 API，否则会返回 400 错误。

---

## 与本项目的结合

### 本项目使用方案

```python
# 配置
base_url = "https://api.deepseek.com"
model = "deepseek-v4-pro"  # 复杂分析任务使用高性能模型
api_key = "sk-1ab93f9a1211471287e666cc638cf77d"

# 请求配置
extra_body = {
    "thinking": {"type": "enabled"},  # 开启思考模式
    "reasoning_effort": "high"        # 高推理强度
}
```

### 提示词设计思路

```python
SYSTEM_PROMPT = """你是一位资深营销数据分析专家，擅长从多维度分析营销活动效果。

分析框架：
1. 漏斗分析：曝光→点击→转化→成交
2. 效率指标：CTR、CVR、CPM、CPA、ROI
3. 异常识别：识别数据中的异常值或低于行业均值的情况
4. 归因分析：各渠道/资源的贡献度
5. 优化建议：基于数据提出可执行的改进建议

输出要求：
- 语言简洁专业
- 数据结论有依据
- 建议具有可操作性"""

USER_PROMPT_TEMPLATE = """请分析以下营销活动数据：

活动名称：{activity_name}
行业：{industry}
目标人群：{target_audience}

核心指标：
- 曝光量：{impressions}
- 点击量：{clicks}
- 转化数：{conversions}
- 成交金额：{gmv}
- 投放费用：{cost}

请按分析框架输出：
1. 漏斗分析结论
2. 关键效率指标
3. 异常发现
4. 优化建议"""
```

---

## 参考资源

- 官方文档：https://api-docs.deepseek.com/zh-cn/
- 价格页面：https://api-docs.deepseek.com/quick_start/pricing
- 对话补全 API：https://api-docs.deepseek.com/zh-cn/api/create-chat-completion
- 思考模式指南：https://api-docs.deepseek.com/guides/thinking_mode
