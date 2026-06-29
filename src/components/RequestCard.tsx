import React from 'react';
import { HelpRequest, UserProfile } from '../types';
import { 
  Clock, MapPin, User, BadgeAlert, CornerDownRight, CheckCircle2, 
  XSquare, HelpCircle, ArrowRight, CornerRightUp, Play, Zap, ShieldAlert 
} from 'lucide-react';

interface RequestCardProps {
  request: HelpRequest;
  currentProfile: UserProfile;
  onAccept: (requestId: string) => void;
  onCancelOffer: (requestId: string) => void;
  onCancelRequest: (requestId: string) => void;
  onConfirmSuccess: (requestId: string) => void;
  onConfirmFailure: (requestId: string) => void;
}

export const RequestCard: React.FC<RequestCardProps> = ({
  request,
  currentProfile,
  onAccept,
  onCancelOffer,
  onCancelRequest,
  onConfirmSuccess,
  onConfirmFailure
}) => {
  const isMyRequest = request.askerId === currentProfile.id;
  const isAcceptedByMe = request.helperId === currentProfile.id;

  // Visual classes based on status
  let cardClass = "bg-white border hover:shadow-md transition-all rounded-3xl p-5 relative overflow-hidden ";
  let statusBadgeColor = "";
  
  if (request.status === 'open') {
    cardClass += "border-slate-200";
    statusBadgeColor = "bg-emerald-50 text-emerald-700 border-emerald-100";
  } else if (request.status === 'accepted') {
    cardClass += "border-indigo-100 bg-indigo-50/10 shadow-xs ring-1 ring-indigo-500/15";
    statusBadgeColor = "bg-indigo-100 text-indigo-800 border-indigo-200 animate-pulse";
  } else if (request.status === 'completed') {
    cardClass += "border-slate-100 bg-slate-50/40 opacity-90";
    statusBadgeColor = "bg-slate-100 text-slate-500 border-slate-200";
  } else if (request.status === 'cancelled') {
    cardClass += "border-slate-200 bg-slate-50/20 opacity-60";
    statusBadgeColor = "bg-rose-50 text-rose-600 border-rose-100";
  }

  // Get category-specific icons on-the-fly or fallback
  const getCategoryTheme = (cat: string) => {
    switch (cat) {
      case 'Strength & Moving': return { bg: 'bg-amber-50 text-amber-700', border: 'border-amber-100' };
      case 'Languages & Lessons': return { bg: 'bg-purple-50 text-purple-700', border: 'border-purple-100' };
      case 'DIY & Assembly': return { bg: 'bg-sky-50 text-sky-700', border: 'border-sky-100' };
      case 'Repairs & Mechanics': return { bg: 'bg-blue-50 text-blue-700', border: 'border-blue-100' };
      case 'Tech & Digital': return { bg: 'bg-indigo-50 text-indigo-700', border: 'border-indigo-100' };
      case 'Gardening & Outdoors': return { bg: 'bg-emerald-50 text-emerald-700', border: 'border-emerald-100' };
      case 'Kitchen & Cooking': return { bg: 'bg-rose-50 text-rose-700', border: 'border-rose-100' };
      default: return { bg: 'bg-slate-50 text-slate-700', border: 'border-slate-100' };
    }
  };

  const catTheme = getCategoryTheme(request.category);

  return (
    <div className={cardClass} id={`req-card-${request.id}`}>
      
      {/* Top Banner Status Info */}
      <div className="flex items-center justify-between gap-2 mb-3.5 flex-wrap">
        <div className="flex items-center gap-2">
          {/* Category Badge */}
          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${catTheme.bg} ${catTheme.border}`}>
            {request.category}
          </span>
          <span className="text-xs text-slate-400 font-medium">
            {request.createdAt}
          </span>
        </div>

        {/* Status Badge */}
        <span className={`text-[10px] uppercase font-extrabold tracking-wider px-2.5 py-0.5 rounded-full border ${statusBadgeColor}`}>
          {request.status === 'open' && '● Open Help Post'}
          {request.status === 'accepted' && '⚙ In Progress'}
          {request.status === 'completed' && '✓ Exchanged'}
          {request.status === 'cancelled' && '✕ Cancelled'}
        </span>
      </div>

      {/* Main Title & Description */}
      <div>
        <h4 className="font-display font-bold text-slate-800 text-base leading-tight mb-2 select-all hover:text-indigo-600 transition-colors">
          {request.title}
        </h4>
        <p className="text-xs text-slate-600 leading-relaxed font-normal mb-4 whitespace-pre-wrap select-text break-words [overflow-wrap:anywhere] [hyphens:auto]">
          {request.description}
        </p>
      </div>

      {/* Metas: location, duration, reward credits */}
      <div className="grid grid-cols-2 gap-3.5 mb-4 py-3 px-3.5 bg-slate-50 rounded-2xl border border-slate-100/60 text-xs">
        <div className="flex items-center gap-2 text-slate-600">
          <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
          <span className="truncate" title={request.location}>{request.location}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <Clock className="h-4 w-4 text-slate-400 shrink-0" />
          <span>{request.duration.toFixed(1)} {request.duration === 0.5 ? 'hr (30m)' : 'hrs'}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-700">
          <User className="h-4 w-4 text-slate-400 shrink-0" />
          <span className="truncate">Asker: <strong>{isMyRequest ? "You" : request.askerName}</strong></span>
        </div>
        <div className="flex items-center gap-2 text-indigo-700 font-semibold font-mono">
          <Zap className="h-4 w-4 text-indigo-500 fill-indigo-200 shrink-0 animate-pulse" />
          <span>Value: {request.creditCost} Credits</span>
        </div>
      </div>

      {/* Helper Context Sub-box */}
      {request.status === 'accepted' && (
        <div className="mb-4 text-slate-600 bg-indigo-50/50 border border-indigo-100/50 p-2.5 rounded-xl text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CornerDownRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span>Helper Assigned: <strong>{isAcceptedByMe ? "You" : request.helperName}</strong></span>
          </div>
          <span className="text-[10px] bg-indigo-150/50 px-2 py-0.5 rounded text-indigo-800 font-semibold uppercase tracking-wider">
            escrow locked
          </span>
        </div>
      )}

      {request.status === 'completed' && (
        <div className="mb-4 text-emerald-700 bg-emerald-50/60 border border-emerald-100 p-2.5 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          <span>
            Successfully completed checkoff! <strong>{request.creditCost} Credits</strong> transferred from {isMyRequest ? "You" : request.askerName} to {isAcceptedByMe ? "You" : request.helperName || 'Helper'}.
          </span>
        </div>
      )}

      {/* Conditional Action Tray */}
      <div className="flex flex-col sm:flex-row gap-2 justify-end pt-3 border-t border-slate-100/80 items-stretch sm:items-center">
        
        {/* CASE 1: Request is asked by another user & status is OPEN */}
        {!isMyRequest && request.status === 'open' && (
          <button
            onClick={() => onAccept(request.id)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm active:scale-95 hover:scale-102 transition-all cursor-pointer"
          >
            <Play className="h-3 w-3 fill-white" /> Offer to Help (+{request.creditCost}c)
          </button>
        )}

        {/* CASE 2: Request is asked by another user but accepted by ME */}
        {!isMyRequest && request.status === 'accepted' && isAcceptedByMe && (
          <button
            onClick={() => onCancelOffer(request.id)}
            className="px-4 py-2 border border-slate-200 text-rose-600 hover:bg-rose-50 hover:border-rose-100 font-medium text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <XSquare className="h-3.5 w-3.5" /> Cancel My Aid Offer
          </button>
        )}

        {/* CASE 3: Request is asked by me and is OPEN */}
        {isMyRequest && request.status === 'open' && (
          <button
            onClick={() => onCancelRequest(request.id)}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-800 font-medium text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <XSquare className="h-3.5 w-3.5" /> Cancel My Request
          </button>
        )}

        {/* CASE 4: Request is asked by me and is ACCEPTED - REQUIRES VERIFICATION */}
        {isMyRequest && request.status === 'accepted' && (
          <div className="w-full">
            <p className="text-[11px] text-indigo-700 font-semibold mb-2.5 flex items-center gap-1.5 bg-indigo-50/60 p-2 rounded-lg border border-indigo-100">
              <ShieldAlert className="h-4 w-4 shrink-0 text-indigo-600" />
              Did {request.helperName} help you out? Confirm to release escrow:
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => onConfirmSuccess(request.id)}
                className="flex-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Yes, Help Received!
              </button>
              <button
                onClick={() => onConfirmFailure(request.id)}
                className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium text-xs rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer"
                title="If plans fell through, revert this listing so others can accept it."
              >
                No, Re-post Task
              </button>
            </div>
          </div>
        )}

        {/* DEFAULT COMPLETED / CANCELLED STATES INFO */}
        {request.status === 'completed' && (
          <span className="text-slate-400 text-xs font-medium italic">
            Task completed successfully
          </span>
        )}

        {request.status === 'cancelled' && (
          <span className="text-slate-400 text-xs font-medium italic">
            Closed/Cancelled request
          </span>
        )}

      </div>
    </div>
  );
};
