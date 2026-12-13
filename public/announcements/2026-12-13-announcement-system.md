# Verity-cn 官方公告：公告系统已正式启用

> 从 2026-12-13 起，Verity-cn 的所有官方消息统一走 `announcements.json` 这一份索引。索引只放元数据，正文一条公告一个文件，支持 Markdown 与 HTML 两种格式。

## 一句话说明

以前模组的消息散落在更新日志、关于页和玩家群里，想知道「新版本发没发、服务什么时候维护、活动什么时候开始」，常常要翻聊天记录。现在它们都收进同一个入口：

**`https://mod.veritycn.site/announcements.json`**

客户端读到这份索引，就知道有哪些公告、每条的等级、什么时候过期、适配哪个版本区间。正文按需加载，索引始终很小、很快。

## 三条等级

| 等级 | 颜色 | 用在什么时候 |
| --- | --- | --- |
| `info` | 灰 | 版本发布、功能上线、文档更新等日常消息 |
| `warning` | 黄 | 需要留意的服务调整、接口变更、限时提醒 |
| `critical` | 红 | 影响正常使用的故障、安全相关事项 |

## 两种正文格式

- **Markdown（`md`）** —— 写得快，适合绝大多数通知。标题、加粗、列表、表格、引用、代码块、图片都能用。
- **HTML（`html`）** —— 排得细，需要精致版式、分栏、强调块时用它。

两种格式共用同一套索引与同一套字段，换格式只改两个值：`format` 与 `file` 的后缀。

## 客户端会替你处理这些细节

- **已读状态按 `id` 记录** —— 同一条公告不会反复打扰你。
- **过期自动丢弃** —— `expires` 之后不再展示，避免旧消息误导。
- **按版本过滤** —— `minVersion` / `maxVersion` 用现有 UpdateChecker 的数字段比较，只推适合你当前版本的公告。
- **`popup` 为预留字段** —— 本期只记录、不弹窗，未来需要强提醒时再启用。

## 字段一览

| 字段 | 说明 |
| --- | --- |
| `id` | 唯一标识，已读状态按它记录；只用 `[a-z0-9._-]` |
| `level` | `info` 灰 / `warning` 黄 / `critical` 红 |
| `format` | `md` 或 `html`，决定用哪个解析器 |
| `file` | 相对路径或同域 https；只允许 `mod.veritycn.site` |
| `expires` | 过期后客户端直接丢弃，可空 |
| `minVersion` / `maxVersion` | 用现有 UpdateChecker 的数字段比较；空表示不限 |
| `popup` | 预留字段，本期只记录不使用 |
| `link` / `linkText` | 卡片底部的附加按钮，可空 |

## 新增一篇公告

1. 在 `announcements/` 下按 `YYYY-MM-DD-短标识.md`（或 `.html`）新建正文文件，一条公告一个文件。
2. 在 `announcements.json` 的 `announcements` 数组追加一项，字段含义见上表。
3. 提交仓库，Cloudflare Pages 自动构建，几分钟后生效。

```json
{
  "id": "2026-12-20-maintenance",
  "level": "warning",
  "title": "12 月 20 日服务维护通知",
  "date": "2026-12-20",
  "format": "md",
  "file": "announcements/2026-12-20-maintenance.md",
  "expires": "2026-12-21",
  "minVersion": "",
  "maxVersion": "",
  "popup": false,
  "link": "",
  "linkText": ""
}
```

## 最后

公告系统会保持克制 —— 这里只发与模组本身有关的事：版本、服务、活动与必要的提醒。不刷屏，是这套系统存在的意义。

如果发现某条公告有误、过期未撤或格式错乱，欢迎在 [GitHub 仓库](https://github.com/xzy4260/verity-cn/issues) 提 Issue。公告是官方承诺的一部分，我们会认真对待每一条反馈。

---

*Verity-cn · Minecraft AI 伴侣模组中文本地化版* · [官方网站](https://mod.veritycn.site/) · [下载](https://mod.veritycn.site/download) · [更新日志](https://mod.veritycn.site/changelog)
