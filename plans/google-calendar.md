# 连接 Google 日历（只读同步）

状态：草案，暂缓（2026-11-30）。开始实现前需要用户确认本计划，并把 `docs/project-review.md` 第 10 节「暂不包含」中的第三方日历同步移出。

用户授权后，把 Google 日历主日历中的行程只读同步到 mogumogu：显示在日历上，也作为饮食助手的行程上下文。mogumogu 不写回 Google。

## 待确认的决定（推荐值）

- **同步时机**：打开日历或饮食助手查询行程时，距上次同步超过 10 分钟就重新拉取所需日期范围。不做定时任务，不接 Google 推送通知（webhook）。
- **日历范围**：只同步主日历（primary）。
- **等级**：Normal 和 Pro 都能用。
- **演示账号**：不连接 Google 日历。
- **发布方式**：OAuth 同意屏幕保持测试模式（最多 100 个测试用户，授权时显示未验证警告），暂不提交 Google 审核。

## 要做的改动

1. **数据库**：新增 `google_connections`（每个用户一行，加密保存 refresh token、授权时间、上次同步时间）和 `google_events`（同步来的行程，只读，带 Google 事件 ID）。`schedule_events` 不变。
2. **Go 后端**
   - OAuth：开始授权、回调、断开连接三个接口。`state` 与会话绑定，防止 CSRF；断开时撤销 Google 授权并删除令牌和已同步的行程。
   - 令牌：AES-GCM 加密，密钥放在 SSM。令牌失效或被用户在 Google 侧撤销时标记为断开，日历照常可用。
   - 同步：调用 Calendar API v3，展开重复行程（`singleEvents=true`），处理全天行程、跨天和超过 24 小时的行程、过长标题。时区沿用 Asia/Tokyo 的实现。
   - 合并：`GET /api/schedule-events` 和 `/internal/agent/events` 返回谷歌行程，带 `source: "google"`；Google 不可用时只返回本地行程，不让整个请求失败。
3. **AI 服务**：行程由 Go 合并后交给它，基本不改；必要时在提示词中说明行程可能来自 Google 日历。
4. **前端**：Profile 页「连接 / 断开 Google 日历」；日历上以不同样式显示谷歌行程，不能编辑或删除；日英文案。
5. **部署与文档**：SSM 新增 OAuth client secret 和加密密钥；`docs/api.md`、`docs/operations.md`（Google Cloud 配置步骤）、`docs/project-review.md`；令牌存储方式写 ADR。

## 需要你手动做的

在 Google Cloud Console 新建项目，启用 Calendar API，配置 OAuth 同意屏幕（测试模式，添加测试用户），创建 Web 类型 OAuth 客户端，回调地址填本地和线上两个。

## 里程碑

1. **授权打通**：迁移、OAuth 流程、令牌加密、Profile 页连接按钮。本地用真实 Google 账号能连接和断开。
2. **同步与展示**：拉取行程、写入 `google_events`、日历显示。
3. **饮食助手与上线**：助手上下文合并、E2E、文档、部署（测试模式）。

粗估 1500–2500 行（含测试）。

## 验收

- 集成测试和 E2E 用假的 Google 服务器，覆盖授权、同步、断开、令牌失效、全天行程和重复行程，不连真实 Google。
- 本地用真实账号连接后，日历显示 Google 主日历行程，且不能编辑。
- 饮食助手回答时能看到 Google 行程。
- Google 不可用或令牌失效时，日历和饮食助手照常工作。

## 不做

- 写回 Google、双向同步、冲突处理。
- 主日历以外的日历、Google 推送通知。
- 提交 Google 审核、正式对外发布。
- 导入 .ics 文件。
