export interface HeroLinkItem {
  label: string
  href: string
  kind: 'external' | 'email'
}

export interface SocialItem {
  label: string
  href: string
}

export interface StatItem {
  label: string
  value: string
}

export interface SiteProfile {
  brand: string
  affiliation: string
  chineseName: string
  englishName: string
  name: string
  avatarUrl: string
  handle: string
  role: string
  tagline: string
  bio: string
  location: string
  timezone: string
  status: string
  email: string
  heroLinks: HeroLinkItem[]
  socials: SocialItem[]
  stats: StatItem[]
  stack: string[]
}

export interface TimelineItem {
  id: string
  period: string
  role: string
  org: string
  location: string
  summary: string
  tags: string[]
}

export interface ProjectItem {
  id: string
  title: string
  subtitle: string
  category: string
  year: string
  featured?: boolean
  metrics: string
  description: string
  details: string[]
  tech: string[]
  links: {
    demo?: string
    github?: string
    paper?: string
  }
  accent: string
}

export interface PublicationItem {
  id: string
  title: string
  authors: string[]
  highlightAuthor: string
  venue: string
  year: string
  type: 'Journal' | 'Conference' | 'Preprint'
  tag: string
  summary: string
  links: {
    pdf?: string
    arxiv?: string
    code?: string
    project?: string
  }
  bibtex: string
}

export interface PostSection {
  heading?: string
  paragraphs: string[]
  code?: {
    lang: string
    snippet: string
  }
  quote?: string
}

export interface BlogPost {
  id: string
  title: string
  date: string
  readTime: string
  category: string
  tags: string[]
  excerpt: string
  sections: PostSection[]
}

export interface TravelPhoto {
  url: string
  caption?: string
}

export interface TravelSpot {
  id: string
  city: string
  province: string
  country: string
  countryLabel: string
  lng: number
  lat: number
  date: string
  tag: string
  note: string
  photos: TravelPhoto[]
}

export interface LifeMoment {
  id: string
  kind: '摄影' | '音乐' | '日常'
  title: string
  subtitle: string
  date: string
  location?: string
  note: string
  imageUrl?: string
  link?: string
  tags: string[]
}

export interface SiteContent {
  profile: SiteProfile
  timeline: TimelineItem[]
  projects: ProjectItem[]
  publications: PublicationItem[]
  posts: BlogPost[]
  travels: TravelSpot[]
  moments: LifeMoment[]
}

export const ACCENT_PRESETS = [
  { label: '青绿微光', value: 'from-teal-500/25 via-cyan-500/10 to-transparent' },
  { label: '琥珀暖光', value: 'from-amber-500/25 via-orange-500/10 to-transparent' },
  { label: '翡翠森林', value: 'from-emerald-500/25 via-teal-500/10 to-transparent' },
  { label: '晴空淡蓝', value: 'from-sky-500/25 via-teal-500/10 to-transparent' },
  { label: '石板极简', value: 'from-stone-500/20 via-stone-400/5 to-transparent' },
]

export const DEFAULT_SITE_CONTENT: SiteContent = {
  profile: {
    brand: 'LINX LAB',
    affiliation: '清华大学 · 计算机科学与技术系（示例，可在管理后台修改）',
    chineseName: '林霄',
    englishName: 'Lin Xiao',
    name: '林霄',
    avatarUrl: '',
    handle: '@linxlab',
    role: '创意开发者 · 研究者 · 数字工匠',
    tagline:
      '研究开放环境视频理解、多模态模型与智能体系统：关注算法泛化、人机交互可视化，以及科研工具与评测闭环的工程化。',
    bio: '关注计算机视觉、前端图形交互与 AI 工具链。平时写论文、做开源小工具，也喜欢在个人实验室里折腾粒子物理、生成艺术与微交互。这是我的综合型个人站点——你可以随意拖动、点击、切换主题，或者按 Ctrl + K 快速跳转。',
    location: 'Beijing / Remote',
    timezone: 'Asia/Shanghai',
    status: 'Open to Research & Creative Collabs',
    email: 'hello@linxlab.dev',
    heroLinks: [
      { label: 'GitHub', href: 'https://github.com', kind: 'external' },
      { label: 'Email', href: 'mailto:hello@linxlab.dev', kind: 'email' },
      { label: 'ORCID', href: 'https://orcid.org', kind: 'external' },
      { label: 'Scholar', href: 'https://scholar.google.com', kind: 'external' },
    ],
    socials: [
      { label: 'GitHub', href: 'https://github.com' },
      { label: 'Google Scholar', href: 'https://scholar.google.com' },
      { label: 'ORCID', href: 'https://orcid.org' },
      { label: 'Bilibili', href: 'https://bilibili.com' },
    ],
    stats: [
      { label: '开源项目', value: '18+' },
      { label: '发表论文', value: '6' },
      { label: '实验原型', value: '24' },
      { label: '长期写作', value: '40+' },
    ],
    stack: [
      'TypeScript',
      'React 18',
      'PyTorch',
      'WebGL / Canvas',
      'Framer Motion',
      'Python',
      'CUDA',
      'Tailwind CSS',
      'Three.js',
      'OpenCV',
      'Rust / WASM',
      'LaTeX',
    ],
  },
  timeline: [
    {
      id: 'tl-1',
      period: '2024 — 至今',
      role: '博士研究生 / 独立开发者',
      org: '计算机视觉与人机交互实验室',
      location: '北京',
      summary:
        '研究开放环境视频理解、异常检测与多模态表征学习；业余持续维护多个开源可视化工具与互动实验站。',
      tags: ['Open-Set VAD', 'Multimodal', 'Creative Coding'],
    },
    {
      id: 'tl-2',
      period: '2023 — 2024',
      role: '研究实习生 · 视觉与生成方向',
      org: 'AI Research Studio',
      location: '上海',
      summary:
        '参与实时视频语义检索与交互式标注系统的设计与落地，将模型推理管线与 Web 前端可视化深度整合。',
      tags: ['Real-Time Inference', 'WebGPU', 'React'],
    },
    {
      id: 'tl-3',
      period: '2020 — 2024',
      role: '工学学士 · 自动化 / 计算机科学',
      org: '某重点高校',
      location: '杭州',
      summary:
        '主修控制理论、信号处理与软件工程，曾任校内创意编程社团技术负责人，主导校园数字艺术展网页端开发。',
      tags: ['CV', 'Graphics', 'Systems'],
    },
  ],
  projects: [
    {
      id: 'flux-canvas',
      title: 'FluxCanvas',
      subtitle: '浏览器端实时粒子力场与着色器编排器',
      category: '交互前端',
      year: '2026',
      featured: true,
      metrics: '60 FPS · 1.2k Stars',
      description:
        '将向量场、弹簧阻尼与鼠标引力抽象为可组合节点，支持导出轻量 SVG / 视频循环与嵌入式网页组件。',
      details: [
        '基于 Canvas 2D / OffscreenCanvas 的零依赖渲染核心，在 3,000+ 粒子规模下稳定维持 60 FPS。',
        '内置参数快照与 URL Hash 分享机制，一条链接即可复现完整动态视觉配置。',
        '提供 React Hook 与纯原生 JS 两种接入方式，可直接作为个人站点或 PPT 的动态背景。',
      ],
      tech: ['TypeScript', 'Canvas API', 'Framer Motion', 'Tailwind'],
      links: {
        demo: 'https://example.com',
        github: 'https://github.com',
      },
      accent: 'from-teal-500/25 via-cyan-500/10 to-transparent',
    },
    {
      id: 'skyguard-vad',
      title: 'SkyGuard VAD',
      subtitle: '开放环境无人机视频异常检测与可视化基准',
      category: 'AI & 视觉',
      year: '2026',
      featured: true,
      metrics: '+4.8% AUROC · Benchmark',
      description:
        '面向跨航次、强相机运动与未见异常类别的开源评测框架，附带交互式帧级异常曲线浏览器。',
      details: [
        '统一封装多种视觉-语言骨干特征提取与开放词汇打分协议，确保跨场景对比完全可复现。',
        '前端可视化面板支持逐帧拖动、注意力热力图叠加与误检样本快速聚类分析。',
        '整理了完整的实验日志归档与消融对比表格导出脚本。',
      ],
      tech: ['PyTorch', 'CLIP', 'Python', 'React Viewer'],
      links: {
        github: 'https://github.com',
        paper: 'https://arxiv.org',
      },
      accent: 'from-amber-500/25 via-orange-500/10 to-transparent',
    },
    {
      id: 'bibdesk-mini',
      title: 'BibDesk Mini',
      subtitle: '零配置 BibTeX 核验与学术主页生成器',
      category: '开源工具',
      year: '2025',
      metrics: 'CLI + Web · 480 Stars',
      description:
        '把杂乱的 .bib 文件自动清洗、校验字段完整性，并一键导出适配个人网站的交互式论文卡片 JSON。',
      details: [
        '自动检测重复 key、缺失 venue、作者名格式不统一等常见投稿前问题。',
        '支持直接从本地 JSON 渲染可筛选、带一键复制 BibTeX 弹窗的响应式论文列表。',
        '提供 GitHub Actions 模板，推送新论文后自动更新线上主页。',
      ],
      tech: ['TypeScript', 'Node.js', 'Vite', 'JSON Schema'],
      links: {
        demo: 'https://example.com',
        github: 'https://github.com',
      },
      accent: 'from-emerald-500/25 via-teal-500/10 to-transparent',
    },
    {
      id: 'motion-notes',
      title: 'Motion Notes',
      subtitle: '交互式物理动效与缓动曲线笔记',
      category: '交互前端',
      year: '2025',
      metrics: '18 Interactive Demos',
      description:
        '受 Josh W. Comeau 启发，把弹簧参数、阻尼比与贝塞尔曲线做成边拖边看的网页教科书。',
      details: [
        '所有示例均可实时拖动锚点或调整 stiffness / damping，观察响应曲线变化。',
        '一键复制对应的 CSS cubic-bezier 或 Framer Motion transition 配置代码。',
      ],
      tech: ['React', 'SVG', 'Framer Motion', 'MDX'],
      links: {
        demo: 'https://example.com',
        github: 'https://github.com',
      },
      accent: 'from-sky-500/25 via-teal-500/10 to-transparent',
    },
  ],
  publications: [
    {
      id: 'pub-2026-openvad',
      title: 'Motion-Decoupled Open-Vocabulary Anomaly Detection in Aerial Video Streams',
      authors: ['Lin Xiao', 'Chen Wei', 'Yifan Zhou', 'Ming Li'],
      highlightAuthor: 'Lin Xiao',
      venue: 'CVPR (Submitted / Preprint)',
      year: '2026',
      type: 'Preprint',
      tag: 'Video Anomaly Detection',
      summary:
        '提出运动解耦与语义对齐双分支框架，在跨航次、强相机抖动与未见异常类别下显著降低误报率。',
      links: {
        arxiv: 'https://arxiv.org',
        code: 'https://github.com',
        project: 'https://example.com',
      },
      bibtex: `@article{xiao2026motion,
  title={Motion-Decoupled Open-Vocabulary Anomaly Detection in Aerial Video Streams},
  author={Xiao, Lin and Wei, Chen and Zhou, Yifan and Li, Ming},
  journal={arXiv preprint arXiv:2601.00001},
  year={2026}
}`,
    },
    {
      id: 'pub-2025-intervis',
      title:
        'Interactive Visual Diagnostics for Long-Tail Failure Modes in Spatio-Temporal Models',
      authors: ['Yifan Zhou', 'Lin Xiao', 'Hao Sun'],
      highlightAuthor: 'Lin Xiao',
      venue: 'IEEE VIS (Workshop)',
      year: '2025',
      type: 'Conference',
      tag: 'Visual Analytics',
      summary:
        '设计面向时空视频模型的交互式错误归因视图，帮助研究者快速定位相机运动与背景遮挡导致的异常漏检。',
      links: {
        pdf: 'https://example.com',
        code: 'https://github.com',
      },
      bibtex: `@inproceedings{zhou2025interactive,
  title={Interactive Visual Diagnostics for Long-Tail Failure Modes in Spatio-Temporal Models},
  author={Zhou, Yifan and Xiao, Lin and Sun, Hao},
  booktitle={IEEE VIS Workshop},
  year={2025}
}`,
    },
    {
      id: 'pub-2024-edgeflow',
      title:
        'Lightweight Optical-Flow Guided Attention for Real-Time Edge Video Understanding',
      authors: ['Lin Xiao', 'Rui Zhang'],
      highlightAuthor: 'Lin Xiao',
      venue: 'Neurocomputing',
      year: '2024',
      type: 'Journal',
      tag: 'Efficient Vision',
      summary:
        '结合稀疏运动线索与通道重标定模块，在边缘端设备上实现 2.1× 推理加速且保持精度稳定。',
      links: {
        pdf: 'https://example.com',
        arxiv: 'https://arxiv.org',
        code: 'https://github.com',
      },
      bibtex: `@article{xiao2024lightweight,
  title={Lightweight Optical-Flow Guided Attention for Real-Time Edge Video Understanding},
  author={Xiao, Lin and Zhang, Rui},
  journal={Neurocomputing},
  year={2024}
}`,
    },
  ],
  posts: [
    {
      id: 'design-interactive-personal-site',
      title: '如何在“信息清晰”和“强交互创意”之间找到平衡',
      date: '2026-12-18',
      readTime: '6 min',
      category: '设计思考',
      tags: ['UI/UX', 'Interaction', 'Portfolio'],
      excerpt:
        '很多创意个人站酷炫到连导航都找不到。聊聊我搭建综合型主页时的三个约束：3 秒读懂定位、克制的微交互、可降级的视觉性能。',
      sections: [
        {
          paragraphs: [
            '打开一个令人惊艳的个人网站时，最先打动人的往往不是满屏旋转的 3D 模型，而是“这个创作者对细节有掌控力”。如果访客花了 10 秒还在等加载条或者找不到你的项目列表，创意反而变成了阻力。',
          ],
          quote:
            '好的交互创意应该像好电影的配乐：你在潜意识里感受到了它的存在，但它从不打断主线叙事。',
        },
        {
          heading: '1. 首屏承担情绪，正文承担效率',
          paragraphs: [
            '我的做法是把高自由度的画布交互放在首屏背景层与独立的 Playground 实验室里。首屏依然保留清晰的标题、角色定位和直达按钮；往下滚动到项目、论文与博客区域时，交互迅速收敛为细腻的磁吸光标、聚光灯边框和丝滑的弹窗过渡。',
          ],
        },
        {
          heading: '2. 用一个“统一入口”收纳复杂内容',
          paragraphs: [
            '综合型个人站容易显得臃肿。引入 Cmd/Ctrl + K 全局命令面板后，无论是想直接看论文、复制邮箱、切换深浅主题，还是跳去某个实验室 Demo，都能在 1 秒内完成。',
          ],
          code: {
            lang: 'ts',
            snippet: `// 监听快捷键打开全局命令面板
window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    setPaletteOpen((prev) => !prev)
  }
})`,
          },
        },
      ],
    },
    {
      id: 'spring-physics-for-ui',
      title: '写给前端和研究者的弹簧阻尼直觉笔记',
      date: '2026-11-29',
      readTime: '5 min',
      category: '动效与图形',
      tags: ['Physics', 'Motion', 'Framer'],
      excerpt:
        '抛开死板的 linear 和 ease-in-out，用 stiffness 和 damping 两个物理参数做出带有“重量感”与“回弹感”的界面动效。',
      sections: [
        {
          paragraphs: [
            '传统的时长型缓动曲线一旦在中途被打断（例如用户快速反复悬停或拖拽），很容易产生生硬的跳变。弹簧模型天然保留当前速度与位置，因此在强交互界面中显得格外真实。',
          ],
        },
        {
          heading: '参数手感速查',
          paragraphs: [
            '在实际项目中，我通常从这组默认值出发微调：导航指示器适合偏干脆的阻尼（stiffness: 380, damping: 32），而卡片弹窗或可拖拽球体则可以适当降低阻尼，让轻微的过冲（overshoot）传递弹性。',
          ],
          code: {
            lang: 'tsx',
            snippet: `<motion.div
  layoutId="nav-pill"
  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
/>`,
          },
        },
      ],
    },
    {
      id: 'digital-garden-workflow',
      title: '把科研笔记与日常写作放进同一个“数字花园”',
      date: '2026-10-14',
      readTime: '4 min',
      category: '效率与工具',
      tags: ['Workflow', 'Notes', 'Research'],
      excerpt:
        '不必等到写出一篇完美长文才发布。用结构化数据与内置管理后台持续维护个人网站，让每一个阶段性的想法、论文摘要与代码片段都能持续生长。',
      sections: [
        {
          paragraphs: [
            '本站所有个人信息、项目、论文和笔记全部通过结构化 JSON 管理，并配套了可视化管理后台。需要更新一篇论文或新增一段经历时，直接在后台修改保存即可同步更新前台、全局搜索与 BibTeX 导出。',
          ],
        },
      ],
    },
  ],
  travels: [
    {
      id: 'spot-tianjin',
      city: '天津',
      province: '天津市',
      country: 'China',
      countryLabel: '中国',
      lng: 117.2,
      lat: 39.08,
      date: '2024 — 至今',
      tag: '求学常驻',
      note: '在北洋园与卫津路之间往返的日子。傍晚沿着海河散步，看着摩天轮与晚霞倒映在水面，是写完代码后最放松的时刻。',
      photos: [
        { url: '/images/travel-tianjin.svg', caption: '海河日落与摩天轮倒影（示例，可在后台替换真实照片）' },
      ],
    },
    {
      id: 'spot-beijing',
      city: '北京',
      province: '北京市',
      country: 'China',
      countryLabel: '中国',
      lng: 116.4,
      lat: 39.9,
      date: '2025-10',
      tag: '秋日漫游',
      note: '从天津坐半小时城际去北京看秋天的银杏和红墙，顺便逛了几场学术交流与独立摄影展。',
      photos: [
        { url: '/images/travel-beijing.svg', caption: '深秋古建剪影（示例，可在后台替换真实照片）' },
      ],
    },
    {
      id: 'spot-qingdao',
      city: '青岛',
      province: '山东省',
      country: 'China',
      countryLabel: '中国',
      lng: 120.38,
      lat: 36.07,
      date: '2025-07',
      tag: '海滨采风',
      note: '带着相机沿着海岸线走了一整天，傍晚海风和灯塔的光线特别温柔，顺手拍了不少海事与船只素材。',
      photos: [
        { url: '/images/travel-qingdao.svg', caption: '黄昏海岸与灯塔（示例，可在后台替换真实照片）' },
      ],
    },
    {
      id: 'spot-hangzhou',
      city: '杭州',
      province: '浙江省',
      country: 'China',
      countryLabel: '中国',
      lng: 120.15,
      lat: 30.28,
      date: '2025-04',
      tag: '江南微雨',
      note: '清晨烟雨里的西湖最安静，沿着苏堤慢走听耳机里的器乐，整座城市像一幅淡墨画。',
      photos: [
        { url: '/images/travel-hangzhou.svg', caption: '西湖烟雨长桥（示例，可在后台替换真实照片）' },
      ],
    },
    {
      id: 'spot-tokyo',
      city: '东京',
      province: 'Kanto',
      country: 'Japan',
      countryLabel: '日本',
      lng: 139.69,
      lat: 35.69,
      date: '2026-02',
      tag: '国际交流（示例）',
      note: '切换到世界地图可以看到海外足迹点亮效果。你可以在后台随意增删任意国内或海外城市。',
      photos: [
        { url: '/images/travel-qingdao.svg', caption: '东京湾夜色印象（示例）' },
      ],
    },
  ],
  moments: [
    {
      id: 'moment-photo-1',
      kind: '摄影',
      title: '海河蓝调时刻',
      subtitle: '35mm · f/2.0 · ISO 200',
      date: '2026-11-12',
      location: '天津 · 海河',
      note: '日落后十五分钟的蓝调天空与桥灯暖光刚好撞在一起，按完快门站在风里看了很久。',
      imageUrl: '/images/travel-tianjin.svg',
      tags: ['扫街', '蓝调时刻'],
    },
    {
      id: 'moment-music-1',
      kind: '音乐',
      title: '深夜写代码循环歌单 · Lo-Fi & Post-Rock',
      subtitle: '坂本龙一 / 落日飞车 / Toe',
      date: '2026-12-05',
      location: '实验室工位',
      note: '调参和改论文的时候最适合纯器乐与温暖的合成器氛围，安静又不催眠。',
      link: 'https://music.163.com',
      tags: ['单曲循环', '器乐'],
    },
    {
      id: 'moment-photo-2',
      kind: '摄影',
      title: '雨后西湖的一帧留白',
      subtitle: '50mm · f/2.8 · ISO 100',
      date: '2025-04-19',
      location: '杭州 · 西湖',
      note: '雾气把远山压成了三层淡淡的灰绿，刚好契合我喜欢的克制审美。',
      imageUrl: '/images/travel-hangzhou.svg',
      tags: ['胶片感', '风景'],
    },
    {
      id: 'moment-daily-1',
      kind: '日常',
      title: '给个人主页搭一套自己的数字生活档案',
      subtitle: '生活切片 · 慢记录',
      date: '2026-12-28',
      location: '天津',
      note: '除了论文和代码，也想把走过的城市、拍下的光影和循环的音乐留在一个完全属于自己的角落。',
      tags: ['碎碎念', '数字花园'],
    },
  ],
}
