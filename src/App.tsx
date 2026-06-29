/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus, Search, Sparkles, ShieldCheck,
  Compass, Briefcase, Wallet, MapPin,
  Zap, HeartHandshake,
  Star, BookOpen, LogOut
} from 'lucide-react';
import { HelpRequest, UserProfile } from './types';
import { CATEGORIES } from './data';
import { supabase } from './lib/supabase';
import { useAuth } from './hooks/useAuth';
import { AuthScreen } from './components/AuthScreen';
import { RequestCard } from './components/RequestCard';
import { RequestFormModal } from './components/RequestFormModal';
import { NotificationToast, ToastMessage } from './components/NotificationToast';

// ── DB row → app type mappers ─────────────────────────────────

function formatDate(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(iso).toLocaleDateString();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRequest(row: any): HelpRequest {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    location: row.location,
    duration: row.duration,
    creditCost: row.credit_cost,
    askerId: row.asker_id,
    askerName: row.asker_name,
    askerAvatarColor: row.asker_avatar_color,
    askerInitials: row.asker_initials,
    helperId: row.helper_id ?? undefined,
    helperName: row.helper_name ?? undefined,
    status: row.status,
    createdAt: formatDate(row.created_at),
    acceptedAt: row.accepted_at ?? undefined,
    completedAt: row.completed_at ?? undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapProfile(row: any): UserProfile {
  return {
    id: row.id,
    name: row.name,
    credits: row.credits,
    avatarColor: row.avatar_color,
    initials: row.initials,
    rating: row.rating,
    completedHelps: row.completed_helps,
    bio: row.bio,
    location: row.location,
  };
}

// ── Loading screen ────────────────────────────────────────────

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-linear-to-b from-indigo-950 via-slate-900 to-slate-950 flex items-center justify-center font-sans">
      <div className="flex flex-col items-center gap-4 text-white">
        <div className="h-12 w-12 rounded-2xl bg-indigo-600/90 flex items-center justify-center animate-pulse">
          <Zap className="h-6 w-6 text-indigo-100 fill-indigo-200" />
        </div>
        <p className="text-slate-400 text-sm">Loading…</p>
      </div>
    </div>
  );
}

// ── Main app ──────────────────────────────────────────────────

export default function App() {
  const { user, loading: authLoading } = useAuth();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'discover' | 'tasks' | 'wallet' | 'profile'>('discover');
  const [tasksFilter, setTasksFilter] = useState<'all' | 'mine' | 'assisting'>('all');
  const [tasksStatusFilter, setTasksStatusFilter] = useState<'all' | 'completed' | 'cancelled'>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // ── Data loading ────────────────────────────────────────────

  const loadData = useCallback(async () => {
    if (!user) return;
    setDataLoading(true);

    const [profileRes, requestsRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('help_requests').select('*').order('created_at', { ascending: false }),
    ]);

    if (profileRes.data) setProfile(mapProfile(profileRes.data));
    if (requestsRes.data) setRequests(requestsRes.data.map(mapRequest));

    setDataLoading(false);
  }, [user]);

  useEffect(() => {
    if (user) {
      loadData();
    } else {
      setDataLoading(false);
      setProfile(null);
      setRequests([]);
    }
  }, [user, loadData]);

  // ── Toasts ──────────────────────────────────────────────────

  const addToast = useCallback((title: string, text: string, type: 'success' | 'info' | 'warning' = 'info') => {
    const newToast: ToastMessage = {
      id: Math.random().toString(36).substring(2, 9),
      type,
      title,
      text,
    };
    setToasts(prev => [...prev, newToast]);
  }, []);

  const handleDismissToast = (id: string) => setToasts(prev => prev.filter(t => t.id !== id));

  // ── Supabase Realtime — push notifications ──────────────────

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('help_requests_realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'help_requests' },
        (payload) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const row = payload.new as Record<string, any>;
          if (row.asker_id === user.id) return; // own insert, already optimistic
          setRequests(prev => [mapRequest(row), ...prev.filter(r => r.id !== row.id)]);
          addToast('New Request!', `${row.asker_name} needs help: "${row.title}"`, 'info');
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'help_requests' },
        (payload) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const row = payload.new as Record<string, any>;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const old = payload.old as Record<string, any>;
          setRequests(prev => prev.map(r => r.id === row.id ? mapRequest(row) : r));

          // Helper joined → notify asker
          if (old.status === 'open' && row.status === 'accepted' && row.asker_id === user.id && row.helper_id !== user.id) {
            addToast('Helper Joined!', `${row.helper_name} accepted your request: "${row.title}"`, 'success');
          }

          // Exchange completed → notify helper (credits received)
          if (old.status === 'accepted' && row.status === 'completed' && row.helper_id === user.id) {
            addToast('Credits Received!', `${row.credit_cost} TimeBank credits from ${row.asker_name} are now in your wallet.`, 'success');
            supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
              if (data) setProfile(mapProfile(data));
            });
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user, addToast]);

  // ── Action handlers (optimistic update → DB sync → rollback on error) ──

  // 1. Accept a request
  const handleAcceptRequest = async (requestId: string) => {
    if (!profile) return;
    const target = requests.find(r => r.id === requestId);
    if (!target) return;

    if (target.askerId === profile.id) {
      addToast('Action Blocked', 'You cannot accept your own request!', 'warning');
      return;
    }

    // Optimistic
    setRequests(prev => prev.map(r => r.id === requestId
      ? { ...r, status: 'accepted', helperId: profile.id, helperName: profile.name }
      : r
    ));
    addToast('Offer Sent!', `You offered to help with "${target.title}". Ready for release checkoff.`, 'success');
    setActiveTab('tasks');
    setTasksFilter('assisting');

    const { error } = await supabase
      .from('help_requests')
      .update({
        status: 'accepted',
        helper_id: profile.id,
        helper_name: profile.name,
        accepted_at: new Date().toISOString(),
      })
      .eq('id', requestId);

    if (error) {
      setRequests(prev => prev.map(r => r.id === requestId ? target : r));
      addToast('Error', 'Failed to accept request. Please try again.', 'warning');
    }
  };

  // 2. Helper cancels their offer
  const handleCancelOffer = async (requestId: string) => {
    const target = requests.find(r => r.id === requestId);
    if (!target) return;

    // Optimistic
    setRequests(prev => prev.map(r => r.id === requestId
      ? { ...r, status: 'open', helperId: undefined, helperName: undefined }
      : r
    ));
    addToast('Offer Withdrawn', `Your offer for "${target.title}" has been withdrawn.`, 'info');

    const { error } = await supabase
      .from('help_requests')
      .update({ status: 'open', helper_id: null, helper_name: null, accepted_at: null })
      .eq('id', requestId);

    if (error) {
      setRequests(prev => prev.map(r => r.id === requestId ? target : r));
      addToast('Error', 'Failed to cancel offer. Please try again.', 'warning');
    }
  };

  // 3. Asker cancels their request
  const handleCancelRequest = async (requestId: string) => {
    const target = requests.find(r => r.id === requestId);
    if (!target) return;

    // Optimistic
    setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'cancelled' } : r));
    addToast('Request Cancelled', 'Your request has been cancelled and credits returned to escrow.', 'info');

    const { error } = await supabase
      .from('help_requests')
      .update({ status: 'cancelled' })
      .eq('id', requestId);

    if (error) {
      setRequests(prev => prev.map(r => r.id === requestId ? target : r));
      addToast('Error', 'Failed to cancel request. Please try again.', 'warning');
    }
  };

  // 4. Asker confirms help was received — atomic credit transfer via DB function
  const handleConfirmSuccess = async (requestId: string) => {
    if (!profile) return;
    const target = requests.find(r => r.id === requestId);
    if (!target) return;

    const cost = target.creditCost;

    // Optimistic
    setRequests(prev => prev.map(r => r.id === requestId
      ? { ...r, status: 'completed', completedAt: new Date().toISOString() }
      : r
    ));
    setProfile(prev => prev ? { ...prev, credits: Math.max(0, prev.credits - cost) } : prev);
    addToast('Credits Transferred', `${cost} TimeBank credits sent to ${target.helperName || 'Helper'}. Exchange complete!`, 'success');

    const { error } = await supabase.rpc('transfer_credits', { p_request_id: requestId });

    if (error) {
      // Rollback
      setRequests(prev => prev.map(r => r.id === requestId ? target : r));
      setProfile(prev => prev ? { ...prev, credits: prev.credits + cost } : prev);
      addToast('Transfer Failed', 'Credit transfer failed. Please try again.', 'warning');
    }
  };

  // 5. Asker rejects — re-opens the request
  const handleConfirmFailure = async (requestId: string) => {
    const target = requests.find(r => r.id === requestId);
    if (!target) return;

    // Optimistic
    setRequests(prev => prev.map(r => r.id === requestId
      ? { ...r, status: 'open', helperId: undefined, helperName: undefined }
      : r
    ));
    addToast('Request Re-opened', 'Plans fell through. Other neighbors can now accept this request.', 'info');

    const { error } = await supabase
      .from('help_requests')
      .update({ status: 'open', helper_id: null, helper_name: null, accepted_at: null })
      .eq('id', requestId);

    if (error) {
      setRequests(prev => prev.map(r => r.id === requestId ? target : r));
      addToast('Error', 'Failed to re-open request. Please try again.', 'warning');
    }
  };

  // 6. Post a new help request
  const handleSubmitRequest = async (
    title: string,
    description: string,
    category: string,
    location: string,
    duration: number,
  ) => {
    if (!profile) return;
    const cost = duration * 2;
    const newId = crypto.randomUUID();

    const newRequest: HelpRequest = {
      id: newId,
      title,
      description,
      category,
      location,
      duration,
      creditCost: cost,
      askerId: profile.id,
      askerName: profile.name,
      askerAvatarColor: profile.avatarColor,
      askerInitials: profile.initials,
      status: 'open',
      createdAt: 'Just now',
    };

    // Optimistic
    setRequests(prev => [newRequest, ...prev]);
    addToast('Request Posted!', `${cost} TimeBank credits held in escrow. Your neighbors will be notified!`, 'success');
    setActiveTab('tasks');
    setTasksFilter('mine');

    const { error } = await supabase.from('help_requests').insert({
      id: newId,
      title,
      description,
      category,
      location,
      duration,
      credit_cost: cost,
      asker_id: profile.id,
      asker_name: profile.name,
      asker_avatar_color: profile.avatarColor,
      asker_initials: profile.initials,
      status: 'open',
    });

    if (error) {
      setRequests(prev => prev.filter(r => r.id !== newId));
      addToast('Error', 'Failed to post request. Please try again.', 'warning');
    }
  };

  // ── Smart My Tasks navigation ────────────────────────────────

  const handleNavigateToTasks = () => {
    if (!profile) { setActiveTab('tasks'); return; }
    const hasAssisting = requests.some(r => r.helperId === profile.id && r.status === 'accepted');
    const hasMine = requests.some(r => r.askerId === profile.id);
    if (hasAssisting) setTasksFilter('assisting');
    else if (hasMine) setTasksFilter('mine');
    else setTasksFilter('all');
    setActiveTab('tasks');
  };

  // ── Derived values ───────────────────────────────────────────

  const reservedCredits = requests
    .filter(r => r.askerId === profile?.id && (r.status === 'open' || r.status === 'accepted'))
    .reduce((sum, r) => sum + r.creditCost, 0);

  const availableCredits = Math.max(0, (profile?.credits ?? 0) - reservedCredits);

  const filteredRequests = requests.filter(req => {
    const matchesSearch =
      req.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.askerName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'All' || req.category === selectedCategory;

    if (activeTab === 'tasks') {
      let base = false;
      if (tasksFilter === 'mine') base = matchesSearch && req.askerId === profile?.id;
      else if (tasksFilter === 'assisting') base = matchesSearch && req.helperId === profile?.id && req.status === 'accepted';
      else base = matchesSearch && (req.askerId === profile?.id || req.helperId === profile?.id);
      if (!base) return false;
      if (tasksStatusFilter === 'completed') return req.status === 'completed';
      if (tasksStatusFilter === 'cancelled') return req.status === 'cancelled';
      return true;
    }

    if (activeTab === 'discover') {
      return matchesSearch && matchesCategory && req.status === 'open';
    }

    return matchesSearch && matchesCategory;
  });

  // ── Auth / loading gates ─────────────────────────────────────

  if (authLoading || (user && dataLoading)) return <LoadingScreen />;
  if (!user || !profile) return <AuthScreen />;

  // ── Main render ──────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-linear-to-b from-indigo-950 via-slate-900 to-slate-950 flex flex-col items-center justify-center p-0 sm:p-6 md:p-8 font-sans">

      {/* Desktop label strip */}
      <div className="hidden lg:flex w-full max-w-[420px] items-start justify-between text-indigo-200 text-xs mb-3 font-medium px-4">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
          <span>Neighborhood Help Exchange</span>
        </div>
        <span className="text-slate-400 italic">Fully Mobile-Optimized Layout</span>
      </div>

      {/* Phone mockup chassis */}
      <div className="relative w-full max-w-[440px] h-screen sm:h-[880px] bg-slate-100 sm:rounded-[46px] shadow-2xl sm:border-[10px] border-slate-900 overflow-hidden flex flex-col">

        {/* Notch (desktop mockup only) */}
        <div className="hidden sm:block absolute top-0 left-1/2 -translate-x-1/2 w-40 h-[24px] bg-slate-900 rounded-b-2xl z-50" />

        {/* Header */}
        <div className="bg-slate-900 text-white px-5 pt-8 sm:pt-9 pb-4 flex items-center justify-between shadow-md relative shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-2xl bg-indigo-600/90 text-white flex items-center justify-center font-display font-extrabold text-lg shadow-sm">
              <Zap className="h-5 w-5 text-indigo-100 fill-indigo-200" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-base leading-tight tracking-tight text-white flex items-center gap-1">
                TimeBank <span className="bg-indigo-500/20 text-indigo-300 text-[9px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider">Beta</span>
              </h1>
              <p className="text-[10px] text-slate-400">Time-based Neighborhood Trust</p>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('wallet')}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-full px-2.5 py-1.5 transition-all text-xs font-mono font-bold text-indigo-300 cursor-pointer"
          >
            <Wallet className="h-3.5 w-3.5 text-indigo-400" />
            <span>{profile.credits.toFixed(1)}c</span>
          </button>
        </div>

        {/* Active user bar */}
        <div className="bg-indigo-50 px-5 py-2.5 border-b border-indigo-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className={`h-6 w-6 rounded-full ${profile.avatarColor} text-[10px] font-bold flex items-center justify-center shadow-xs`}>
              {profile.initials}
            </div>
            <p className="text-xs text-slate-700 font-medium">
              Hi, <strong className="text-slate-900">{profile.name}</strong>!
            </p>
          </div>
          <button
            onClick={() => setActiveTab('profile')}
            className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 underline uppercase tracking-wide cursor-pointer"
          >
            My Profile
          </button>
        </div>

        {/* Scrollable canvas */}
        <div className="flex-1 overflow-y-auto bg-slate-50 relative pb-28 px-4 pt-4 scrollbar-thin">

          {/* Onboarding guide ribbon */}
          {showGuide && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 mb-4 relative overflow-hidden text-xs text-slate-200">
              <button
                onClick={() => setShowGuide(false)}
                className="absolute right-3 top-3 text-slate-400 hover:text-white font-bold text-[11px]"
              >
                ✕ Dismiss
              </button>
              <div className="flex gap-2 items-start pr-8">
                <Sparkles className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-indigo-200 block text-xs font-display">Welcome to TimeBank!</strong>
                  <span className="text-[11px] text-slate-400 leading-snug">
                    Browse the Discover tab to offer help, or tap <strong className="text-slate-300">+</strong> to post your own request.
                  </span>
                </div>
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">

            {/* ── TAB: DISCOVER ── */}
            {activeTab === 'discover' && (
              <motion.div
                key="tab-discover"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
              >
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search heavy moving, spanish practice..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full text-xs bg-white border border-slate-200 focus:border-indigo-500 rounded-2xl pl-10 pr-10 py-3.5 outline-none tracking-wide text-slate-800 shadow-xs font-semibold"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Explore Needs ({requests.filter(r => r.status === 'open').length} Open Posts)
                  </span>
                  <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-none touch-pan-x -mx-4 px-4">
                    <button
                      onClick={() => setSelectedCategory('All')}
                      className={`whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${selectedCategory === 'All' ? 'bg-slate-900 text-white shadow-md' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                    >
                      🌐 All categories
                    </button>
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${selectedCategory === cat ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {filteredRequests.length > 0 ? (
                    filteredRequests.map(req => (
                      <RequestCard
                        key={req.id}
                        request={req}
                        currentProfile={profile}
                        onAccept={handleAcceptRequest}
                        onCancelOffer={handleCancelOffer}
                        onCancelRequest={handleCancelRequest}
                        onConfirmSuccess={handleConfirmSuccess}
                        onConfirmFailure={handleConfirmFailure}
                      />
                    ))
                  ) : (
                    <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 shadow-xs flex flex-col items-center py-12">
                      <div className="h-12 w-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-3">
                        <Search className="h-6 w-6" />
                      </div>
                      <h4 className="font-display font-bold text-slate-800 text-sm">No requests found</h4>
                      <p className="text-xs text-slate-500 max-w-xs mt-1">
                        Try clearing your search filters or tapping "All categories".
                      </p>
                      <button
                        onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                        className="mt-4 px-4 py-2 bg-indigo-50 text-indigo-700 font-bold text-xs rounded-xl hover:bg-indigo-100 transition-colors"
                      >
                        Reset filters
                      </button>
                    </div>
                  )}
                </div>

                <div className="bg-indigo-500/10 border border-indigo-100/55 rounded-2xl p-4 text-xs text-indigo-950 flex flex-col gap-2">
                  <div className="flex gap-2 items-center font-bold text-indigo-900">
                    <HeartHandshake className="h-4 w-4" />
                    <span>Want to earn credits?</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Offer assistance on other members' posts! When the asker approves, TimeBank credits transfer directly into your wallet.
                  </p>
                </div>
              </motion.div>
            )}

            {/* ── TAB: MY TASKS ── */}
            {activeTab === 'tasks' && (
              <motion.div
                key="tab-tasks"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
              >
                <div className="bg-slate-200/60 p-1 rounded-xl flex items-center mb-2">
                  {(['all', 'mine', 'assisting'] as const).map((filter, i) => (
                    <button
                      key={filter}
                      onClick={() => setTasksFilter(filter)}
                      className={`flex-1 text-center py-2.5 rounded-lg text-xs font-bold transition-all ${tasksFilter === filter ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-800'}`}
                    >
                      {['All Mine', 'Asked by Me', 'I am Helper'][i]}
                    </button>
                  ))}
                </div>

                {/* Status filter chips */}
                <div className="flex gap-1.5">
                  {([
                    { value: 'all', label: 'All' },
                    { value: 'completed', label: '✓ Exchanged' },
                    { value: 'cancelled', label: '✕ Cancelled' },
                  ] as const).map(({ value, label }) => (
                    <button
                      key={value}
                      onClick={() => setTasksStatusFilter(value)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all border ${
                        tasksStatusFilter === value
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="px-1 flex items-center justify-between text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                  <span>Current active requests</span>
                  <span className="font-mono text-indigo-600">{filteredRequests.length} tasks</span>
                </div>

                <div className="space-y-4">
                  {filteredRequests.length > 0 ? (
                    filteredRequests.map(req => (
                      <RequestCard
                        key={req.id}
                        request={req}
                        currentProfile={profile}
                        onAccept={handleAcceptRequest}
                        onCancelOffer={handleCancelOffer}
                        onCancelRequest={handleCancelRequest}
                        onConfirmSuccess={handleConfirmSuccess}
                        onConfirmFailure={handleConfirmFailure}
                      />
                    ))
                  ) : (
                    <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 text-slate-500 py-12">
                      <div className="h-10 w-10 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Briefcase className="h-5 w-5" />
                      </div>
                      <h4 className="font-semibold text-slate-800 text-sm">No tasks in this category</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                        {tasksFilter === 'mine'
                          ? 'You haven\'t posted any requests yet. Tap the + button!'
                          : 'You haven\'t offered to help with any tasks yet.'}
                      </p>
                      {tasksFilter !== 'all' && (
                        <button
                          onClick={() => setTasksFilter('all')}
                          className="mt-4 px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
                        >
                          Show all my tasks
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ── TAB: WALLET ── */}
            {activeTab === 'wallet' && (
              <motion.div
                key="tab-wallet"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-5"
              >
                {/* Visual wallet card */}
                <div className="relative overflow-hidden bg-radial from-slate-900 to-slate-950 text-white rounded-3xl p-5 shadow-lg border border-slate-800">
                  <div className="absolute right-0 top-0 -mr-4 -mt-4 w-32 h-32 bg-indigo-500 rounded-full blur-3xl opacity-30 pointer-events-none" />
                  <div className="relative z-10 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest flex items-center gap-1">
                        <Wallet className="h-3.5 w-3.5 text-indigo-400" /> Active Balance
                      </span>
                      <span className="bg-indigo-900/60 text-indigo-200 text-[9px] px-2 py-0.5 rounded-full font-bold uppercase border border-indigo-700/40">
                        1c = 30m favor
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-4xl font-black font-mono tracking-tight text-white">{profile.credits.toFixed(1)}</span>
                      <span className="text-xs text-slate-400 font-bold uppercase">TimeBank Credits</span>
                    </div>
                    <div className="pt-3 border-t border-slate-800 grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Unlocked Spend</p>
                        <p className="text-indigo-300 font-bold font-mono">{availableCredits.toFixed(1)}c</p>
                      </div>
                      <div className="text-right">
                        <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Locked Escrow</p>
                        <p className="text-amber-400 font-bold font-mono">{reservedCredits.toFixed(1)}c</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
                  <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider block">Circular Exchange Metrics</span>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl flex flex-col justify-between">
                      <span className="text-[10px] text-slate-500 font-medium">As Helper</span>
                      <p className="text-lg font-black text-slate-800 font-display mt-1">
                        {requests.filter(r => r.helperId === profile.id && r.status === 'completed').length}
                      </p>
                      <span className="text-[9px] text-emerald-600 font-medium italic mt-0.5">Assistance credits gained</span>
                    </div>
                    <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl flex flex-col justify-between">
                      <span className="text-[10px] text-slate-500 font-medium">As Asker</span>
                      <p className="text-lg font-black text-slate-800 font-display mt-1">
                        {requests.filter(r => r.askerId === profile.id && r.status === 'completed').length}
                      </p>
                      <span className="text-[9px] text-indigo-600 font-medium italic mt-0.5">Favors received</span>
                    </div>
                  </div>
                </div>

                {/* Ledger rules */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3.5">
                  <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider flex items-center gap-1">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" /> TimeBank Ledger Rules
                  </span>
                  <div className="space-y-3 text-xs text-slate-600">
                    {[
                      ['Starting Balance', 'Every member receives 5 initial credits (equivalent to 2.5 hours of community assistance).'],
                      ['Escrow Lock', 'When requesting help, credits are allocated in pending escrow. You cannot double-spend your tokens.'],
                      ['Release Checkoff', 'The transfer occurs only when the asker clicks "Confirm" or re-posts if plans fall through.'],
                    ].map(([title, desc]) => (
                      <div key={title} className="flex gap-2.5">
                        <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                        <p><strong>{title}:</strong> {desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── TAB: MY PROFILE ── */}
            {activeTab === 'profile' && (
              <motion.div
                key="tab-profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
              >
                {/* Profile card */}
                <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs">
                  <div className="flex items-center gap-4 mb-4">
                    <div className={`h-16 w-16 rounded-full ${profile.avatarColor} font-bold text-xl flex items-center justify-center shadow-sm shrink-0`}>
                      {profile.initials}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display font-bold text-slate-900 text-base truncate">{profile.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center gap-1 text-amber-500">
                          <Star className="h-3.5 w-3.5 fill-amber-400" />
                          <span className="text-xs font-bold">{profile.rating.toFixed(1)}</span>
                        </div>
                        <span className="text-slate-300">·</span>
                        <span className="text-xs text-slate-500">{profile.completedHelps} helps done</span>
                      </div>
                      {profile.location && (
                        <div className="flex items-center gap-1 mt-1 text-xs text-slate-400">
                          <MapPin className="h-3 w-3" />
                          <span>{profile.location}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {profile.bio ? (
                    <p className="text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">{profile.bio}</p>
                  ) : (
                    <p className="text-xs text-slate-400 italic border-t border-slate-100 pt-3">No bio set yet.</p>
                  )}
                </div>

                {/* Credits mini card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider block mb-3">Your Balance</span>
                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-3xl font-black font-mono text-slate-900">{profile.credits.toFixed(1)}</span>
                    <span className="text-sm text-slate-400 font-bold uppercase">TimeBank Credits</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs border-t border-slate-100 pt-3">
                    <div>
                      <p className="font-bold text-slate-700">{availableCredits.toFixed(1)}c</p>
                      <p className="text-[10px] text-slate-400">Available to spend</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-amber-600">{reservedCredits.toFixed(1)}c</p>
                      <p className="text-[10px] text-slate-400">In escrow</p>
                    </div>
                  </div>
                </div>

                {/* Activity */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider block mb-3 flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" /> Activity
                  </span>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-slate-50 rounded-xl p-3">
                      <p className="text-slate-500 text-[10px]">Requests posted</p>
                      <p className="text-lg font-black text-slate-800 font-mono">
                        {requests.filter(r => r.askerId === profile.id && r.status !== 'cancelled').length}
                      </p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3">
                      <p className="text-slate-500 text-[10px]">Helps given</p>
                      <p className="text-lg font-black text-slate-800 font-mono">
                        {requests.filter(r => r.helperId === profile.id && r.status === 'completed').length}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Sign out */}
                <button
                  onClick={() => supabase.auth.signOut()}
                  className="w-full py-3 flex items-center justify-center gap-2 bg-white border border-slate-200 hover:bg-rose-50 hover:border-rose-200 text-slate-600 hover:text-rose-600 font-semibold text-sm rounded-2xl transition-all"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>

                <p className="text-center text-[10px] text-slate-400">Signed in as {user.email}</p>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* FAB */}
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-40">
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
            onClick={() => setIsFormOpen(true)}
            className="h-14 w-14 bg-indigo-600 text-white rounded-full shadow-lg shadow-indigo-500/30 font-bold flex items-center justify-center border-4 border-slate-100 hover:bg-indigo-700 cursor-pointer"
            title="Create Help Request"
          >
            <Plus className="h-7 w-7" />
          </motion.button>
        </div>

        {/* Bottom nav */}
        <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200/80 px-4 py-2.5 flex justify-between items-center z-30 shadow-2xl shrink-0">

          <button
            onClick={() => setActiveTab('discover')}
            className={`flex-1 flex flex-col items-center justify-center gap-1 py-1 cursor-pointer transition-colors ${activeTab === 'discover' ? 'text-indigo-600 font-bold' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <Compass className={`h-5 w-5 ${activeTab === 'discover' ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
            <span className="text-[10px] tracking-tight">Discover</span>
          </button>

          <button
            onClick={handleNavigateToTasks}
            className={`flex-1 flex flex-col items-center justify-center gap-1 py-1 cursor-pointer transition-colors mr-6 ${activeTab === 'tasks' ? 'text-indigo-600 font-bold' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <Briefcase className={`h-5 w-5 ${activeTab === 'tasks' ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
            <span className="text-[10px] tracking-tight">My Tasks</span>
          </button>

          {/* FAB spacer */}
          <div className="w-12 shrink-0" />

          <button
            onClick={() => setActiveTab('wallet')}
            className={`flex-1 flex flex-col items-center justify-center gap-1 py-1 cursor-pointer transition-colors ml-6 ${activeTab === 'wallet' ? 'text-indigo-600 font-bold' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <Wallet className={`h-5 w-5 ${activeTab === 'wallet' ? 'stroke-[2.5]' : 'stroke-[1.15]'}`} />
            <span className="text-[10px] tracking-tight">My Wallet</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 flex flex-col items-center justify-center gap-1 py-1 cursor-pointer transition-colors ${activeTab === 'profile' ? 'text-indigo-600 font-bold' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <Star className={`h-5 w-5 ${activeTab === 'profile' ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
            <span className="text-[10px] tracking-tight">Profile</span>
          </button>

        </div>
      </div>

      {/* New request modal */}
      <RequestFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        currentProfile={profile}
        onSubmit={handleSubmitRequest}
        reservedCredits={reservedCredits}
      />

      {/* Toasts */}
      <NotificationToast toasts={toasts} onDismiss={handleDismissToast} />
    </div>
  );
}
