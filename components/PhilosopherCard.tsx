import React from 'react';
import { Philosopher } from '../types';

interface Props {
  philosopher: Philosopher;
  side?: 'PRO' | 'CON';
  isActive?: boolean;
  isWinner?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const PhilosopherCard: React.FC<Props> = ({ philosopher, side, isActive, size = 'md' }) => {
  const sideColor = side === 'PRO' ? 'border-l-4 border-blue-500' : side === 'CON' ? 'border-r-4 border-red-500' : 'border-gray-500';
  
  // Active state focuses on glow and scale, keeping the image style consistent for a "sketch" look
  const activeGlow = isActive 
    ? 'ring-2 ring-yellow-500 shadow-[0_0_20px_rgba(234,179,8,0.6)] scale-110 z-10 bg-slate-800' 
    : 'opacity-70 hover:opacity-100 hover:scale-105 bg-slate-900';
  
  const sizeClasses = size === 'sm' ? 'w-24 text-xs' : size === 'md' ? 'w-32 text-sm' : 'w-48 text-base';

  return (
    <div className={`relative flex flex-col items-center transition-all duration-300 ${sizeClasses} ${activeGlow} p-2 rounded-lg shadow-lg border border-slate-700`}>
      <div className={`relative w-full aspect-square mb-2 overflow-hidden rounded-sm ${sideColor} bg-slate-800`}>
        {/* 
            Apply CSS filters to unify different image sources (photos, busts, paintings) 
            into a cohesive "engraving/sketch" style like the Nietzsche line drawing:
            - grayscale: removes color mismatches
            - contrast: boosts lines and shadows
            - brightness: adjusts for dark paintings
        */}
        <img 
          src={philosopher.avatarUrl} 
          alt={philosopher.name} 
          className="object-cover w-full h-full filter grayscale contrast-125 brightness-110 sepia-[0.1]"
        />
        {side && (
           <div className={`absolute top-0 ${side === 'PRO' ? 'left-0 bg-blue-600' : 'right-0 bg-red-600'} text-white text-[10px] px-1 font-bold shadow-sm`}>
             {side}
           </div>
        )}
      </div>
      <h3 className="font-serif font-bold text-slate-100 text-center leading-tight">{philosopher.name}</h3>
      <p className="text-slate-500 text-[10px] text-center leading-tight mt-1 truncate w-full">{philosopher.title}</p>
      
      {isActive && (
        <div className="absolute -top-3 -right-3 bg-yellow-500 text-black text-[10px] px-2 py-0.5 rounded-full font-bold animate-bounce shadow-lg border border-yellow-600">
          发言中
        </div>
      )}
    </div>
  );
};

export default PhilosopherCard;