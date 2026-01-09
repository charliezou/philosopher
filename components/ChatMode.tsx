import React, { useState, useRef, useEffect } from 'react';
import { Send, ChevronLeft, Sparkles } from 'lucide-react';
import { ChatMessage, MessageRole } from '../types';
import { sendMessage1v1 } from '../services/geminiService';
import TypewriterText from './TypewriterText';

interface Props {
  onBack: () => void;
}

const ChatMode: React.FC<Props> = ({ onBack }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: MessageRole.AI,
      content: "我是你的镜子。在这里，虚伪毫无容身之地。说吧，你想直面哪部分的自己？",
      timestamp: Date.now(),
      emotionAnalysis: "洞察开启"
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const response = await sendMessage1v1(messages, input);

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: MessageRole.AI,
      content: response.text,
      timestamp: Date.now(),
      emotionAnalysis: response.analysis
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-screen bg-slate-950 overflow-hidden">
      {/* Mini-app style Header */}
      <header className="fixed top-0 left-0 right-0 z-30 pt-12 pb-4 px-4 bg-slate-950/80 backdrop-blur-md border-b border-slate-900 flex items-center">
        <button onClick={onBack} className="p-2 -ml-2 text-slate-400">
          <ChevronLeft />
        </button>
        <div className="flex-1 text-center pr-8">
          <h1 className="text-sm font-bold tracking-widest text-slate-300 uppercase">灵魂镜像</h1>
          <div className="flex justify-center items-center gap-1 text-[9px] text-philosophy-highlight font-bold uppercase tracking-tighter">
            <Sparkles size={10} fill="currentColor" />
            <span>AI 分析中</span>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto px-4 pt-28 pb-32 no-scrollbar space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === MessageRole.USER ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] flex flex-col ${msg.role === MessageRole.USER ? 'items-end' : 'items-start'}`}>
              
              <div className={`p-4 rounded-2xl-app shadow-sm ${
                msg.role === MessageRole.USER 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none'
              }`}>
                <div className="text-[14px] leading-relaxed">
                  {msg.role === MessageRole.AI ? (
                    <TypewriterText text={msg.content} speed={15} />
                  ) : (
                    msg.content
                  )}
                </div>
              </div>

              {msg.role === MessageRole.AI && msg.emotionAnalysis && (
                <div className="mt-2 flex items-center gap-1.5 px-3 py-1 bg-slate-900/50 rounded-full border border-slate-800">
                   <div className="w-1 h-1 bg-philosophy-accent rounded-full animate-pulse"></div>
                   <span className="text-[10px] text-slate-500 italic truncate max-w-[200px]">{msg.emotionAnalysis}</span>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
           <div className="flex justify-start">
             <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl-app rounded-tl-none">
               <div className="flex gap-1.5">
                  <div className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce delay-75"></div>
                  <div className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce delay-150"></div>
               </div>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Fixed Bottom Input Area */}
      <div className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-xl border-t border-slate-800 px-4 pt-3 pb-8 safe-bottom">
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="有什么想要审视的？"
            className="flex-1 h-12 bg-slate-800 text-white border-none rounded-2xl px-5 text-sm focus:ring-1 focus:ring-philosophy-highlight transition-all"
            disabled={isLoading}
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="w-12 h-12 flex items-center justify-center bg-philosophy-accent text-white rounded-2xl active:scale-90 disabled:opacity-30 transition-all"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatMode;