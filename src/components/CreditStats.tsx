import React from 'react';
import { UserProfile, HelpRequest } from '../types';
import { Sparkles, Calendar, HeartHandshake, ShieldAlert, CheckCircle2, RefreshCw } from 'lucide-react';

interface CreditStatsProps {
  currentProfile: UserProfile;
  requests: HelpRequest[];
}

export const CreditStats: React.FC<CreditStatsProps> = ({ currentProfile, requests }) => {
  // Calculate credits locked/reserved
  // Reserved credits are requests asked by currentProfile that are either "open" or "accepted"
  const reservedCredits = requests
    .filter(r => r.askerId === currentProfile.id && (r.status === 'open' || r.status === 'accepted'))
    .reduce((sum, r) => sum + r.creditCost, 0);

  const availableCredits = Math.max(0, currentProfile.credits - reservedCredits);
  
  // Calculate impact statistics
  const completedAsAsker = requests.filter(r => r.askerId === currentProfile.id && r.status === 'completed').length;
  const completedAsHelper = requests.filter(r => r.helperId === currentProfile.id && r.status === 'completed').length;
  const totalCompletedHours = requests
    .filter(r => (r.askerId === currentProfile.id || r.helperId === currentProfile.id) && r.status === 'completed')
    .reduce((sum, r) => sum + r.duration, 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      
      {/* Primary Credits Card */}
      <div className="relative overflow-hidden bg-radial from-slate-900 to-slate-950 text-white rounded-3xl p-6 shadow-xl border border-slate-850">
        {/* Ambient glow accent */}
        <div className="absolute right-0 top-0 -mr-6 -mt-6 w-36 h-36 bg-indigo-500 rounded-full blur-3xl opacity-35 pointer-events-none" />
        
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-indigo-200 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-indigo-300 animate-pulse" /> My Timebank Balance
            </span>
            <span className="bg-indigo-900/60 text-indigo-250 text-[10px] px-2 py-0.5 rounded-full font-semibold border border-indigo-700/50">
              1 credit = 30 mins help
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-extrabold tracking-tight font-mono text-indigo-100" id="total-credits-display">
              {currentProfile.credits.toFixed(1)}
            </span>
            <span className="text-slate-400 font-display text-sm">Credits</span>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
            <div>
              <p className="text-slate-400">Total Available Time</p>
              <p className="text-indigo-200 font-semibold font-display">
                {(currentProfile.credits * 0.5).toFixed(1)} hours of help
              </p>
            </div>
            <div className="text-right">
              <p className="text-slate-400">Trust Rating</p>
              <p className="text-amber-400 font-bold flex items-center gap-1 justify-end">
                ★ {currentProfile.rating} <span className="text-[10px] text-slate-500 font-normal">({currentProfile.completedHelps} tasks)</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Credit Escrow / Allocation Card */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <HeartHandshake className="h-4 w-4 text-emerald-500" /> Credit Allocation
            </span>
            {reservedCredits > 0 && (
              <span className="bg-amber-50 text-amber-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-amber-150 animate-pulse">
                Pending Escrow
              </span>
            )}
          </div>

          <div className="space-y-3.5 my-3">
            <div className="flex justify-between items-center bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
              <div>
                <p className="text-[11px] font-medium text-slate-500">Unreserved Available</p>
                <p className="text-xs text-slate-400">Ready to spend on requests</p>
              </div>
              <p className="font-mono font-bold text-sm text-slate-800">
                {availableCredits.toFixed(1)}c
              </p>
            </div>

            <div className="flex justify-between items-center bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
              <div>
                <p className="text-[11px] font-medium text-slate-500">Reserved in Escrow</p>
                <p className="text-xs text-slate-400">Locked in active requests</p>
              </div>
              <p className="font-mono font-bold text-sm text-amber-600">
                {reservedCredits.toFixed(1)}c
              </p>
            </div>
          </div>
        </div>

        <div className="text-[10px] text-slate-400 italic">
          *Your credits are held in escrow when you ask for help, and only transfer when you confirm.
        </div>
      </div>

      {/* Community Impact Statistics */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
        <div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-4">
            <CheckCircle2 className="h-4 w-4 text-indigo-500" /> My Exchange Impact
          </span>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-emerald-50/40 p-3 rounded-2xl border border-emerald-100/30">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block tracking-wider">Help Given</span>
              <span className="text-2xl font-extrabold text-slate-850 font-display">{completedAsHelper}</span>
              <span className="text-[10px] text-slate-500 block">times assisting others</span>
            </div>

            <div className="bg-indigo-50/40 p-3 rounded-2xl border border-indigo-100/30">
              <span className="text-[10px] uppercase font-bold text-indigo-700 block tracking-wider">Help Recd</span>
              <span className="text-2xl font-extrabold text-slate-850 font-display">{completedAsAsker}</span>
              <span className="text-[10px] text-slate-500 block">times supported</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-3 border-t border-slate-50 mt-3">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-[11px] text-slate-500 font-medium">
            Accumulated Exchange: <strong className="text-slate-800">{totalCompletedHours.toFixed(1)} hours</strong> mutual aid.
          </span>
        </div>
      </div>

    </div>
  );
};
