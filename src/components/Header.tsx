import React from 'react';
import { UserProfile } from '../types';
import { Users, Coins, HelpCircle, Star, Sparkles } from 'lucide-react';

interface HeaderProps {
  currentProfile: UserProfile;
  profiles: UserProfile[];
  onSelectProfile: (id: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentProfile,
  profiles,
  onSelectProfile
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-indigo-600 to-indigo-500 rounded-2xl text-white shadow-md shadow-indigo-100 flex items-center justify-center">
              <Coins className="h-6 w-6" id="brand-logo-icon" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-extrabold text-2xl tracking-tight text-slate-900 bg-linear-to-r from-slate-900 via-indigo-950 to-indigo-900 bg-clip-text text-transparent">
                  TimeBank
                </span>
                <span className="bg-indigo-50 text-indigo-700 text-xs px-2 py-0.5 rounded-full font-semibold border border-indigo-100 uppercase tracking-wider">
                  Exchange
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Mutual Aid & Timebanking Network • Half-hour = 1 Credit
              </p>
            </div>
          </div>

          {/* Tester Walkthrough & Switcher Info */}
          <div className="flex-1 max-w-md hidden lg:block bg-indigo-50/50 border border-indigo-100 rounded-xl px-3 py-2 text-xs text-slate-600">
            <span className="font-semibold text-indigo-800 flex items-center gap-1.5 mb-0.5">
              <Sparkles className="h-3.5 w-3.5" /> Simulation Sandbox Active
            </span>
            <span>
              Switch profiles to simulate other members accepting requests, then switch back to confirm help received!
            </span>
          </div>

          {/* Profile Switcher Dropdown & Display */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:inline-block">
              Posting as:
            </span>
            <div className="relative group/switcher">
              <div className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-fult rounded-2xl pl-2.5 pr-4 py-1.5 transition-colors cursor-pointer">
                <div className={`h-8 w-8 rounded-full ${currentProfile.avatarColor} font-display font-bold text-sm tracking-wide flex items-center justify-center shadow-xs`}>
                  {currentProfile.initials}
                </div>
                <div className="text-left">
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-semibold text-slate-800 block leading-tight">
                      {currentProfile.name}
                    </span>
                    <span className="text-amber-500 text-xs flex items-center font-medium">
                      ★{currentProfile.rating}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 leading-none">
                    {currentProfile.credits.toFixed(1)} Credits Available
                  </span>
                </div>
              </div>

              {/* Hover Dropdown / Menu */}
              <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 py-3 hidden group-hover/switcher:block hover:block z-50 animate-in fade-in-80 slide-in-from-top-3 duration-200">
                <div className="px-4 py-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Switch Active Member Profile
                  </span>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Toggle context to act as a different community member.
                  </p>
                </div>
                <div className="max-h-72 overflow-y-auto py-1">
                  {profiles.map((profile) => (
                    <button
                      key={profile.id}
                      onClick={() => onSelectProfile(profile.id)}
                      className={`w-full text-left px-4 py-2.5 flex items-start gap-3 hover:bg-slate-50 transition-colors ${
                        profile.id === currentProfile.id ? 'bg-indigo-50/40 border-l-4 border-indigo-600' : 'border-l-4 border-transparent'
                      }`}
                    >
                      <div className={`h-9 w-9 rounded-full shrink-0 ${profile.avatarColor} font-display font-medium text-xs flex items-center justify-center shadow-xs`}>
                        {profile.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-semibold ${profile.id === currentProfile.id ? 'text-indigo-900 font-bold' : 'text-slate-700'}`}>
                            {profile.name}
                          </span>
                          <span className="text-xs font-mono font-medium text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                            {profile.credits.toFixed(1)}c
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 truncate-3-lines mt-0.5 leading-snug line-clamp-2">
                          {profile.bio}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
};
