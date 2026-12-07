import React from 'react';
import { BirthdayForm, VibeType } from '../types';
import { PhotoIcon, SparklesIcon } from '@heroicons/react/24/solid';

interface InputFormProps {
  form: BirthdayForm;
  setForm: React.Dispatch<React.SetStateAction<BirthdayForm>>;
  onSubmit: () => void;
  isProcessing: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ form, setForm, onSubmit, isProcessing }) => {
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setForm(prev => ({ ...prev, imageFile: e.target.files![0] }));
    }
  };

  const isValid = form.name && form.relation && form.imageFile;

  return (
    <div className="bg-dark-glass backdrop-blur-2xl p-8 md:p-10 rounded-[2rem] shadow-2xl border border-white/10 w-full max-w-xl mx-auto relative overflow-hidden group">
      {/* Decorative gradient blob behind */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand-600/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-500/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>

      <div className="relative z-10">
        <h2 className="text-3xl font-display text-center mb-8">
          <span className="bg-clip-text text-transparent bg-gradient-to-br from-white via-brand-100 to-brand-200 drop-shadow-sm">
            Create a Luvday
          </span>
        </h2>
        
        <div className="space-y-6">
          {/* Name and Age Row */}
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-bold text-brand-300 mb-2 tracking-widest uppercase ml-1">Who is it for?</label>
              <input
                type="text"
                placeholder="e.g. Sarah"
                value={form.name}
                onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-5 py-4 rounded-2xl bg-black/30 border border-white/5 text-white placeholder-brand-300/30 focus:border-brand-500 focus:bg-black/50 focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all"
                disabled={isProcessing}
              />
            </div>
            <div className="col-span-1">
              <label className="block text-xs font-bold text-brand-300 mb-2 tracking-widest uppercase ml-1">Age <span className="text-brand-300/40 font-normal text-[10px]">(Optional)</span></label>
              <input
                type="text"
                placeholder="e.g. 25"
                value={form.age || ''}
                onChange={(e) => setForm(prev => ({ ...prev, age: e.target.value }))}
                className="w-full px-5 py-4 rounded-2xl bg-black/30 border border-white/5 text-white placeholder-brand-300/30 focus:border-brand-500 focus:bg-black/50 focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all text-center"
                disabled={isProcessing}
              />
            </div>
          </div>

          {/* Relation */}
          <div>
            <label className="block text-xs font-bold text-brand-300 mb-2 tracking-widest uppercase ml-1">Relationship</label>
            <input
              type="text"
              placeholder="e.g. Best friend, Annoying coworker"
              value={form.relation}
              onChange={(e) => setForm(prev => ({ ...prev, relation: e.target.value }))}
              className="w-full px-5 py-4 rounded-2xl bg-black/30 border border-white/5 text-white placeholder-brand-300/30 focus:border-brand-500 focus:bg-black/50 focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all"
              disabled={isProcessing}
            />
          </div>

          {/* Additional Info */}
          <div>
             <label className="block text-xs font-bold text-brand-300 mb-2 tracking-widest uppercase ml-1">
               Anything specific to mention? <span className="text-brand-300/40 font-normal ml-1">(Optional)</span>
             </label>
             <textarea
               placeholder="e.g. Loves cats, always late, just turned 30..."
               value={form.additionalInfo || ''}
               onChange={(e) => setForm(prev => ({ ...prev, additionalInfo: e.target.value }))}
               className="w-full px-5 py-4 rounded-2xl bg-black/30 border border-white/5 text-white placeholder-brand-300/30 focus:border-brand-500 focus:bg-black/50 focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all resize-none h-24"
               disabled={isProcessing}
             />
          </div>

          {/* Vibe Selector */}
          <div>
            <label className="block text-xs font-bold text-brand-300 mb-3 tracking-widest uppercase ml-1">Choose the Vibe</label>
            <div className="grid grid-cols-2 gap-3">
              {Object.values(VibeType).map((vibe) => (
                <button
                  key={vibe}
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, vibe }))}
                  disabled={isProcessing}
                  className={`py-3 px-4 rounded-xl text-sm font-semibold transition-all relative overflow-hidden group/btn ${
                    form.vibe === vibe
                      ? 'text-white shadow-[0_0_20px_rgba(139,92,246,0.3)] border border-brand-400/50'
                      : 'bg-white/5 border border-transparent text-gray-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {form.vibe === vibe && (
                    <div className="absolute inset-0 bg-gradient-to-r from-brand-600 to-accent-600 opacity-100 z-0"></div>
                  )}
                  <span className="relative z-10">{vibe}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-xs font-bold text-brand-300 mb-2 tracking-widest uppercase ml-1">Upload their Photo</label>
            <div className="relative group">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={isProcessing}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20 disabled:cursor-not-allowed"
              />
              <div className={`relative z-10 flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-2xl transition-all duration-300 ${
                form.imageFile 
                  ? 'border-accent-500/50 bg-accent-900/10 text-white' 
                  : 'border-brand-700/50 bg-black/20 text-gray-400 group-hover:border-brand-500 group-hover:bg-black/30 group-hover:text-white'
              }`}>
                {form.imageFile ? (
                  <div className="flex items-center gap-3 text-accent-200">
                    <PhotoIcon className="w-6 h-6" />
                    <span className="font-medium truncate max-w-[200px]">{form.imageFile.name}</span>
                  </div>
                ) : (
                  <>
                    <PhotoIcon className="w-8 h-8 mb-2 opacity-50 group-hover:scale-110 transition-transform duration-300" />
                    <span className="text-xs font-bold tracking-widest uppercase">Click or Drop Image</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={onSubmit}
            disabled={!isValid || isProcessing}
            className={`w-full py-4 rounded-2xl font-bold text-lg shadow-xl flex items-center justify-center gap-2 mt-4 transition-all relative overflow-hidden ${
              !isValid || isProcessing
                ? 'bg-gray-800/50 text-gray-500 cursor-not-allowed border border-white/5'
                : 'text-white hover:shadow-[0_0_25px_rgba(139,92,246,0.5)] hover:scale-[1.01] active:scale-[0.98] border border-white/10 group/submit'
            }`}
          >
            {(!isValid || isProcessing) ? null : (
               <div className="absolute inset-0 bg-gradient-to-r from-brand-600 via-brand-500 to-accent-500 group-hover:submit:animate-gradient-x"></div>
            )}
            
            <span className="relative z-10 flex items-center gap-2">
              {isProcessing ? (
                <span className="animate-pulse text-brand-100">Generating Magic...</span>
              ) : (
                <>
                  <SparklesIcon className={`w-5 h-5 ${!isValid ? 'text-gray-600' : 'text-yellow-200'}`} />
                  Generate Luvday
                </>
              )}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default InputForm;