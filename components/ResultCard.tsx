import React, { useState } from 'react';
import { GenerationResult } from '../types';
import { ArrowDownTrayIcon, ArrowPathIcon, SparklesIcon, ClipboardDocumentIcon, CheckIcon } from '@heroicons/react/24/outline';

interface ResultCardProps {
  result: GenerationResult;
  onReset: () => void;
  onRegenerate: () => void;
}

const ResultCard: React.FC<ResultCardProps> = ({ result, onReset, onRegenerate }) => {
  const [copied, setCopied] = useState(false);
  
  const downloadImage = () => {
    const link = document.createElement('a');
    link.href = result.imageUrl;
    link.download = `luvday-birthday.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyCaption = async () => {
    try {
      await navigator.clipboard.writeText(result.caption);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      setCopied(false);
    }
  };

  return (
    <div className="bg-dark-glass backdrop-blur-2xl p-6 md:p-8 rounded-[2rem] shadow-2xl border border-white/10 w-full max-w-2xl mx-auto animate-[fade-in_0.6s_ease-out]">
      
      <div className="text-center mb-8">
        <h2 className="font-display text-4xl text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-white to-accent-300 mb-3 drop-shadow-lg">
          It's Luvday!
        </h2>
        <div className="h-1 w-20 bg-gradient-to-r from-transparent via-accent-500 to-transparent mx-auto rounded-full"></div>
      </div>

      <div className="bg-black/50 rounded-2xl overflow-hidden shadow-2xl border border-white/10 relative group mb-8">
         <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10"></div>
         <img 
          src={result.imageUrl} 
          alt="Funny Generated Birthday" 
          className="w-full h-auto object-contain max-h-[600px]"
        />
      </div>

      <div className="bg-gradient-to-r from-brand-900/30 to-accent-900/30 p-6 rounded-2xl border border-white/5 mb-8 relative overflow-hidden group/caption">
        <div className="absolute top-0 left-0 w-1 h-full bg-accent-500"></div>
        <p className="font-sans text-xl text-white text-center leading-relaxed font-medium tracking-wide drop-shadow-md pr-8">
          "{result.caption}"
        </p>
        <button
          onClick={copyCaption}
          title="Copy Caption"
          className="mt-3 mx-auto flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-brand-200 hover:text-white transition-all font-semibold"
        >
          {copied ? (
            <>
              <CheckIcon className="w-4 h-4 text-green-400" />
              <span className="text-green-300">Copied to clipboard!</span>
            </>
          ) : (
            <>
              <ClipboardDocumentIcon className="w-4 h-4" />
              <span>Copy Caption</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Start Over */}
        <button
          onClick={onReset}
          className="flex items-center justify-center gap-2 px-4 py-4 rounded-xl border border-white/10 font-bold text-brand-200 hover:bg-white/5 hover:text-white hover:border-white/20 transition-all order-3 md:order-1"
        >
          <ArrowPathIcon className="w-5 h-5" />
          <span className="md:hidden lg:inline">Start Over</span>
          <span className="hidden md:inline lg:hidden">Reset</span>
        </button>

        {/* Regenerate */}
        <button
          onClick={onRegenerate}
          className="flex items-center justify-center gap-2 px-4 py-4 rounded-xl bg-white/10 text-white font-bold hover:bg-white/20 border border-white/10 hover:border-brand-400/50 transition-all order-1 md:order-2"
        >
          <SparklesIcon className="w-5 h-5 text-yellow-300" />
          Regenerate
        </button>

        {/* Download */}
        <button
          onClick={downloadImage}
          className="flex items-center justify-center gap-2 px-4 py-4 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 text-white font-bold shadow-lg hover:shadow-[0_0_20px_rgba(217,70,239,0.4)] hover:scale-[1.02] transition-all border border-white/10 order-2 md:order-3"
        >
          <ArrowDownTrayIcon className="w-5 h-5" />
          Download
        </button>
      </div>
    </div>
  );
};

export default ResultCard;