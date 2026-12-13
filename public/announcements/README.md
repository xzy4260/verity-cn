# 公告内容目录

本目录存放 Verity-cn 的公告正文，**一条公告一个文件**。索引在仓库根 `public/announcements.json`（线上地址 `https://mod.veritycn.site/announcements.json`），索引只放元数据，正文一律放这里。

```
announcements.json          ← 索引（唯一入口，只放元数据）
announcements/              ← 正文（一条公告一个文件）
├─ 2026-12-13-announcement-system.html
├─ 2026-12-20-maintenance.md
└─ 2027-01-01-event.md
```

## 命名

`YYYY-MM-DD-短标识.md` 或 `YYYY-MM-DD-短标识.html`。文件名与索引里的 `id` 保持一致，便于对照。

`id` 只允许 `[a-z0-9._-]`，且全站唯一 —— 客户端的已读状态按它记录，改动 `id` 等于让所有玩家重新读一遍。

## 正文格式

| 格式 | `format` | 适用场景 |
| --- | --- | --- |
| Markdown | `md` | 日常通知。标题、加粗、列表、表格、引用、代码块、图片都支持 |
| HTML | `html` | 需要精细排版时。单文件、内联样式，不引用外部 CSS/JS |

HTML 公告请自包含：样式写在 `<style>` 里，不要外链字体或脚本，避免客户端解析器或离线场景下渲染异常。

### 关于 `.html` 的 308 跳转

Cloudflare Pages 默认把 `/x.html` 308 重定向到 `/x`。模组客户端默认不跟随重定向，会拿不到正文。仓库根的 `public/_redirects` 已加一条 200 代理重写来抹平这个行为：

```txt
/announcements/*.html  /announcements/:splat  200
```

因此索引里的 `file` **照常写带 `.html` 的完整路径**即可，线上直连返回 200、地址栏也不变。若将来把公告挪到别的目录，记得同步加一条同样的规则。

## 索引字段

```json
{
  "schema": 1,
  "announcements": [
    {
      "id": "2026-12-13-announcement-system",
      "level": "info",
      "title": "Verity-cn 官方公告系统已正式启用",
      "date": "2026-12-13",
      "format": "html",
      "file": "announcements/2026-12-13-announcement-system.html",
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
- `file` —— 相对路径或同域 `https`，域名只允许 `mod.veritycn.site`
- `expires` —— 过期后客户端直接丢弃，可空
- `minVersion` / `maxVersion` —— 用现有 UpdateChecker 的数字段比较，空表示不限
- `popup` —— 预留字段，本期只记录不使用
- `link` / `linkText` —— 卡片底部的附加按钮，可空

## 发布流程

1. 在本目录新建正文文件；
2. 在 `public/announcements.json` 的 `announcements` 数组追加一项；
3. 提交并推送，Cloudflare Pages 自动构建，几分钟后生效。

## Markdown 模板

```markdown
# 公告标题

> 一句话摘要，说明这条公告为什么值得现在读。

正文……

## 小节标题

- 要点一
- 要点二
```

## 撰写建议

- 标题控制在一行内，摘要不超过两句。
- 时间写具体（`2026-12-20 22:00`），不要用「下周」「近期」。
- 有服务窗口、截止时间的，把时区写清楚（默认 `UTC+8`）。
- 只发与模组本身有关的事：版本、服务、活动与必要提醒。
