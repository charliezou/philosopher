import React, { useState } from 'react';
import Home from './components/Home';
import ChatMode from './components/ChatMode';
import DebateMode from './components/DebateMode';
import { AppMode } from './types';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.HOME);

  const renderMode = () => {
    switch (mode) {
      case AppMode.CHAT_1V1:
        return <ChatMode onBack={() => setMode(AppMode.HOME)} />;
      case AppMode.DEBATE_ARENA:
        return <DebateMode onBack={() => setMode(AppMode.HOME)} />;
      case AppMode.HOME:
      default:
        return <Home onModeSelect={setMode} />;
    }
  };

  return (
    <div className="bg-slate-900 min-h-screen text-slate-200 selection:bg-philosophy-highlight selection:text-black">
      {renderMode()}
    </div>
  );
};

export default App;