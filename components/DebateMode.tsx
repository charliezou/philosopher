import React, { useState, useEffect, useRef } from 'react';
import { PHILOSOPHERS } from '../constants';
import { DebateState, DebateStatus, DebateAct, Philosopher, ChatMessage, MessageRole, JudgeResult } from '../types';
import { generateDebateTurn, generateDebateJudgment } from '../services/geminiService';
import PhilosopherCard from './PhilosopherCard';
import { Play, Pause, FastForward, Trophy, Gavel, RotateCcw, Users, ChevronLeft, Info } from 'lucide-react';

interface Props {
  onBack: () => void;
}

const DebateMode: React.FC<Props> = ({ onBack }) => {
  const [setupTopic, setSetupTopic] = useState('');
  const [showTeamDrawer, setShowTeamDrawer] = useState(false);
  const [state, setState] = useState<DebateState>({
    topic: '',
    status: DebateStatus.SETUP,
    proTeam: [],
    conTeam: [],
    currentAct: DebateAct.OPENING,
    transcript: [],
    currentSpeakerIndex: 0,
    turnCount: 0,
  });
  
  const [isProcessingTurn, setIsProcessingTurn] = useState(false);
  const [currentSpeakerId, setCurrentSpeakerId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    if (state.status === DebateStatus.RUNNING && autoPlay && !isProcessingTurn) {
        const timer = setTimeout(() => {
            handleNextTurn();
        }, 3500); 
        return () => clearTimeout(timer);
    }
  }, [state.status, state.turnCount, state.currentAct, autoPlay, isProcessingTurn]);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [state.transcript, state.status, isProcessingTurn]);

  const initializeDebate = () => {
    if (!setupTopic.trim()) return;
    const shuffled = [...PHILOSOPHERS].sort(() => 0.5 - Math.random());
    const pro = shuffled.slice(0, 4);
    const con = shuffled.slice(4, 8);

    setState({
      topic: setupTopic,
      status: DebateStatus.RUNNING,
      proTeam: pro,
      conTeam: con,
      currentAct: DebateAct.OPENING,
      transcript: [{
        id: 'system-start',
        role: MessageRole.SYSTEM,
        content: `辩论开始：各位哲学家请阐述核心观点。`,
        timestamp: Date.now()
      }],
      currentSpeakerIndex: 0,
      turnCount: 0
    });
  };

  const handleNextTurn = async () => {
    if (state.status !== DebateStatus.RUNNING || isProcessingTurn) return;
    setIsProcessingTurn(true);

    const totalTurn = state.turnCount;
    const currentAct = state.currentAct;

    // Transitions
    if (totalTurn === 8 && currentAct === DebateAct.OPENING) {
        setState(prev => ({
            ...prev,
            currentAct: DebateAct.CROSSFIRE_PRO,
            transcript: [...prev.transcript, { id: `sys-a2a-${Date.now()}`, role: MessageRole.SYSTEM, content: "第二幕：正方质询环节", timestamp: Date.now() }]
        }));
        setIsProcessingTurn(false); return;
    }
    if (totalTurn === 11 && currentAct === DebateAct.CROSSFIRE_PRO) {
        setState(prev => ({
            ...prev,
            currentAct: DebateAct.CROSSFIRE_CON,
            transcript: [...prev.transcript, { id: `sys-a2b-${Date.now()}`, role: MessageRole.SYSTEM, content: "第二幕：反方质询环节", timestamp: Date.now() }]
        }));
        setIsProcessingTurn(false); return;
    }
    if (totalTurn === 14 && currentAct === DebateAct.CROSSFIRE_CON) {
        setState(prev => ({
            ...prev,
            currentAct: DebateAct.CLOSING,
            transcript: [...prev.transcript, { id: `sys-a3-${Date.now()}`, role: MessageRole.SYSTEM, content: "第三幕：总结陈词", timestamp: Date.now() }]
        }));
        setIsProcessingTurn(false); return;
    }
    if (totalTurn === 18 && currentAct === DebateAct.CLOSING) {
        setState(prev => ({ ...prev, status: DebateStatus.JUDGING }));
        setIsProcessingTurn(false); setAutoPlay(false);
        performJudgment(); return;
    }

    let speaker: Philosopher | undefined;
    let side: 'PRO' | 'CON';
    let instruction = "";

    if (totalTurn < 8) {
        const teamIndex = Math.floor(totalTurn / 2);
        side = totalTurn % 2 === 0 ? 'PRO' : 'CON';
        speaker = side === 'PRO' ? state.proTeam[teamIndex] : state.conTeam[teamIndex];
        instruction = "仅陈述你基于自身哲学的核心观点。";
    } else if (totalTurn < 11) {
        side = 'PRO';
        speaker = state.proTeam[(totalTurn - 8) % 4];
        instruction = "针对反方观点，提出犀利质询。";
    } else if (totalTurn < 14) {
        side = 'CON';
        speaker = state.conTeam[(totalTurn - 11) % 4];
        instruction = "针对正方观点，提出犀利反击。";
    } else {
        const closeIdx = totalTurn - 14;
        side = closeIdx % 2 === 0 ? 'PRO' : 'CON';
        speaker = side === 'PRO' ? state.proTeam[closeIdx < 2 ? 0 : 3] : state.conTeam[closeIdx < 2 ? 0 : 3];
        instruction = "总结升华。";
    }

    if (!speaker) { setIsProcessingTurn(false); return; }
    setCurrentSpeakerId(speaker.id);

    const text = await generateDebateTurn(speaker, side!, {
        topic: state.topic, act: state.currentAct,
        proTeam: state.proTeam, conTeam: state.conTeam,
        transcript: state.transcript, instructionOverride: instruction
    });

    const newMsg: ChatMessage = {
        id: Date.now().toString(), role: MessageRole.AI,
        authorName: speaker.name, authorId: speaker.id,
        content: text, timestamp: Date.now()
    };

    setState(prev => ({ ...prev, transcript: [...prev.transcript, newMsg], turnCount: prev.turnCount + 1 }));
    setCurrentSpeakerId(null);
    setIsProcessingTurn(false);
  };

  const performJudgment = async () => {
      await new Promise(r => setTimeout(r, 1500));
      const result = await generateDebateJudgment(state.topic, state.transcript);
      setState(prev => ({ ...prev, status: DebateStatus.FINISHED, judgeResult: result }));
  };

  if (state.status === DebateStatus.SETUP) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-950 px-6 pt-24">
        <div className="flex-1">
            <h1 className="text-3xl font-bold mb-4 text-center">竞技场设置</h1>
            <p className="text-slate-500 text-center text-sm mb-12">设定一个值得深思的议题</p>
            
            <div className="space-y-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 focus-within:border-philosophy-highlight transition-colors">
                    <label className="text-xs text-slate-500 font-bold uppercase mb-2 block">辩论主题</label>
                    <textarea 
                        value={setupTopic}
                        onChange={e => setSetupTopic(e.target.value)}
                        placeholder="例如：人工智能是否能够拥有道德责任？"
                        className="w-full bg-transparent text-white text-lg focus:outline-none min-h-[120px] resize-none"
                    />
                </div>
                
                <button 
                    onClick={initializeDebate}
                    disabled={!setupTopic}
                    className="w-full h-14 bg-philosophy-accent hover:bg-orange-600 active:scale-95 text-white font-bold rounded-2xl shadow-lg transition disabled:opacity-50"
                >
                    召唤哲学家
                </button>
            </div>
        </div>
        <button onClick={onBack} className="pb-12 text-slate-500 text-sm">取消并返回</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-950 overflow-hidden">
        {/* Scoreboard Header */}
        <div className="bg-slate-900/80 backdrop-blur-md pt-12 pb-4 px-4 border-b border-slate-800 flex items-center justify-between sticky top-0 z-20">
            <button onClick={onBack} className="p-2 -ml-2 text-slate-400"><ChevronLeft /></button>
            
            <div className="flex-1 flex flex-col items-center px-4 overflow-hidden" onClick={() => setShowTeamDrawer(true)}>
                <div className="flex items-center gap-4 mb-1">
                    <div className="flex flex-col items-center">
                        <span className="text-[10px] text-blue-400 font-bold uppercase">正方</span>
                        <div className="w-8 h-1 bg-blue-500 rounded-full"></div>
                    </div>
                    <div className="text-xs font-serif font-bold truncate max-w-[120px] text-center">{state.topic}</div>
                    <div className="flex flex-col items-center">
                        <span className="text-[10px] text-red-400 font-bold uppercase">反方</span>
                        <div className="w-8 h-1 bg-red-500 rounded-full"></div>
                    </div>
                </div>
                <div className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{state.currentAct}</div>
            </div>

            <button onClick={() => setShowTeamDrawer(true)} className="p-2 -mr-2 text-philosophy-highlight"><Users size={20}/></button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar" ref={scrollRef}>
            {state.transcript.map(msg => {
                if (msg.role === MessageRole.SYSTEM) {
                    return (
                        <div key={msg.id} className="flex justify-center my-4">
                            <span className="bg-slate-800/50 text-slate-400 px-4 py-1.5 rounded-full text-[10px] font-bold border border-slate-800 tracking-wider">
                                {msg.content}
                            </span>
                        </div>
                    );
                }
                const isPro = state.proTeam.some(p => p.id === msg.authorId);
                const speaker = PHILOSOPHERS.find(p => p.id === msg.authorId);

                return (
                    <div key={msg.id} className={`flex ${isPro ? 'justify-start' : 'justify-end'} animate-fade-in`}>
                        <div className={`max-w-[88%] flex gap-3 ${isPro ? 'flex-row' : 'flex-row-reverse'}`}>
                            <div className="flex-shrink-0">
                                <img src={speaker?.avatarUrl} className={`w-10 h-10 rounded-xl object-cover grayscale border ${isPro ? 'border-blue-500/30' : 'border-red-500/30'}`} />
                            </div>
                            <div className={`flex flex-col ${isPro ? 'items-start' : 'items-end'}`}>
                                <span className={`text-[10px] font-bold mb-1 ${isPro ? 'text-blue-400' : 'text-red-400'}`}>{msg.authorName}</span>
                                <div className={`p-4 rounded-2xl-app shadow-sm border ${isPro ? 'bg-slate-900 border-slate-800 rounded-tl-none' : 'bg-stone-900 border-stone-800 rounded-tr-none'}`}>
                                    <p className="text-[13px] leading-relaxed text-slate-200">{msg.content}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
            
            {(isProcessingTurn || state.status === DebateStatus.JUDGING) && (
                <div className="flex items-center gap-2 justify-center text-philosophy-highlight py-4 animate-pulse">
                    <div className="w-1.5 h-1.5 bg-current rounded-full"></div>
                    <div className="w-1.5 h-1.5 bg-current rounded-full"></div>
                    <div className="w-1.5 h-1.5 bg-current rounded-full"></div>
                </div>
            )}
        </div>

        {/* Mobile Control Bar */}
        <div className="p-4 safe-bottom bg-slate-900/90 backdrop-blur-md border-t border-slate-800 flex items-center justify-between gap-3">
            {state.status === DebateStatus.RUNNING ? (
                <>
                    <button 
                        onClick={() => setAutoPlay(!autoPlay)}
                        className={`flex-1 h-12 rounded-2xl font-bold text-sm transition-colors flex items-center justify-center gap-2 ${autoPlay ? 'bg-red-900/30 text-red-200 border border-red-800' : 'bg-green-600 text-white shadow-lg shadow-green-900/20'}`}
                    >
                        {autoPlay ? <><Pause size={16} /> 暂停</> : <><Play size={16} /> 自动播放</>}
                    </button>
                    
                    <button 
                        onClick={handleNextTurn}
                        disabled={isProcessingTurn || autoPlay}
                        className="w-14 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-white disabled:opacity-30 active:bg-slate-700 transition-colors"
                    >
                        <FastForward size={20} />
                    </button>
                </>
            ) : state.status === DebateStatus.FINISHED ? (
                <button onClick={() => window.location.reload()} className="flex-1 h-12 bg-philosophy-accent rounded-2xl font-bold flex items-center justify-center gap-2">
                    <RotateCcw size={16} /> 开启新局
                </button>
            ) : (
                <div className="flex-1 text-center text-xs text-slate-500 py-3">正在得出裁决...</div>
            )}
        </div>

        {/* Team Drawer Modal */}
        {showTeamDrawer && (
            <div className="fixed inset-0 z-50 flex flex-col justify-end">
                <div className="absolute inset-0 bg-black/60" onClick={() => setShowTeamDrawer(false)}></div>
                <div className="relative bg-slate-900 rounded-t-3xl p-6 max-h-[70vh] overflow-y-auto animate-slide-up no-scrollbar">
                    <div className="w-12 h-1 bg-slate-700 rounded-full mx-auto mb-6"></div>
                    <h2 className="text-center font-bold text-lg mb-8 italic">辩手名单</h2>
                    
                    <div className="space-y-8">
                        <div>
                            <h3 className="text-blue-400 text-xs font-bold mb-4 uppercase flex items-center gap-2">
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div> 正方战队
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                {state.proTeam.map(p => (
                                    <div key={p.id} className="flex items-center gap-3 bg-slate-800/50 p-2 rounded-xl">
                                        <img src={p.avatarUrl} className="w-8 h-8 rounded-lg grayscale object-cover" />
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[11px] font-bold truncate">{p.name}</div>
                                            <div className="text-[8px] text-slate-500 truncate">{p.title}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-red-400 text-xs font-bold mb-4 uppercase flex items-center gap-2">
                                <div className="w-2 h-2 bg-red-500 rounded-full"></div> 反方战队
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                {state.conTeam.map(p => (
                                    <div key={p.id} className="flex items-center gap-3 bg-slate-800/50 p-2 rounded-xl">
                                        <img src={p.avatarUrl} className="w-8 h-8 rounded-lg grayscale object-cover" />
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[11px] font-bold truncate">{p.name}</div>
                                            <div className="text-[8px] text-slate-500 truncate">{p.title}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* Judgment Modal */}
        {state.status === DebateStatus.FINISHED && state.judgeResult && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-5 bg-black/80">
                <div className="bg-slate-900 border border-philosophy-highlight/30 rounded-3xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl no-scrollbar">
                    <div className="text-center mb-8">
                        <Gavel className="mx-auto text-philosophy-highlight mb-2" size={40} />
                        <h2 className="text-2xl font-serif font-bold text-white tracking-wide">裁决结果</h2>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-800">
                            <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">辩论综述</span>
                            <p className="text-xs leading-relaxed text-slate-300">{state.judgeResult.summary}</p>
                        </div>

                        <div className={`p-4 rounded-2xl border ${state.judgeResult.winner === 'PRO' ? 'bg-blue-900/20 border-blue-500/30' : state.judgeResult.winner === 'CON' ? 'bg-red-900/20 border-red-500/30' : 'bg-slate-800'}`}>
                            <div className="flex items-center gap-2 mb-2">
                                <Trophy size={16} className={state.judgeResult.winner === 'PRO' ? 'text-blue-400' : 'text-red-400'} />
                                <span className="font-bold text-sm">获胜方：{state.judgeResult.winner === 'PRO' ? '正方' : '反方'}</span>
                            </div>
                            <p className="text-xs text-slate-400">{state.judgeResult.winnerReason}</p>
                        </div>

                        <div className="p-4 rounded-2xl bg-amber-900/10 border border-amber-500/30">
                            <div className="flex items-center gap-2 mb-2">
                                <Trophy size={16} className="text-amber-500" />
                                <span className="font-bold text-sm">MVP：{state.judgeResult.mvp}</span>
                            </div>
                            <p className="text-xs text-slate-400">{state.judgeResult.mvpReason}</p>
                        </div>
                    </div>

                    <div className="mt-8 flex gap-3">
                        <button onClick={onBack} className="flex-1 h-12 rounded-2xl border border-slate-700 font-bold text-sm text-slate-400">返回</button>
                        <button onClick={() => window.location.reload()} className="flex-1 h-12 rounded-2xl bg-philosophy-accent font-bold text-sm text-white">重新开始</button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default DebateMode;