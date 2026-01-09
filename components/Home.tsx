import React from 'react';
import { MessageCircle, Users, Brain, ChevronRight, Zap } from 'lucide-react';
import { AppMode } from '../types';

interface Props {
  onModeSelect: (mode: AppMode) => void;
}

const Home: React.FC<Props> = ({ onModeSelect }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
        {/* Header */}
        <div className="pt-12 pb-8 px-6 bg-gradient-to-b from-slate-900 to-slate-950">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-philosophy-accent rounded-lg">
                    <Brain size={24} className="text-white" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight">毒舌哲学家</h1>
            </div>
            <p className="text-slate-400 text-sm font-light">探索思想的终极边界</p>
        </div>

        {/* Main Content */}
        <div className="flex-1 px-5 space-y-6 -mt-4">
            {/* Banner Section */}
            <div className="bg-gradient-to-br from-amber-600 to-orange-700 p-6 rounded-3xl shadow-xl shadow-orange-900/20 relative overflow-hidden">
                <div className="relative z-10">
                    <div className="flex items-center gap-2 text-orange-200 mb-1">
                        <Zap size={14} fill="currentColor" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">每日精选</span>
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2">“上帝已死，<br/>我们要如何生存？”</h2>
                    <p className="text-orange-100/80 text-xs italic">—— 弗里德里希·尼采</p>
                </div>
                <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Brain size={120} />
                </div>
            </div>

            {/* Entry Cards */}
            <div className="grid grid-cols-1 gap-4 pb-12">
                <button 
                    onClick={() => onModeSelect(AppMode.CHAT_1V1)}
                    className="flex items-center gap-4 bg-slate-900/50 border border-slate-800 p-5 rounded-2xl active:scale-95 transition-transform"
                >
                    <div className="w-12 h-12 flex items-center justify-center bg-blue-500/20 text-blue-400 rounded-xl">
                        <MessageCircle size={28} />
                    </div>
                    <div className="flex-1 text-left">
                        <h3 className="text-lg font-bold">1v1 灵魂镜像</h3>
                        <p className="text-slate-500 text-xs">接受苏格拉底式的严厉拷问</p>
                    </div>
                    <ChevronRight size={20} className="text-slate-600" />
                </button>

                <button 
                    onClick={() => onModeSelect(AppMode.DEBATE_ARENA)}
                    className="flex items-center gap-4 bg-slate-900/50 border border-slate-800 p-5 rounded-2xl active:scale-95 transition-transform"
                >
                    <div className="w-12 h-12 flex items-center justify-center bg-red-500/20 text-red-400 rounded-xl">
                        <Users size={28} />
                    </div>
                    <div className="flex-1 text-left">
                        <h3 className="text-lg font-bold">4v4 巅峰辩论</h3>
                        <p className="text-slate-500 text-xs">观摩历史巨匠的思想交锋</p>
                    </div>
                    <ChevronRight size={20} className="text-slate-600" />
                </button>
            </div>
        </div>

        {/* Mini-app style bottom footer */}
        <div className="py-6 text-center">
            <p className="text-slate-700 text-[10px] uppercase tracking-widest font-bold">Powered by Gemini 2.5 Flash</p>
        </div>
    </div>
  );
};

export default Home;