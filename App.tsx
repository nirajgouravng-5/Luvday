import React, { useState } from 'react';
import { AppState, BirthdayForm, GenerationResult, VibeType } from './types';
import { generateBirthdayCaption, generateEditedImage } from './services/geminiService';
import { fileToBase64, addCaptionAndWatermark } from './utils/imageProcessing';
import InputForm from './components/InputForm';
import ResultCard from './components/ResultCard';
import Loader from './components/Loader';
import { HeartIcon } from '@heroicons/react/24/solid';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [form, setForm] = useState<BirthdayForm>({
    name: '',
    age: '',
    relation: '',
    vibe: VibeType.ROAST,
    imageFile: null,
    additionalInfo: ''
  });
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleCreate = async () => {
    if (!form.imageFile) return;

    try {
      setErrorMsg('');
      setAppState(AppState.GENERATING_CAPTION);

      // 1. Generate Caption
      const caption = await generateBirthdayCaption(form.name, form.age, form.relation, form.vibe, form.additionalInfo);
      
      setAppState(AppState.GENERATING_IMAGE);
      
      // 2. Process Image
      const base64Original = await fileToBase64(form.imageFile);
      const { imageUrl: editedImageBase64, isAiEdited } = await generateEditedImage(base64Original, caption, form.vibe);

      setAppState(AppState.PROCESSING_WATERMARK);

      // 3. Add Caption Overlay & Watermark (and festive confetti sparkles if photo was not edited by AI)
      const finalImage = await addCaptionAndWatermark(editedImageBase64, caption, "Luvday", !isAiEdited);

      setResult({
        caption,
        imageUrl: finalImage,
        originalGeneratedImage: editedImageBase64,
        isAiEdited,
      });

      setAppState(AppState.COMPLETED);

    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || "Something went wrong. The AI might be having a nap. Try again!");
      setAppState(AppState.ERROR);
    }
  };

  const resetApp = () => {
    setAppState(AppState.IDLE);
    setForm({
      name: '',
      age: '',
      relation: '',
      vibe: VibeType.ROAST,
      imageFile: null,
      additionalInfo: ''
    });
    setResult(null);
  };

  return (
    <div className="min-h-screen text-gray-100 font-sans selection:bg-brand-500 selection:text-white pb-20 flex flex-col">
      
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-dark-bg/70 border-b border-white/5">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity group" onClick={resetApp} role="button">
            <div className="relative">
              <HeartIcon className="w-8 h-8 text-brand-500 group-hover:scale-110 transition-transform" />
              <HeartIcon className="w-8 h-8 text-accent-500 absolute top-0 left-0 animate-pulse opacity-50 blur-sm" />
            </div>
            <h1 className="text-3xl font-display text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-white to-accent-300 tracking-tight drop-shadow-sm">Luvday</h1>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
             <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
             <span className="text-xs font-bold text-brand-200 uppercase tracking-widest">AI Birthday Prankster</span>
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 py-12 flex flex-col items-center justify-center min-h-[600px]">
        
        {appState === AppState.IDLE && (
           <InputForm 
             form={form} 
             setForm={setForm} 
             onSubmit={handleCreate} 
             isProcessing={false} 
           />
        )}

        {appState === AppState.ERROR && (
           <div className="text-center max-w-md bg-dark-glass backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-red-500/30 animate-[fade-in_0.3s]">
             <div className="text-6xl mb-6 animate-bounce">😵</div>
             <h3 className="text-2xl font-bold text-red-400 mb-2">Oops!</h3>
             <p className="text-gray-300 mb-8 leading-relaxed">{errorMsg}</p>
             <button 
               onClick={() => setAppState(AppState.IDLE)}
               className="bg-gradient-to-r from-red-600 to-orange-600 text-white px-8 py-3 rounded-full font-bold hover:shadow-lg hover:shadow-red-500/20 transition-all"
             >
               Try Again
             </button>
           </div>
        )}

        {(appState === AppState.GENERATING_CAPTION || 
          appState === AppState.GENERATING_IMAGE || 
          appState === AppState.PROCESSING_WATERMARK) && (
          <Loader state={appState} />
        )}

        {appState === AppState.COMPLETED && result && (
          <ResultCard 
            result={result} 
            onReset={resetApp} 
            onRegenerate={handleCreate}
          />
        )}

      </main>

      <footer className="py-6 text-center text-brand-300/40 text-sm bg-gradient-to-t from-dark-bg to-transparent">
        <p>Made with Luvday</p>
      </footer>

    </div>
  );
};

export default App;