export enum PhilosopherID {
  SOCRATES = 'socrates',
  NIETZSCHE = 'nietzsche',
  KANT = 'kant',
  ZENO = 'zeno',
  HEGEL = 'hegel',
  MARX = 'marx',
  ARISTOTLE = 'aristotle',
  CONFUCIUS = 'confucius',
}

export interface Philosopher {
  id: PhilosopherID;
  name: string;
  title: string;
  avatarUrl: string; // Placeholder URL
  style: string;
  description: string;
}

export enum MessageRole {
  USER = 'user',
  AI = 'model',
  SYSTEM = 'system' // For debate moderator messages
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  authorName?: string; // For debate mode
  authorId?: PhilosopherID;
  timestamp: number;
  emotionAnalysis?: string; // For 1v1 debug/display
}

export enum AppMode {
  HOME = 'home',
  CHAT_1V1 = 'chat_1v1',
  DEBATE_ARENA = 'debate_arena',
}

export enum DebateAct {
  OPENING = '第一幕：开篇立论',
  CROSSFIRE_PRO = '第二幕：正方质询',
  CROSSFIRE_CON = '第二幕：反方质询',
  CLOSING = '第三幕：总结陈词',
  JUDGEMENT = '裁判裁决',
}

export enum DebateStatus {
  SETUP = 'setup',
  RUNNING = 'running',
  PAUSED = 'paused',
  JUDGING = 'judging',
  FINISHED = 'finished',
}

export interface JudgeResult {
  summary: string;
  winner: 'PRO' | 'CON' | 'DRAW';
  winnerReason: string;
  mvp: string; // Name of the philosopher
  mvpReason: string;
}

export interface DebateState {
  topic: string;
  status: DebateStatus;
  proTeam: Philosopher[];
  conTeam: Philosopher[];
  currentAct: DebateAct;
  transcript: ChatMessage[];
  currentSpeakerIndex: number; // To track who speaks next in the round
  turnCount: number;
  judgeResult?: JudgeResult;
}