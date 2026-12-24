# Spec Delta

## Purpose

规定本仓库如何组织作品、工具、记录和成片，让任何人或 agent 只看目录就知道一部作品的现行版在哪、怎么重新生成、哪些东西已经不用。

## ADDED Requirements

### Requirement: 每部作品一个文件夹
每部现行作品 SHALL 有且只有一个作品文件夹：影片放在 `films/<作品>/`，行程动画放在 `itinerary/<作品>/`。该作品的现行 HTML、各语言版、只服务它的脚本、源码、音频素材、成片和发布文案 MUST 都在这个文件夹内。

#### Scenario: 找一部作品的全部文件
- **WHEN** 有人要修改弥彦
- **THEN** 现行 HTML、语言版、构建与检查脚本、音频素材和发布文案都能在 `films/yahiko/` 下找到，不需要去其他作品或顶层目录找

#### Scenario: 作品专用脚本不放在通用工具目录
- **WHEN** 一个脚本只读写某一部作品的文件
- **THEN** 它 MUST 放在该作品文件夹内，而不是 `tools/`

### Requirement: 现行版唯一且不带版本号
每部作品的每种语言 SHALL 只有一个现行 HTML，文件名 MUST 不含版本号或轮次（如 `-v38`、`-reviewed`、`-refined`）。旧版本 MUST 只存在于 git 历史和标签中，不在当前树里保留副本。

#### Scenario: 弥彦繁体版的路径
- **WHEN** 查看弥彦繁体中文版
- **THEN** 文件是 `films/yahiko/yahiko-tw.html`，当前树中不存在其他弥彦繁体 HTML

#### Scenario: 改出新一轮
- **WHEN** 一部作品完成新一轮修改
- **THEN** 修改直接写在现行文件上并提交，不新建带版本号的副本

### Requirement: 试作与废弃方案不留在当前树
没有被选为现行版的试作、备选方案和废弃版本 MUST NOT 留在当前树中，包括它们专用的脚本、音频、对照图和导出文件。

#### Scenario: 检查试作残留
- **WHEN** 在当前树中搜索 `trial-`、`-vN`（N 为数字）或已废弃作品名（如 `sado-taraibune`、`nagaoka-hanabi-b`）
- **THEN** 除 git 标签说明和迁移记录外没有匹配的文件

### Requirement: 现行版能从当前树重新生成
现行作品的每个生成步骤（拼源码、嵌字体、生成语言版、合成音频、录制视频）所需的输入 SHALL 存在于当前树中，且位于该作品文件夹、`tools/` 或 `common/` 内。

#### Scenario: 重新生成弥彦音频
- **WHEN** 运行弥彦的音频构建脚本
- **THEN** 它读取的所有素材都在 `films/yahiko/` 下，脚本成功完成，不读取任何已删除的旧版本路径

#### Scenario: 重新生成语言版
- **WHEN** 对简体原稿运行繁体或日文生成脚本
- **THEN** 生成的文件写到同一作品文件夹，文件名符合“现行版唯一且不带版本号”

### Requirement: 通用工具与公共代码的位置
被两部及以上作品使用的工具 SHALL 放在 `tools/`，系列公共代码 SHALL 放在 `common/`。它们 MUST NOT 写死某一部作品的路径作为默认行为。

#### Scenario: 用通用检查工具检查任意作品
- **WHEN** 对任一现行作品运行 `tools/inspect-animation.cjs`
- **THEN** 工具正常运行并报告结果，不依赖已删除的路径

### Requirement: 作品记录是要点而不是流水账
每个作品文件夹 SHALL 有一份 README，说明现行版是什么、如何打开、如何重新生成，以及“要点”：已定下的决定、试过后放弃的方向及原因、已知问题。逐轮记录 MUST NOT 作为单独文件保留在当前树中。

#### Scenario: 新 agent 接手弥彦
- **WHEN** 一个新会话要继续改弥彦
- **THEN** 读 `films/yahiko/README.md` 就能知道现行版的关键决定和不要再试的方向，不需要读几十份逐轮记录

#### Scenario: 不复制主人原话
- **WHEN** 把旧记录合并为要点
- **THEN** 要点用描述决定的方式写，MUST NOT 引用主人对作品的原话评价

### Requirement: 成片只保留现行版
当前树中的导出视频 SHALL 只包括由现行 HTML 导出、且画面与现行 HTML 一致的成片。与现行 HTML 不一致，或来自旧版本的视频 MUST NOT 留在当前树中。

#### Scenario: 成片落后于现行 HTML
- **WHEN** 某个 mp4 的画面与对应现行 HTML 在同一时刻的渲染不一致
- **THEN** 该 mp4 被删除，作品 README 注明“暂无与现行版一致的成片”

#### Scenario: 保留的成片位置
- **WHEN** 一部作品有与现行版一致的成片
- **THEN** 它位于该作品文件夹的 `release/` 下

### Requirement: 根 README 列出全部现行作品
根目录 README（简体、日文、英文三份）SHALL 列出每部现行作品的每个语言版入口，每个链接 MUST 指向当前树中存在的文件；不列旧版本或试作。

#### Scenario: 检查入口链接
- **WHEN** 逐个解析三份根 README 中的相对链接
- **THEN** 每个链接都指向存在的文件，每部现行作品的每个语言版都至少被列出一次
