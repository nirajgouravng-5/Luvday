import React from 'react';
import { AppState } from '../types';

interface LoaderProps {
  state: AppState;
}

const Loader: React.FC<LoaderProps> = ({ state }) => {
  const messages = {
    [AppState.GENERATING_CAPTION]: "Cooking up a spicy caption...",
    [AppState.GENERATING_IMAGE]: "AI is painting the chaos...",
    [AppState.PROCESSING_WATERMARK]: "Signing the masterpiece...",
    [AppState.IDLE]: "Waiting...",
    [AppState.COMPLETED]: "Done!",
    [AppState.ERROR]: "Oops!",
  };

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center animate-float">
      <div className="relative w-32 h-32 mb-8">
        <div className="absolute inset-0 bg-brand-500 rounded-full animate-ping opacity-20 blur-md"></div>
        <div className="absolute inset-2 bg-accent-500 rounded-full animate-pulse opacity-20 blur-md delay-75"></div>
        <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-6xl animate-bounce-slow filter drop-shadow-[0_0_15px_rgba(139,92,246,0.8)]">
              🎂
            </div>
        </div>
        {/* Orbital rings */}
        <div className="absolute inset-0 border-2 border-brand-500/30 rounded-full animate-spin-slow w-full h-full border-t-transparent border-l-transparent"></div>
        <div className="absolute inset-[-10px] border border-accent-500/20 rounded-full animate-spin-reverse-slow w-[calc(100%+20px)] h-[calc(100%+20px)] border-b-transparent border-r-transparent"></div>
      </div>
      <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-brand-200 to-accent-200 animate-pulse tracking-wide font-display">
        {messages[state] || "Loading..."}
      </h3>
    </div>
  );
};

export default Loader;