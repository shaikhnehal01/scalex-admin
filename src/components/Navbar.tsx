import React, { useState } from 'react';
import { 
  Search, 
  Bell, 
  Calendar, 
  ChevronDown, 
  User, 
  LogOut, 
  HelpCircle, 
  Sparkles,
  Menu,
  TrendingUp,
  X,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MONTHS_LIST } from '../data';
import { LeadTimelineEvent } from '../types';

interface NavbarProps {
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  globalSearchQuery: string;
  setGlobalSearchQuery: (query: string) => void;
  timelineEvents: LeadTimelineEvent[];
  onOpenLead: (leadId: string) => void;
  onMenuToggle: () => void;
}

export default function Navbar({ 
  selectedMonth, 
  setSelectedMonth, 
  globalSearchQuery, 
  setGlobalSearchQuery,
  timelineEvents,
  onOpenLead,
  onMenuToggle
}: NavbarProps) {
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const [showMonthMenu, setShowMonthMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Take first 5 recent events for notifications
  const recentNotifications = timelineEvents
    .slice()
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5);

  const getNotificationIcon = (action: string) => {
    switch (action) {
      case 'created':
        return <Sparkles className="h-4 w-4 text-cyan-400" />;
      case 'status_changed':
        return <TrendingUp className="h-4 w-4 text-neon-lime" />;
      case 'called':
      case 'whatsapp_sent':
      case 'email_sent':
        return <CheckCircle2 className="h-4 w-4 text-green-400" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const diffMs = new Date().getTime() - new Date(timestamp).getTime();
    const diffMin = Math.floor(diffMs / (1000 * 60));
    
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin} min${diffMin > 1 ? 's' : ''} ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  return (
    <header className="border-b border-dark-border bg-dark-bg/65 backdrop-blur-md flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-8 sticky top-0 z-20 select-none">
      
      {/* Left: Mobile menu + Global Search bar */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <button
          type="button"
          onClick={onMenuToggle}
          className="md:hidden h-10 w-10 rounded-xl border border-dark-border bg-dark-card flex items-center justify-center text-gray-300 hover:text-white hover:border-neon-lime/30 transition-all"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex-1 max-w-none md:max-w-md relative">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-500" />
          </div>
          <input
            type="text"
            placeholder="Search leads, email, business type..."
            value={globalSearchQuery}
            onChange={(e) => setGlobalSearchQuery(e.target.value)}
            className="w-full bg-dark-card border border-dark-border rounded-xl pl-10 pr-4 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-neon-lime/50 focus:shadow-neon transition-all duration-200"
          />
          {globalSearchQuery && (
            <button 
              onClick={() => setGlobalSearchQuery('')}
              className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Right: Quick Controls, Calendar Filter, Notifications, Avatar */}
      <div className="flex items-center flex-wrap justify-end gap-2 sm:gap-4">
        
        {/* Month Selector dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowMonthMenu(!showMonthMenu);
              setShowNotificationMenu(false);
              setShowProfileMenu(false);
            }}
            className="flex items-center gap-2 bg-dark-card border border-dark-border hover:border-neon-lime/30 rounded-xl px-3.5 py-2 text-xs font-medium text-gray-300 hover:text-white transition-all cursor-pointer shadow-sm"
          >
            <Calendar className="h-3.5 w-3.5 text-neon-lime" />
            <span>{selectedMonth}</span>
            <ChevronDown className={`h-3.5 w-3.5 text-gray-500 transition-transform duration-200 ${showMonthMenu ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {showMonthMenu && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowMonthMenu(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-56 bg-dark-card border border-dark-border rounded-2xl p-2 shadow-xl z-40 max-h-80 overflow-y-auto"
                >
                  <div className="px-3 py-2 text-[10px] font-mono text-gray-500 uppercase tracking-wider border-b border-dark-border/40 mb-1">
                    Select CRM Period
                  </div>
                  <button
                    onClick={() => {
                      setSelectedMonth('All Months');
                      setShowMonthMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all flex items-center justify-between cursor-pointer ${
                      selectedMonth === 'All Months' 
                        ? 'bg-neon-lime/10 text-neon-lime font-semibold border-l-2 border-neon-lime' 
                        : 'text-gray-300 hover:bg-dark-hover'
                    }`}
                  >
                    <span>All Time (Combined)</span>
                  </button>
                  {MONTHS_LIST.map((m) => (
                    <button
                      key={m}
                      onClick={() => {
                        setSelectedMonth(m);
                        setShowMonthMenu(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all flex items-center justify-between cursor-pointer ${
                        selectedMonth === m 
                          ? 'bg-neon-lime/10 text-neon-lime font-semibold border-l-2 border-neon-lime' 
                          : 'text-gray-300 hover:bg-dark-hover'
                      }`}
                    >
                      <span>{m}</span>
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Notifications Icon with active state */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotificationMenu(!showNotificationMenu);
              setShowMonthMenu(false);
              setShowProfileMenu(false);
            }}
            className="h-10 w-10 bg-dark-card border border-dark-border rounded-xl flex items-center justify-center text-gray-400 hover:text-white hover:border-neon-lime/30 cursor-pointer transition-all relative"
          >
            <Bell className="h-4.5 w-4.5" />
            <span className="absolute top-2.5 right-2.5 h-1.5 w-1.5 bg-neon-lime rounded-full shadow-neon" />
          </button>

          <AnimatePresence>
            {showNotificationMenu && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowNotificationMenu(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-80 bg-dark-card border border-dark-border rounded-2xl shadow-xl p-3 z-40"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-dark-border/40 mb-2">
                    <span className="text-xs font-semibold text-white">ScaleX Activity Notifications</span>
                    <span className="text-[10px] font-mono bg-neon-lime/10 text-neon-lime px-1.5 py-0.5 rounded-md">Realtime</span>
                  </div>
                  
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {recentNotifications.length === 0 ? (
                      <div className="py-6 text-center text-xs text-gray-500">
                        No recent system events.
                      </div>
                    ) : (
                      recentNotifications.map((notif) => (
                        <div 
                          key={notif.id}
                          onClick={() => {
                            onOpenLead(notif.leadId);
                            setShowNotificationMenu(false);
                          }}
                          className="p-2 rounded-xl hover:bg-dark-hover border border-transparent hover:border-dark-border cursor-pointer transition-all flex gap-2.5 text-left"
                        >
                          <div className="h-7 w-7 rounded-lg bg-black/40 flex items-center justify-center shrink-0 border border-dark-border">
                            {getNotificationIcon(notif.action)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-300 font-medium line-clamp-2 leading-relaxed">
                              {notif.description}
                            </p>
                            <p className="text-[9px] text-gray-500 font-mono mt-0.5 flex items-center gap-1">
                              <Clock className="h-2.5 w-2.5" />
                              {formatTimeAgo(notif.timestamp)}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="border-t border-dark-border/40 mt-2 pt-2 text-center">
                    <p className="text-[10px] text-gray-500 font-mono">
                      Running in local simulation mode
                    </p>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Divider */}
        <div className="hidden sm:block h-6 w-[1px] bg-dark-border" />

        {/* Admin Avatar */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowMonthMenu(false);
              setShowNotificationMenu(false);
            }}
            className="h-10 w-10 rounded-xl border border-dark-border hover:border-neon-lime/40 p-0.5 transition-all cursor-pointer flex items-center justify-center bg-dark-card"
          >
            <div className="h-full w-full rounded-[10px] bg-neon-lime text-black flex items-center justify-center font-bold text-xs select-none">
              NS
            </div>
          </button>

          <AnimatePresence>
            {showProfileMenu && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowProfileMenu(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-52 bg-dark-card border border-dark-border rounded-2xl p-2 shadow-xl z-40 text-left"
                >
                  <div className="px-3 py-2 border-b border-dark-border/40 mb-1">
                    <p className="text-xs font-semibold text-white">Nehal Shaikh</p>
                    <p className="text-[10px] text-gray-500 font-mono">nehalshaikh0101@gmail.com</p>
                  </div>
                  <div className="space-y-0.5">
                    <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-gray-300 hover:text-white hover:bg-dark-hover cursor-pointer transition-all">
                      <User className="h-3.5 w-3.5 text-gray-500" />
                      <span>Account Profile</span>
                    </button>
                    <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-gray-300 hover:text-white hover:bg-dark-hover cursor-pointer transition-all">
                      <HelpCircle className="h-3.5 w-3.5 text-gray-500" />
                      <span>Help Desk</span>
                    </button>
                    <div className="h-[1px] bg-dark-border my-1" />
                    <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 cursor-pointer transition-all">
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Logout CRM</span>
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

      </div>
    </header>
  );
}
