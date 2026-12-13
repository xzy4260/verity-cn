# 公告内容目录

本目录存放 Verity-cn 的公告正文，**一条公告一个文件**。索引在仓库根 `public/announcements.json`（线上地址 `https://mod.veritycn.site/announcements.json`），索引只放元数据，正文一律放这里。

```
announcements.json          ← 索引（唯一入口，只放元数据）
announcements/              ← 正文（一条公告一个文件）
├─ 2026-12-13-announcement-system.md
├─ 2026-12-20-maintenance.md
└─ 2027-01-01-event.md
```

## 命名

`YYYY-MM-DD-短标识.md`。文件名与索引里的 `id` 保持一致，便于对照。

`id` 只允许 `[a-z0-9._-]`，且全站唯一 —— 客户端的已读状态按它记录，改动 `id` 等于让所有玩家重新读一遍。

## 正文格式

**一律 Markdown**。客户端不再区分格式字段，所有公告都按标准 Markdown 渲染，与模组现有界面的视觉风格保持一致。

支持：标题、加粗/斜体、列表、引用、表格、代码块、分隔线、链接与图片。

不支持（请不要写，会原样显示为文本）：内联 HTML 标签、自定义样式、脚本。

## 索引字段

```json
{
  "schema": 1,
  "announcements": [
    {
      "id": "2026-12-13-announcement-system",
      "level": "info",
      "title": "Verity-cn 模组公告系统正式上线",
      "date": "2026-12-13",
      "file": "announcements/2026-12-13-announcement-system.md",
      "expires": "",
      "minVersion": "",
      "maxVersion": "",
      "popup": false,
      "link": "https://mod.veritycn.site/changelog",
      "linkText": "查看更新日志"
    }
  ]
}
```

- `level` —— `info` 灰 / `warning` 黄 / `critical` 红
- `file` —— 相对路径或同域 `https`，域名只允许 `mod.veritycn.site`；后缀固定 `.md`
- `expires` —— 过期后客户端直接丢弃，可空
- `minVersion` / `maxVersion` —— 用现有 UpdateChecker 的数字段比较，空表示不限
- `popup` —— 预留字段，本期只记录不使用
- `link` / `linkText` —— 卡片底部的附加按钮，可空

## 发布流程

1. 在本目录新建 `.md` 正文文件；
2. 在 `public/announcements.json` 的 `announcements` 数组追加一项；
3. 提交并推送，Cloudflare Pages 自动构建，几分钟后生效。

## 模板

```markdown
# 公告标题

**发布时间**：2026-12-20  
**类型**：系统公告

一句话摘要，说明这条公告为什么值得现在读。

### 小节标题

- 要点一
- 要点二

> **提示**：需要玩家留意的一句话。

---

Verity-cn 开发组
```

> 行尾两个空格是 Markdown 的硬换行，用来让「发布时间 / 类型」分行显示。

## 撰写建议

- 标题控制在一行内，摘要不超过两句。
- 时间写具体（`2026-12-20 22:00`），不要用「下周」「近期」。
- 有服务窗口、截止时间的，把时区写清楚（默认 `UTC+8`）。
- 只发与模组本身有关的事：版本、服务、活动与必要提醒。
