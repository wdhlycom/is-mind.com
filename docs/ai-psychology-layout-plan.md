# is-mind.com AI 心理学内容 · 编排落地方案

> 日期：2026-09-03
> 上游依据：`docs/ai-psychology-integration-plan.md`（战略判断）
> 本文只回答一个问题：**在现有目录结构里，具体往哪插、插成什么样。**

---

## 0. 编排总原则（先对齐再动手）

1. **不新开顶级板块**。AI/心理学内容全部并入现有 `content/Psych/`，依托它已有的
   "Mind & Psychology" 定位（"depth psychology meets symbolic wisdom"）——这句描述本来就是为
   心理学×灵性中间地带准备的。
2. **专栏命名落灵性语域**：`The Unautomatable Self`（不可被自动化的自我）。禁止 `AI & Work` 等商业味命名。
3. **AI/意识类内容占比 ≤ 15–20%**，防止稀释全站 tarot/astrology/energy 的主题权威。
4. **每篇动笔前先定 `affiliateTopic`**，定不出来就不写（防止转化断裂）。
5. **声线统一用 Sage Mercer**（`authors.ts` 里 persona="The Scholar"，column="Psychology & mechanism"，
   是现成的心理学机制承接者）。

---

## 1. 现状盘点：插槽在哪

现有 `content/Psych/` 三个专栏：

| 专栏 | slug | weight | 现有文章 | 与 AI 心理学的接口 |
|---|---|---|---|---|
| Book Insights | `Psych/Book Insights/` | 10 | thinking-fast-slow、courage-to-be-disliked、attached | 认知偏差（Kahneman）是天然接口 |
| Relationship | `Psych/Relationship/` | 20 | narcissist-signs、gaslighting、attachment-styles… | 黑暗人格识别 |
| Shadow Work | `Psych/Shadow Work/` | 30 | carl-jung-shadow、projection、childhood-trauma… | 荣格、阴影、自我觉察 |

**结论：新增第四专栏 `The Unautomatable Self`，weight 设为 40**（排在 Shadow Work 之后，
作为 Psych 板块里"最当代、最面向外部世界"的一支）。三个现有专栏里，`Book Insights` 与
`Shadow Work` 是主要注射点。

---

## 2. 两个层次：注射（改造旧文） + 新增（建新专栏）

编排分两层，按成本从低到高：

- **第一层：注射（Injection）** —— 改现有文章，加"AI 对照"段落，不动结构。
- **第二层：新专栏（New Column）** —— 在 Psych 下建 `The Unautomatable Self`，承载成篇的新内容。

两层都要满足同一个硬约束：**每篇有一条语义滑道通向灵性内容**。

---

## 3. 第一层：注射方案（本周可做，5 处）

不改目录结构，只在正文末尾（联盟 CTA 之前）插入一节，标题统一带"AI / algorithm"对照，
作为 bridge 段把读者引向灵性内容。

### 3.1 `tarot/science-of-intuition`（已有 `affiliateTopic: "tarot"`）

- **作者**：Sage Mercer（已是）
- **加一节**（放在"🔮 When You Want to Test This For Yourself"之前）：
  `## ⚙️ AI Has Data. It Doesn't Have a Gut.`
- **内容骨架**：算法能从你的一万次点击里预测你下一步点哪，但它没有"掌心冒汗"那种
  身体层面的前意识信号（呼应 Iowa Gambling Task）。直觉是"模式匹配"，AI 也是——但 AI 的
  模式来自你的历史数据，不来自你的身体。
- **bridge**：这一段本身就在讲"机器缺什么"，天然滑向已有的 Oranum tarot CTA。
- **效果**：**直接强化已有转化路径**，零新结构成本。

### 3.2 `tarot/7-signs-intuition`（全站枢纽，被 8 篇引用）

- **作者**：Luna Vale（保持，声线是意象诗体）
- **加一节**：`## Why Your Gut Still Matters When Algorithms Predict Everything`
- **内容骨架**：算法能预测你明天买什么，但预测不了你"该不该相信这个人"。身体信号
  （gut feeling）是一种算法没有的输入。
- **bridge**：连回 `science-of-intuition` 与 `fear-vs-intuition`。
- **效果**：枢纽文章加强 → 8 处内链全站受益。

### 3.3 `Psych/Shadow Work/carl-jung-shadow`

- **作者**：Sage Mercer（已是）
- **加一段**：把阴影概念接到**黑暗三联征**（SD3），补社会交换理论的信任崩塌机制
  （研究文献 [6][11]）。
- **具体动作**：在正文"如何识别阴影"附近，加一个小节 `### The Shadow at Scale`：
  马基雅维利主义（操纵）、自恋（需要外部认可）、精神病态（缺乏悔恨）是阴影的三种
  社会性外化；数字化让这种操纵更廉价、更可规模化。
- **bridge**：连 `narcissist-signs`、`gaslighting`。
- **效果**：提升 Psych 板块学术深度，E-E-A-T 加分。

### 3.4 `Psych/Relationship/narcissist-signs` + `gaslighting`

- **作者**：Seraphina Cole（保持）
- **加一节**（两篇各加一小段）：`### Digital Manipulation` —— 算法推荐的"信息茧房"、
  AI 生成的甜言蜜语让自恋式操纵和煤气灯效应更容易伪装、更难识破。
- **bridge**：已挂 `affiliateTopic: "love"`，转化路径不变。
- **效果**：给经典话题加当代维度，不新增结构。

### 3.5 `Psych/Book Insights/thinking-fast-slow`

- **作者**：Seraphina Cole（已是）
- **加一节**：`### System 1 in the Age of the Feed` —— 算法推荐本质上是在规模化地喂养
  你的 System 1（快速直觉），而 System 2（慢思考）被设计成"懒得启动"。
- **bridge**：连 `7-signs-intuition`、`science-of-intuition`。
- **效果**：把经典书评接到当代议题，拉高相关性。

---

## 4. 第二层：新专栏 `The Unautomatable Self`

### 4.1 目录与索引文件

```
content/Psych/The Unautomatable Self/
├── _index.md
├── ai-tarot-vs-human-readers/index.md        （A1，支柱页）
├── people-choose-human-empathy/index.md      （A2，共情悖论）
├── algorithm-knows-your-pattern/index.md     （A3，觉察）
└── dark-traits-at-scale/index.md             （A4，黑暗人格数字化）
```

`_index.md`（对齐现有 Psych 三个子专栏的 frontmatter 格式）：

```yaml
---
title: The Unautomatable Self
description: What stays yours when the machines learn to answer everything.
quote: "The part of you that a machine can predict is not the part of you that a machine can replace."
icon: circuit
theme: awareness
weight: 40
---
```

> 说明：现有三个专栏的 `icon` 用 `book`/`mirror`/`moon`，`theme` 用 `books`/`relationship`/`shadow`。
> 新专栏的 `icon`/`theme` 需在 `BaseLayout` 或对应渲染组件里补一个枚举值（`circuit`/`awareness`），
> 否则图标会回退。**这是唯一需要动代码的地方**，其余全部是 content 层。

### 4.2 四篇文章的具体编排

| slug | 标题（方向） | 作者 | affiliateTopic | 核心弹药 | 内链（目标真实存在的 slug） |
|---|---|---|---|---|---|
| `ai-tarot-vs-human-readers` | AI Tarot vs Human Readers: What the Research Actually Shows | Sage Mercer | `tarot` | Wenger 2026 共情悖论 + Stanford 2025 AI 心理健康工具风险 | science-of-intuition、7-signs-intuition、tarot-for-beginners |
| `people-choose-human-empathy` | People Choose Human Empathy Even When AI Ranks Higher | Sage Mercer | `healers` | Wenger 2026（57–62% / p<0.001 / R²=0.20–0.22） | energy-body-101 |
| `algorithm-knows-your-pattern` | What an Algorithm Knows About You (And What It Never Will) | Sage Mercer | `career` | 自我觉察 + 认知偏差（算法知 pattern 不知 meaning） | thinking-fast-slow、7-signs-intuition |
| `dark-traits-at-scale` | Dark Traits at Scale: How AI Makes Manipulation Cheaper | Sage Mercer | `love` | 黑暗三联征（SD3）+ 社会交换理论信任崩塌 | narcissist-signs、gaslighting、carl-jung-shadow |

### 4.3 每篇的"语义滑道"设计（硬要求）

四篇都必须有一个 bridge section，用心理学语言引出灵性概念。示例（A2 篇，已在上游方案定稿）：

> 研究里那个数字最耐人寻味的地方在于：人们**知道** AI 的回复质量更高，依然选人。
> 这说明他们要的不是更好的答案，是"有人在场"。几千年来，人类为这种"在场"发明过很多
> 形式——告解、长谈、仪式。今天它有个更通俗的名字：一次真人的 reading。

**分级滑道（不能跳级）**：

```
第 1 级（接受）   意义 / 觉察 / 共情 / 人格        ← 四篇新文章在此
        ↓
第 2 级（过渡）   直觉 / 内在声音 / 象征 / 荣格     ← 7-signs-intuition、carl-jung-shadow
        ↓
第 3 级（目的地） 能量 / 脉轮 / 塔罗 / 灵性咨询     ← 联盟链接在此层
```

每篇新文章从第 1 级起笔，bridge 段落到第 2 级，联盟 CTA 落在第 3 级。**不允许从第 1 级直接跳第 3 级。**

---

## 5. frontmatter 模板（新文章直接套）

```yaml
---
title: "AI Tarot vs Human Readers: What the Research Actually Shows"
author: "Sage Mercer"
date: "2026-09-XX"
tags:
  - ai
  - tarot
  - intuition
directory: "the-unautomatable-self"
affiliateTopic: "tarot"
summary: "..."
pin_a: "..."
pin_b: "..."
---
```

> `directory` 字段需与 `content/Psych/The Unautomatable Self/` 的 URL 规则对齐。
> 现有专栏的 `directory` 值：Book Insights→`book-insights`、Relationship→`relationship-dynamics`、
> Shadow Work→`shadow-work`。新专栏建议 `the-unautomatable-self`。
> **动笔前先确认 slug→URL 的生成规则**（`content.config.ts` 的 `urlFromId`），避免内链写错。

---

## 6. 明确不做的（红线重申）

1. 不写职场技能 / 服务型领导力 / 组织干预 / 招聘筛查
2. 不搬 9.9/499/2980 产品逻辑
3. 不用中文数据源（腾讯/阿里/知乎）
4. 不每篇堆 "AI anxiety" 关键词
5. 不做"AI 能通灵吗""AI 有灵魂吗"（引流不转化，滑向猎奇）

---

## 7. 落地顺序（建议）

| 阶段 | 动作 | 量 | 成本 |
|---|---|---|---|
| 1 | 第一层注射：science-of-intuition + 7-signs-intuition 各加一节 | 2 处 | 最低，本周 |
| 2 | 第一层注射：carl-jung-shadow / narcissist-signs / gaslighting / thinking-fast-slow | 4 处 | 低 |
| 3 | 建新专栏 `_index.md` + 补 icon/theme 枚举 | 结构 | 中（唯一动代码） |
| 4 | 第二层：A1 + A2 两篇支柱文章 | 2 篇 | 中，下周 |
| 5 | 3 个月后看数据，决定补 A3/A4 与路径 B（意义危机引流层） | 待定 | 待定 |

---

*本方案基于：content 目录全量盘点、四个现有 `_index.md` 的 frontmatter 格式、`science-of-intuition`
的正文与 bridge 句式、`authors.ts` 声线配置、`affiliates.ts` 与 `AffiliateBox.astro` 的 topic 定义。*
