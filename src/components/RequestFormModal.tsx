import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from '../types';
import { CATEGORIES } from '../data';
import { X, HelpCircle, MapPin, Clock, BadgeAlert, Coins, Plus, Check } from 'lucide-react';

interface RequestFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfile: UserProfile;
  onSubmit: (title: string, description: string, category: string, location: string, duration: number) => void;
  reservedCredits: number;
}

export const RequestFormModal: React.FC<RequestFormModalProps> = ({
  isOpen,
  onClose,
  currentProfile,
  onSubmit,
  reservedCredits
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [location, setLocation] = useState('');
  const [duration, setDuration] = useState(1.0); // 1.0 hour by default

  const availableCredits = Math.max(0, currentProfile.credits - reservedCredits);
  const creditCost = duration * 2;
  const isOverBudget = creditCost > availableCredits;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !location || !category || isOverBudget) return;
    
    onSubmit(title, description, category, location, duration);
    
    // Reset form
    setTitle('');
    setDescription('');
    setCategory(CATEGORIES[0]);
    setLocation('');
    setDuration(1.0);
    onClose();
  };

  const handleQuickDuration = (hrs: number) => {
    setDuration(hrs);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden z-10 relative flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Plus className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-slate-900 text-lg leading-tight">Request Help</h3>
                  <p className="text-xs text-slate-500">Post a request to the neighborhood bulletin board</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-1.5 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form Scrollable Body */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              
              {/* Profile Bar Informational */}
              <div className="flex items-center justify-between text-xs bg-slate-50 border border-slate-100 p-3 rounded-2xl">
                <span className="text-slate-500 font-medium">Requesting as <strong className="text-slate-800">{currentProfile.name}</strong></span>
                <span className="font-mono text-slate-700">Available: <strong className="text-indigo-600">{availableCredits.toFixed(1)}c</strong></span>
              </div>

              {/* Help Title */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  What help do you need?
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Assembling kitchen cabinet or Reviewing cover letter"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={65}
                  className="w-full text-sm bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800"
                />
              </div>

              {/* Category and Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Category
                  </label>
                  <div className="max-h-32 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-1.5 flex flex-col gap-1">
                    {CATEGORIES.map((cat) => (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          category === cat
                            ? 'bg-indigo-600 text-white'
                            : 'text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" /> Neighborhood / Location
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Mission, Downtown, or Virtual"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    maxLength={35}
                    className="w-full text-sm bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800"
                  />
                </div>
              </div>

              {/* Duration picker */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" /> Duration of help needed
                  </label>
                  <span className="text-xs text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded-full">
                    Cost: {creditCost.toFixed(0)} Credits
                  </span>
                </div>

                {/* Tactile Range Slider */}
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-500">DurationSlider</span>
                    <span className="text-lg font-bold text-slate-800 font-mono">
                      {duration.toFixed(1)} {duration === 1.5 || duration === 0.5 || duration > 1 ? 'Hours' : 'Hour'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="4.0"
                    step="0.5"
                    value={duration}
                    onChange={(e) => setDuration(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg outline-none"
                  />
                  
                  {/* Quick Preset Chips */}
                  <div className="flex gap-1.5 mt-3 justify-between">
                    {[0.5, 1.0, 1.5, 2.0, 3.0, 4.0].map((val) => (
                      <button
                        type="button"
                        key={val}
                        onClick={() => handleQuickDuration(val)}
                        className={`px-2 py-1.5 rounded-xl text-[11px] font-bold font-mono transition-colors ${
                          duration === val 
                            ? 'bg-indigo-600 text-white shadow-xs' 
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {val === 0.5 ? '30m' : `${val}h`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Budget Warning Box */}
              {isOverBudget && (
                <div className="bg-rose-50 border border-rose-100/80 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-rose-800 animate-pulse">
                  <BadgeAlert className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-semibold block">Insufficient available credits!</strong>
                    <span>
                      This {duration} hour task costs {creditCost} credits. You currently have {availableCredits.toFixed(1)} available credits (excluding credits locked in open requests). Please shorten length or close other open requests!
                    </span>
                  </div>
                </div>
              )}

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Detailed help description
                </label>
                <textarea
                  required
                  placeholder="Describe the problem, tools needed, and what the helper will be doing..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full text-sm bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800 leading-relaxed break-words [overflow-wrap:anywhere] [hyphens:auto]"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isOverBudget || !title.trim() || !description.trim() || !location.trim()}
                  className={`px-5 py-2 text-sm font-semibold rounded-xl flex items-center gap-1.5 transition-all shadow-md ${
                    isOverBudget || !title.trim() || !description.trim() || !location.trim()
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:scale-[1.02] active:scale-[0.98]'
                  }`}
                >
                  <Coins className="h-4 w-4" /> Post Help Request ({creditCost}c)
                </button>
              </div>

            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
