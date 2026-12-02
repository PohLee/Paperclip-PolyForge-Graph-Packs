# pstack、Matt Pocock skills 与 tstack 对 ADLC 0.3.22 的适用性

**实施记录。** 下文的复评与优先级表以 0.3.22 为基线。候选版 0.3.23 在 G2 增加 PM 用 Matt to-spec 定稿后的三席产品 council，绑定三份独立意见与 PRD、BDD 的确切修订。G4 要求 PE 为跨边界设计提供有出处的接口取舍，LE 独立复述状态归属、不变量及验证方式。集成 PR 时 LE 交接当前 head、CI 和评论处置；G5 遇到调用方共存或迁移风险时，QA 提供同一 head 的兼容性实测和受信 CI 回执。各阶段的工件格式见[产品流程](../skills/target-product-workflow.md)、[技术设计](../skills/technical-design-review.md)、[实现交接](../skills/engineering-delivery.md)和[验证流程](../skills/verification-review.md)。

本地迁移试点使用 PostgreSQL 18 的隔离数据库，取自 Core 的 `af0c0f115293b2e03c1e755c91ea762bfd21ed24` 的配置读取和写入 SQL，以及 `d9759df9d5aa41ef4277e9af4dc4e2581b0bc4a6` 的迁移 012。迁移前旧调用方可保存和读取 manual，迁移后原值可读、旧调用方仍可写入并读回 assisted。故意改名旧字段后，同一读取失败。本次结果属于本地兼容性证据，测试项目的远端 G5 仍需要该 PR 上的受信 CI 回执。

另用 Core PR #15 的 Git 历史重放 `modernize`。原 head `4cbe80d` 在原基线 `7960b38` 可进入审查。合并提交 `9fec627` 已引入该修正，当前 main `57b9528` 的探针文件与原 head 具有相同 Git 对象 ID。PE 可据此记录 CLOSE；沿用原基线申请合并被校验器拒绝。产品试点以项目配置重开后仍保留为既有行为，在本地 GraphEngine 走通第一版有异议、第二版三席重审、EGM、等待人工 G2 的路径，三席身份由测试夹具提供。

**首批建议用两项实际变更试点。** G2 前，由 PM 用一项改动既有行为的需求验证 `how / why / to-spec` 能否把旧承诺及其出处带进 PRD 和 BDD。G5 前，由 Principal Engineer（PE）和 QA 用一次需要新旧版本共存的迁移验证 `blast-radius`，在固定的 PR 提交上实际检查最关键的兼容性假设。第二批再改善 PE 向 Lead Engineer（LE）交接跨模块 SPEC、LE 向 PE 交接旧 PR 的证据。四项均可使用现有节点和工件。[产品图](../target-workflow-graphs.mjs) · [技术图](../target-technical-graphs.mjs) · [产品记忆](../skills/product-memory.md) · [blast-radius][blast-radius]

核查于 2026-12-02。本地基线是包含未提交修改的 `adlc@0.3.22` 工作树，按实际 Graph 版本和受信宿主适配器判断行为。上游按下列固定提交的文件树、技能正文及相关代码计数。结论来自静态源码，尚无生产运行或效果对照数据。过去对 0.1.8 的研究提出的请求分诊、工单就绪计算、真实应用验证及重复纠错，已有本地适配。[Pack 入口](../index.mjs) · [既有适配记录](MATT_PSTACK_ADAPTATION.md) · [应用验证](../skills/application-verification.md) · [纠错证据](../skills/correction-guardrails.md)

## 三个固定提交各自提供什么

| 来源 | 核查口径 | 在 ADLC 中最值得取用的部分 |
| --- | --- | --- |
| cursor/plugins 的 pstack，`43fc4fd` | 插件 0.15.50 的 `pstack/skills/*/SKILL.md` 共 **59** 份，含 35 个工作技能和 24 条独立原则。另有 Benny 自动化专用的 3 份。poteto-mode 的 22 个 Markdown playbook 属于路由资料。 | 在已有节点中选用调查、设计取舍、验证与写作方法。技能路由、宿主配置和项目审批仍由 ADLC 掌握。[插件清单][p-plugin] · [技能及 playbook 索引][p-list] · [Benny][benny] |
| mattpocock/skills，`fe3b143` | 仓库中有 **40** 份 `SKILL.md`。插件 1.3.2 显式列入工程 20 项、生产力 7 项。另有 9 项 in-progress、4 项冻结的 misc，deprecated 目录没有技能。 | 产品侧取用问题澄清与规格综合，工程侧取用测试接口、垂直切片和按依赖开工。实验性软件工厂、写作工具和特定仓库配置保持可选。[插件清单][m-plugin] · [实验清单][m-beta] · [维护范围][m-scope] |
| t3dotgg/tstack，`11e37a7` | **9** 份 `skills/*/SKILL.md`。其中 babysit-pr 还附带可读的事件监听脚本 `pr-wait`。 | 借用 PR 的持续跟进、重新判断原意和独立意见。状态检查、处置及合并分属不同角色和节点。[技能清单][t-list] · [监听脚本][pr-wait] |

**pstack 的 35 个工作技能**可按使用场景查找。[上游工作技能索引][p-list]

| 场景 | 技能 | 取舍 |
| --- | --- | --- |
| 理解问题、解释与交接 | how、why、teach、in-your-own-words、reframe、sharpen、recall、ketchup、ketchup-video、bro | 优先转用 how、why 的取证方法。教学、视频和个人会话回顾按需使用。 |
| 设计、实现与复核 | architect、arena、figure-it-out、swarm、tdd、typescript-best-practices、no-comments、interrogate、blast-radius、benchmark-checklist、statechart | 非平凡边界变更使用设计比选。按授权范围复核代码和既有检查。性能数据、状态机、语言风格各有适用场景。 |
| 验证、纠错与写作 | create-verification-skill、maintain-verification-skill、create-formal-verification-skill、maintain-formal-verification-skill、correct、reflect、show-me-your-work、technical-writing、unslop | QA 维护项目验证配方。PE 从复盘提出纠错。长任务沿用 Decision Record，写作规则可用于现有交接文件。 |
| 个人配置与宿主工具 | setup-pstack、poteto-help、poteto-mode、automate-me、make-bot-ui | 保留为上游工具。生产 Graph 已负责路由、席位和审批。 |

**Matt 的 27 个插件技能**中，工程入口与设计包括 ask-matt、research、triage、grill-with-docs、domain-modeling、codebase-design、improve-codebase-architecture、prototype、wayfinder。规格与交付包括 to-spec、to-tickets、implement、implement-spec、tdd、diagnosing-bugs、code-review、pr、retro。另有 setup-matt-pocock-skills、wizard。生产力组为 grill-me、grilling、handoff、teach、to-questionnaire、wait-what、writing-for-agents。wayfinder 的 ticket 用于解决未决问题，适合跨会话探索，进入实现时仍要形成有验收条件的工作票。9 个实验项和 4 个杂项不作为 Pack 依赖。[工程目录][m-eng] · [生产力目录][m-prod] · [wayfinder 原文][wayfinder] · [实验清单][m-beta]

**tstack 的 9 个技能**分为 PR 操作（file-pr、babysit-pr、modernize、leaving-pr-comments、takeover）、评议（council、sol-loop）及端到端命令（full-send、full-stop）。file-pr 的问题摘要、takeover 的贡献者与当前 head 核对、评论署名均可用于已授权的交接。sol-loop 的特定模型、full-send 的自主合并，以及 full-stop 即使停在待合并仍会改动分支或队列的权限，不纳入 Pack 默认行为。[完整清单][t-list] · [sol-loop][sol-loop] · [full-send][full-send] · [full-stop][full-stop]

## 按交付阶段放置方法

| 阶段及负责人 | 取用方法、触发条件与现有产物 |
| --- | --- |
| **G-P1 澄清 → G-P3 产品规格**。PO 与分析师收集事实，PM 主笔，CPO 预审 | Grill 处理有依赖的未决问题。资料齐备后，取 **to-spec** 的综合方法，将用户问题、范围外事项、可观察结果写入 PRD 与稳定 BDD 场景。涉及实现的测试接口交 PE。小范围走模板，大范围沿用已有 **arena**，两个作者席位各自起草，第三个席位独立评判，三席须来自不同供应商，按预先声明的 3–6 项准则选择并吸收优点。PM 形成最终稿，再做独立 EGM 理解审查。候选数量、共识或 tracker 的 ready 标签都不能批准需求。[grill-with-docs][grill-with-docs] · [to-spec][to-spec] · [arena][arena] · [本地产品流程](../skills/target-product-workflow.md) |
| **G-T1 技术设计与 G4**。PE 起草，LE 做独立理解审查，CTO 审批 | 对跨模块或所有权不明的变更，用 **how** 查当前入口、调用和数据流，用 **why** 查引入及后续修改的 commit、PR、ADR 或产品决定，标明推断与未知。用 **architect** 画出两种类型、签名和模块边界，按状态归属、调用方负担及兼容成本选一。将取舍、BDD/INV 对应、测试接口、回滚与必要的 spike 条件写进 `technical_specs`。有争议的技术方案才建议试点精简 arena；G-T1 现有独立环节是 LE 在新会话仅凭规格和引用复述实现。产品承诺有缺口退 G-P3。普通入口为 `technical-design@0.1.5`，CTO 已授权的架构改进走 `@0.1.6`。[how][how] · [why][why] · [architect][architect] · [技术图](../target-technical-graphs.mjs) |
| **G-T2 实现**。LE 分票、派工、集成并跟进 PR，PE 定义或裁决技术约束 | `implementation@0.1.10` 从技术契约的 `contract.merged` 回执及一致的 pins 开始。取 **to-tickets** 的独立可验证切片、阻塞关系和可开工集合。大范围迁移已有扩展、分批迁移、收缩的例外。LE 把已批准场景、写入范围和匹配原则交给有身份的开发子任务，在 `completion_ledger` 绑定 red/green commit、执行与自审证据。**babysit-pr** 从集成 PR 起跟进 CI 和评论，新改动重新固定 head。工单系统的一次自动发布、关票或标记 ready 均不足以启动下游。[to-tickets][to-tickets] · [implement-spec][implement-spec] · [babysit-pr][babysit-pr] · [本地拆票规则](../skills/ticket-planning.md) |
| **G-T3 PR 审查、验证与交付**。PE 统筹，Security 和 QA 各自独立 | `verification@0.1.10` 入口已有 **modernize**。PE 对比当前基线、原意与已合入替代，给出 `MODERNIZE / REWORK / CLOSE`，后两者是路由处置，关闭远端 PR 需要对应操作权限。Security 先审固定 head，PE 原样纳入其发现，汇总 interrogate、deep-review、edge-cases、security-review 四项阻断审查。每项覆盖安全、性能、逻辑、数据迁移、测试及 API 可维护性。**council** 是三家供应商的咨询意见，席位不足由宿主按声明等待，报告可如实记录未运行。四项阻断审查、QA 和 G5 各有独立条件。未解阻断按图返工，八轮仍未解决可升级。任何修改 head 的操作都重新启动 G-T3。交付图 `code-delivery@0.1.1` 核对实际合并回执。[modernize][modernize] · [council][council] · [技术图](../target-technical-graphs.mjs) · [通过条件](../runtime/technical-workflow.mjs) |
| **技术文档、审查交接与复盘**。工件作者负责编写，接收角色检验可读性 | **technical-writing** 可用于 PRD、SPEC、ADR、验证操作说明、PR 摘要。按读者任务选说明、操作指南或参考，使用真实文件、符号和证据链接。LE 的独立复述能检验规格，QA 的实际执行能检验操作说明。独立评审者先看隔离材料，再看作者指南。G-T5a 由 PE 提架构改进、CTO 从技术债中授权。G-T5b 用 **retro/correct** 复盘历史证据，普通改进 PR 再走 G-T3。[technical-writing][technical-writing] · [retro][retro] · [correct][correct] · [本地交接规则](../skills/review-handoff.md) · [复盘图](../target-technical-graphs.mjs) |

## 24 条原则在候选版如何生效

上游每条原则有单独的技能文件。ADLC 已保留全部 24 个 ID，编为一个共享技能。五个技术角色按触发条件使用；LE 将适用原则和验收交给 ticket 执行者。下表按首次最有用的阶段列出本地 ID 的后缀，完整 ID 均带 `principle-` 前缀。一项原则可在后续阶段复查。[上游 24 条索引][p-principles] · [本地完整触发及证据表](../skills/engineering-principles.md) · [角色绑定](../index.mjs)

| 主要使用点 | ID 后缀 | 可检查的结果举例 |
| --- | --- | --- |
| 产品约束与 G-T1 选型（8） | experience-first、laziness-protocol、foundational-thinking、redesign-from-first-principles、subtract-before-you-add、minimize-reader-load、outcome-oriented-execution、exhaust-the-design-space | 一个批准场景对应的用户结果、状态归属、备选接口及过渡机制的退出条件。 |
| G-T1 边界设计 → G-T2 实施（7） | build-the-lever、model-the-domain、boundary-discipline、type-system-discipline、make-operations-idempotent、migrate-callers-then-delete-legacy-apis、separate-before-serializing-shared-state | 能指出业务不变量属于哪个上下文、适配器怎样转换输入，并用重复投递或调用者兼容检查验证承诺。 |
| G-T2 切片、G-T3 验证、G-T4 缺陷（6） | sequence-verifiable-units、test-behavior-not-implementation、prove-it-works、explain-the-number、attack-the-premise、fix-root-causes | 每个切片有观察结果，性能数字有基线与噪声，普通回归有根因和同一候选上的行为检查。 |
| 跨阶段协作与 G-T5b 学习（3） | guard-the-context-window、never-block-on-the-human、encode-lessons-in-structure | 交接保留可取回的依据，在已授权范围内推进可逆工作，把重复错误及防回归办法提给治理负责人。[上游可逆工作原则][principle-never-block-on-the-human] |

**提交时的强制范围是 PE 和 Security 的 Graph task。** 受信适配器要求一条 `engineering-guardrails` 以 `subjectRefs` 覆盖提交的每个工件 ID 和版本。适用项各给决定与证据，空列表给出具体 `noneReason`。Clean Architecture 的依赖方向与 DDD 的上下文、不变量归属各有状态、发现和证据引用。自审改版需新证据。Security 另填 Cloudflare 审计参考的固定修订、实际方式（reference 或 host-assisted）和证据，宿主辅助时另填执行引用。授权范围为只读源码、配置和既有防御性检查。PE、CTO 可调用同一参考，Security 仍拥有独立发现。运行时能核对绑定，证据是否支持结论仍需审查者判断。[提交校验](../runtime/engineering-principles.mjs) · [适配器及阻断](../runtime/host-api.mjs) · [防御性审计范围](../skills/security-audit.md)

## 人工决定与权限

- **G2 批产品契约。** CPO 预审，配置的真人对 PRD、`acceptance.feature` 和适用的 Creative 交互修订逐项确认假设与升级事项。一次 `requirements-acceptance` Decision Record 绑定清单中的精确修订和摘要。修订变化须重新审批。PO 以该决定发起契约发布，下游等可信合并事件。PM 草稿、PE 技术判断、arena 票数和沉默均不产生批准。[G2 图](../target-workflow-graphs.mjs) · [G2 证据校验](../runtime/host-api.mjs)
- **G4 批技术契约。** PE 拥有 SPEC，在需要 spike 时预先给假设、判定阈值和时间预算。LE 在隔离环境组织验证并交回结论。CTO 以绑定的 `cto` 身份批准经过实现范围 EGM 的技术清单。开发者只实现已批准工作。改变产品承诺须回产品线，改变技术契约须经过 PE 的修订流程。[技术图与角色决定规则](../target-technical-graphs.mjs) · [契约写入边界](TARGET_WORKFLOW_PLAN.md)
- **手动 G5 批当前实现 PR 的合并。** PE 提交合并上下文，Security 的独立审查针对同一 head，QA 在独立审查交接后按批准的 BDD/缺陷场景与维度运行项目验证入口，报告实际 checkout SHA、环境、观察结果和全量回归检查名。经 CPO 验收后，宿主核实该 head 上由配置的 CI App 产生的成功全量回归，并复查基线、其余检查和 contract pins。由配置的真人 owner 批准精确 head 和验证清单修订，Core 执行获批请求，交付图记录 merge SHA。head 改变须重走审查和验证。未验证项交人类处置，在 `verification@0.1.10` 中接受例外会回到验证，不能据此让 bot 合并。生产发布另有授权。[手动 G5 约定](../README.md#target-technical-workflow) · [适配器](../runtime/host-api.mjs) · [交付证据](../skills/code-delivery.md)
- **CTO 的其他权限按模式区分。** 默认 `manual`。另行配置的 `assisted` 仅允许独立于作者的 CTO + CAIO 对低风险、证据齐全且未命中保护规则的 PR 批准 G5。`full-auto` 还要求项目显式 `allowFullAuto`，仍检查独立性、保护项与完整证据。G-T5b 的 `retro-correct@0.1.1` 允许 PE 依据冻结记录提议增、改、缩小适用范围或删除原则。共享原则、触发条件、Graph、角色或模型路由的改变均交真人 owner 决定。[模式判定](../runtime/technical-workflow.mjs) · [复盘提案规则](../skills/engineering-principles.md)

## 下一步的增量优先级

| 优先级与触发条件 | 负责人及建议改动 | 试点产物与验收 |
| --- | --- | --- |
| **P1 · G2 前修改既有用户行为** | PM 用 how 对照现有实现、测试或实机观察，再用 why 追到当初的提交、PR、ADR 或已批准的产品决定。用 to-spec 将已确认的结果综合到 PRD 与 BDD。新功能使用有出处的可比证据，历史理由缺档则记为未知。 | 选一个现有行为，让独立读者从需求指出当前行为、要保留或改变的承诺及对应 BDD ID。每个历史理由都有原始出处或推断标记。若架构选项造成不同用户体验，PM 可请 PE 用 architect 检查可行性，产品方决定体验，G4 决定技术边界。[how][how] · [why][why] · [to-spec][to-spec] · [产品记忆](../skills/product-memory.md) |
| **P1 · G5 遇到新旧版本共存、跨调用方或数据迁移风险** | 现有 prepare-g5 已要求报告调用方、迁移共存、可逆性和影响范围。PE 写下合并安全最依赖的一条假设，QA 在本次 PR 的确切提交上执行能推翻这条假设的检查。 | 例如，在迁移后的数据上通过仍受支持的旧客户端完成一次读写。证据列出客户端版本、候选 SHA、预期、实测和执行回执。缺少环境就把假设标为未验证，按现有例外流程处置。[blast-radius][blast-radius] · [技术图](../target-technical-graphs.mjs) · [验证交接](../skills/verification-review.md) |
| **P2 · 跨模块设计或历史约束存疑** | PE 在现有 SPEC 里增加短小的「当前路径、历史理由、仍待证实」说明。涉及所有权调整时比较两种接口。用 technical-writing 写清真实符号，指向已有 ADR，历史缺档明确记为未知。 | 一份带代码修订、决策出处和被弃方案理由的 SPEC。LE 在既有新会话 EGM 中，仅凭引用指出调用路径、状态 owner 和一个能验证不变量的检查。无法复述的部分按原路返工。[how][how] · [why][why] · [architect][architect] · [本地设计审查](../skills/technical-design-review.md) |
| **P2 · PR 已落后、跨人接手或上次绿灯后改过 head** | LE 在已有 PR 交接里保留最后检查的 head、相关基线变化、CI 与评论处置链接。PE 在 `modernize_report` 解释原目标是否仍有价值，并为所选路由给出依据。上游脚本的一 PR 一监听器、只处理新事件可作为宿主实现参考。 | 用一份旧 PR 记录演练。若目标分支已实现原目标，PE 能引用变更解释 CLOSE 建议。若仍需更新，刷新 head 后旧 CI 和旧评审均不能支撑新 G5。当前本地 modernize 校验只要求合法的 outcome，这一步先提高记录质量。[modernize][modernize] · [pr-wait][pr-wait] · [本地校验器](../runtime/technical-workflow.mjs) |
| **P2 · 同一 PR 同时涉及规范和行为争议** | PE 在现有 `pr_reviews` 分清仓库规范与已批准 SPEC/BDD 两类依据。保留 Security 的独立原文。council 给出有出处的异议或缺席状态，QA 对需要验证的意见指向同一候选的结果。 | 抽查一项争议能从 finding 找到规范条文或 BDD ID、候选位置和处置。四项阻断审查按已有条件判定；咨询评分缺失或一致均不改变判定。[Matt 双轴评审][code-review] · [tstack council][council] · [阻断逻辑](../runtime/technical-workflow.mjs) |
| **P3 · 高代价且现有测试难覆盖的并发或迁移不变量** | PE 才考虑形式化模型或状态图，LE 将它与具体代码版本对应，QA 以一条已有性质独立检查。常规变更沿用真实应用配方和既有验证。 | 只选一条已批准的 INV-ID，记录模型边界、模型与实现版本，以及该性质被故意破坏时检查确实失败的结果。没有明确性质就暂缓。[statechart][statechart] · [应用验证方法][create-verification-skill] · [本地架构基线](../skills/architecture-baseline.md) |

首批试点可直接抽查两个结果：G2 的 BDD 能否追到要保护的既有行为，G5 的兼容性判断能否追到同一候选提交上的实测回执。已有工件能承载证据时，先更新作者和评审者的指引。若在多次交付中反复缺失，再由 PE 用冻结的运行记录提出契约校验改进。G2 由真人审批，G5 按项目已配置的自动化模式和保护条件决定审批人。[工程原则与复盘](../skills/engineering-principles.md) · [宿主操作边界](../OPERATING_POLICIES.md)

[p-plugin]: https://github.com/cursor/plugins/blob/43fc4fd50d73f4f32cca95cf8563a4c7b24b80c9/pstack/.cursor-plugin/plugin.json
[p-list]: https://github.com/cursor/plugins/blob/43fc4fd50d73f4f32cca95cf8563a4c7b24b80c9/pstack/README.md
[benny]: https://github.com/cursor/plugins/blob/43fc4fd50d73f4f32cca95cf8563a4c7b24b80c9/pstack/automations/benny/README.md
[m-plugin]: https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/.claude-plugin/plugin.json
[m-beta]: https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/in-progress/README.md
[m-scope]: https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/SCOPE.md
[t-list]: https://github.com/t3dotgg/tstack/blob/11e37a74d0a6868c121cd0910ab2b3bd9873b92a/README.md
[pr-wait]: https://github.com/t3dotgg/tstack/blob/11e37a74d0a6868c121cd0910ab2b3bd9873b92a/skills/babysit-pr/scripts/pr-wait
[m-eng]: https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/README.md
[m-prod]: https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/productivity/README.md
[wayfinder]: https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/wayfinder/SKILL.md
[sol-loop]: https://github.com/t3dotgg/tstack/blob/11e37a74d0a6868c121cd0910ab2b3bd9873b92a/skills/sol-loop/SKILL.md
[full-send]: https://github.com/t3dotgg/tstack/blob/11e37a74d0a6868c121cd0910ab2b3bd9873b92a/skills/full-send/SKILL.md
[full-stop]: https://github.com/t3dotgg/tstack/blob/11e37a74d0a6868c121cd0910ab2b3bd9873b92a/skills/full-stop/SKILL.md
[grill-with-docs]: https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/grill-with-docs/SKILL.md
[to-spec]: https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/to-spec/SKILL.md
[arena]: https://github.com/cursor/plugins/blob/43fc4fd50d73f4f32cca95cf8563a4c7b24b80c9/pstack/skills/arena/SKILL.md
[how]: https://github.com/cursor/plugins/blob/43fc4fd50d73f4f32cca95cf8563a4c7b24b80c9/pstack/skills/how/SKILL.md
[why]: https://github.com/cursor/plugins/blob/43fc4fd50d73f4f32cca95cf8563a4c7b24b80c9/pstack/skills/why/SKILL.md
[architect]: https://github.com/cursor/plugins/blob/43fc4fd50d73f4f32cca95cf8563a4c7b24b80c9/pstack/skills/architect/SKILL.md
[blast-radius]: https://github.com/cursor/plugins/blob/43fc4fd50d73f4f32cca95cf8563a4c7b24b80c9/pstack/skills/blast-radius/SKILL.md
[to-tickets]: https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/to-tickets/SKILL.md
[implement-spec]: https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/implement-spec/SKILL.md
[babysit-pr]: https://github.com/t3dotgg/tstack/blob/11e37a74d0a6868c121cd0910ab2b3bd9873b92a/skills/babysit-pr/SKILL.md
[modernize]: https://github.com/t3dotgg/tstack/blob/11e37a74d0a6868c121cd0910ab2b3bd9873b92a/skills/modernize/SKILL.md
[council]: https://github.com/t3dotgg/tstack/blob/11e37a74d0a6868c121cd0910ab2b3bd9873b92a/skills/council/SKILL.md
[technical-writing]: https://github.com/cursor/plugins/blob/43fc4fd50d73f4f32cca95cf8563a4c7b24b80c9/pstack/skills/technical-writing/SKILL.md
[retro]: https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/retro/SKILL.md
[correct]: https://github.com/cursor/plugins/blob/43fc4fd50d73f4f32cca95cf8563a4c7b24b80c9/pstack/skills/correct/SKILL.md
[p-principles]: https://github.com/cursor/plugins/blob/43fc4fd50d73f4f32cca95cf8563a4c7b24b80c9/pstack/docs/guide/08-principles.md
[principle-never-block-on-the-human]: https://github.com/cursor/plugins/blob/43fc4fd50d73f4f32cca95cf8563a4c7b24b80c9/pstack/skills/principle-never-block-on-the-human/SKILL.md
[code-review]: https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/code-review/SKILL.md
[statechart]: https://github.com/cursor/plugins/blob/43fc4fd50d73f4f32cca95cf8563a4c7b24b80c9/pstack/skills/statechart/SKILL.md
[create-verification-skill]: https://github.com/cursor/plugins/blob/43fc4fd50d73f4f32cca95cf8563a4c7b24b80c9/pstack/skills/create-verification-skill/SKILL.md
