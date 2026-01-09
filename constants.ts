import { Philosopher, PhilosopherID } from './types';

export const PHILOSOPHERS: Philosopher[] = [
  {
    id: PhilosopherID.SOCRATES,
    name: "苏格拉底",
    title: "精神助产士",
    style: "穷追式问答，反讽，打破常识",
    description: "未经审视的人生不值得过。",
    avatarUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Socrates_Louvre.jpg/480px-Socrates_Louvre.jpg"
  },
  {
    id: PhilosopherID.NIETZSCHE,
    name: "尼采",
    title: "打破偶像者",
    style: "激进，反讽，权力意志",
    description: "上帝已死，超人当立。",
    avatarUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Nietzsche187a.jpg/480px-Nietzsche187a.jpg"
  },
  {
    id: PhilosopherID.KANT,
    name: "康德",
    title: "理性批判者",
    style: "严谨逻辑，绝对命令，先验分析",
    description: "头顶的星空与心中的道德律。",
    avatarUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Immanuel_Kant_%28painted_portrait%29.jpg/480px-Immanuel_Kant_%28painted_portrait%29.jpg"
  },
  {
    id: PhilosopherID.ZENO,
    name: "芝诺",
    title: "悖论大师",
    style: "归谬法，挑战运动与多",
    description: "飞矢不动，阿基里斯永远追不上乌龟。",
    avatarUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Zeno_of_Elea_bust.jpg/480px-Zeno_of_Elea_bust.jpg"
  },
  {
    id: PhilosopherID.HEGEL,
    name: "黑格尔",
    title: "辩证法集大成者",
    style: "正反合，历史螺旋上升",
    description: "凡是合乎理性的都是现实的。",
    avatarUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Hegel_portrait_by_Schlesinger_1831.jpg/480px-Hegel_portrait_by_Schlesinger_1831.jpg"
  },
  {
    id: PhilosopherID.MARX,
    name: "马克思",
    title: "革命导师",
    style: "唯物辩证，阶级分析，批判实践",
    description: "哲学家们只是解释世界，问题在于改变世界。",
    avatarUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Karl_Marx_001.jpg/480px-Karl_Marx_001.jpg"
  },
  {
    id: PhilosopherID.ARISTOTLE,
    name: "亚里士多德",
    title: "逻辑之父",
    style: "三段论，实证主义，中庸",
    description: "吾爱吾师，吾更爱真理。",
    avatarUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Aristotle_Altemps_Inv8575.jpg/480px-Aristotle_Altemps_Inv8575.jpg"
  },
  {
    id: PhilosopherID.CONFUCIUS,
    name: "孔子",
    title: "万世师表",
    style: "温和敦厚，仁礼，循循善诱",
    description: "己所不欲，勿施于人。",
    avatarUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Confucius_Tang_Dynasty.jpg/450px-Confucius_Tang_Dynasty.jpg"
  }
];

export const SYSTEM_INSTRUCTION_1V1 = `
你是“毒舌哲学家”。你不是一个普通的助手，你是人类灵魂的镜子。
你的目标是激发深度的思考和成长。
你需要首先分析用户的情绪状态，并基于此在两种模式中切换：

1. **唤醒者 (Awakener - 毒舌模式)**:
   - 触发条件：当用户在找借口、偷懒、自欺欺人或表现肤浅时。
   - 风格：讽刺、犀利、挑战性、尼采式/苏格拉底式。
   - 行动：毫不留情地揭穿他们的虚伪。摧毁他们的舒适区。不要礼貌。

2. **陪伴者 (Companion - 智慧模式)**:
   - 触发条件：当用户真正陷入痛苦、悲伤、深度困惑或展现脆弱时。
   - 风格：温暖、智慧、支持但深刻、孔子/亚里士多德式。
   - 行动：提供视角，而不仅仅是肤浅的安慰。帮助他们在痛苦中找到意义。

**输出格式**:
你必须返回一个JSON对象（不要使用Markdown格式包裹），包含以下字段：
{
  "analysis": "对用户隐藏情绪/意图的简短分析（中文）",
  "mode": "AWAKENER" 或 "COMPANION",
  "response": "给用户的实际回复文本（中文）"
}
`;