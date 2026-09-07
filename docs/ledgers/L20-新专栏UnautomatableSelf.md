# L20 · 新专栏 The Unautomatable Self（4 篇）

> 起始：2026-09-05　|　状态：✅ 完成（已 commit + push）
> 路径：`content/Psych/The Unautomatable Self/`　|　weight=40　|　icon=circuit　|　theme=awareness
> 上游：[L17 方案](./L17-AI心理学融合方案.md)　|　配图见 [L22](./L22-新专栏配图12张.md)

## 总览

| # | slug | affiliateTopic | 核心弹药 | 内链落点 | 状态 |
|---|---|---|---|---|---|
| 1 | `ai-tarot-vs-human-readers`（**支柱**） | tarot | Wenger 2026 共情悖论 | science-of-intuition、tarot-for-beginners | ✅ |
| 2 | `people-choose-human-empathy` | healers | Wenger 2026（57–62% / p<.001 / R²=.20–.22） | energy-body-101 | ✅ |
| 3 | `algorithm-knows-your-pattern` | career | Kahneman S1/S2 + pattern vs meaning | thinking-fast-slow、7-signs-intuition | ✅ |
| 4 | `dark-traits-at-scale` | love | SD3 + Cropanzano 2022 社会交换 | narcissist-signs、gaslighting、carl-jung-shadow | ✅ |

## 关键落地细节

- **URL 由目录路径决定**（slugify），不是 `directory` 字段
  - 目录名带空格 `The Unautomatable Self` → URL 自动转 `/psych/the-unautomatable-self/`
  - `directory` 只是分类标签，值统一用 `the-unautomatable-self`
- **联盟 CTA** 用裸 HTML 三件套 `rel="sponsored nofollow noopener"`：
  tarot 篇→Oranum tarot，healers 篇→Oranum love，career 篇→Oranum tarot，love 篇→Oranum love
- **`_index.md` 的 `icon: circuit` / `theme: awareness`** 已在 [L21](./L21-品牌署名统一.md) 补齐枚举

## Sage Mercer 声线审核（2026-09-05 晚）

**4 篇全部通过核验**：

| 判据 | 结果 |
|---|---|
| TL;DR 起手 | 全部 `What we actually know is…` |
| TL;DR 词数 | 全部 <100 词 |
| 可命名理论 | 每篇 1 个（Wenger 2026 / Kahneman S1-S2+aboutness / SD3+Cropanzano 2022 / Wenger 2026+attunement） |
| qualified 措辞 | 「the closest research we have」「not that we can name」等，符合「不伪精确」红线 |
| AI 禁用词 | 0 命中 |
| 绝对化断言 | 0 |

## 内链质量

新簇 4 篇互链，且各自外链回旧簇支柱（`science-of-intuition`、`thinking-fast-slow`、
`carl-jung-shadow` 等），把新内容接进既有内链网，**无孤儿页**。

## 一处更正（重要）

此前判断「4 篇缺作者 bio box」是**错的**。
bio box 由 `Article.astro` 自动渲染（走 `getAuthor`），4 篇均有 `author: "Sage Mercer"`
且 `authors.ts` 已含，故**本就自动有 bio box**。
其余 5 位作者 `url` 已指向 `/about/editorial-team/`（非悬空），符合「除 Master 外不设独立 about 页」。

## 变更

| 日期 | 变更 |
|---|---|
| 2026-09-05 | 4 篇成篇，Sage 声线审核通过 |
| 2026-09-08 | 随 commit `f6a247e` 一并 push（此前一直 untracked） |
