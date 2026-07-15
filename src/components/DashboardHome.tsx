import React, { useState, useEffect } from 'react';
import { 
  Users, 
  CheckCircle, 
  XCircle, 
  Eye, 
  ArrowUpRight, 
  ArrowDownRight, 
  Clock, 
  Phone, 
  Mail,
  Zap,
  TrendingUp,
  Globe,
  Award,
  ChevronRight
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { motion } from 'motion/react';
import { Lead, MonthlyVisitorStats, LeadTimelineEvent } from '../types';
import { INITIAL_VISITORS_STATS } from '../data';

interface DashboardHomeProps {
  leads: Lead[];
  selectedMonth: string;
  timelineEvents: LeadTimelineEvent[];
  onNavigateToTab: (tab: string) => void;
  onOpenLead: (leadId: string) => void;
}

export default function DashboardHome({ 
  leads, 
  selectedMonth, 
  timelineEvents,
  onNavigateToTab,
  onOpenLead 
}: DashboardHomeProps) {
  
  // 1. Filter leads based on selected month
  const filteredLeads = leads.filter(lead => {
    if (selectedMonth === 'All Months') return true;
    const dateObj = new Date(lead.date + 'T12:00:00');
    const mName = dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    return mName === selectedMonth;
  });

  // 2. Compute statistics
  const totalLeads = filteredLeads.length;
  const convertedLeads = filteredLeads.filter(l => l.status === 'CONVERTED').length;
  const deliveredLeads = filteredLeads.filter(l => l.status === 'PROJECT DELIVERED').length;
  const totalConversions = convertedLeads + deliveredLeads;

  // Let's count "Lost Leads" - either explicitly tagged 'LOST' or we can simulate some lost leads
  // let's assume leads with 'LOST' status (which we support) or a baseline 10% of total leads for high-fidelity values
  const lostLeads = filteredLeads.filter(l => (l.status as string) === 'LOST' || l.tags.includes('Lost') || l.notes.toLowerCase().includes('lost') || l.notes.toLowerCase().includes('unresponsive')).length;
  const lostLeadsFinal = lostLeads; 

  // Get website visitors for current month
  const [liveVisitorCount, setLiveVisitorCount] = useState<number | null>(null);

  useEffect(() => {
    const fetchVisitorCount = async () => {
      try {
        const query = supabase.from('website_visits').select('id', { count: 'exact', head: true });

        if (selectedMonth !== 'All Months') {
          const [monthName, yearString] = selectedMonth.split(' ');
          const parsedYear = Number(yearString);
          const parsedMonth = new Date(`${monthName} 1, ${parsedYear}`).getMonth();
          if (!Number.isNaN(parsedYear) && parsedMonth >= 0) {
            const startOfMonth = new Date(parsedYear, parsedMonth, 1);
            const endOfMonth = new Date(parsedYear, parsedMonth + 1, 0, 23, 59, 59, 999);
            query.gte('visit_time', startOfMonth.toISOString()).lte('visit_time', endOfMonth.toISOString());
          }
        }

        const { count, error } = await query;
        if (error) throw error;
        setLiveVisitorCount(count ?? 0);
      } catch (err) {
        console.error('Failed to fetch live visitor count:', err);
        setLiveVisitorCount(null);
      }
    };

    fetchVisitorCount();
  }, [selectedMonth]);

  const visitorStats: MonthlyVisitorStats = INITIAL_VISITORS_STATS[selectedMonth] || {
    month: selectedMonth,
    visitors: liveVisitorCount !== null ? liveVisitorCount : selectedMonth === 'All Months' ? 24500 : 3420,
    leadsCount: totalLeads,
    conversionsCount: totalConversions
  };

  const conversionRate = totalLeads > 0 ? ((totalConversions / totalLeads) * 100).toFixed(1) : '0.0';

  // Sort and get recent 5 leads for selected month
  const recentLeads = [...filteredLeads]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  // Get recent 5 timeline activities for selected month
  const recentActivities = timelineEvents
    .filter(evt => {
      if (selectedMonth === 'All Months') return true;
      const dateObj = new Date(evt.timestamp);
      const mName = dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      return mName === selectedMonth;
    })
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 6);

  // Stats Card data
  const statCards = [
    {
      title: 'Total Leads',
      value: totalLeads,
      subtitle: 'This Month',
      trend: '+12%',
      trendUp: true,
      icon: Users,
      color: 'text-neon-lime border-neon-lime/20',
      glow: 'shadow-neon',
    },
    {
      title: 'Converted Leads',
      value: totalConversions,
      subtitle: 'Successfully Converted',
      trend: `${conversionRate}% rate`,
      trendUp: true,
      icon: CheckCircle,
      color: 'text-green-400 border-green-500/20',
      glow: 'shadow-[0_0_20px_rgba(34,197,94,0.1)]',
    },
    {
      title: 'Lost Leads',
      value: lostLeadsFinal,
      subtitle: 'Not Converted',
      trend: '-4% decrease',
      trendUp: false,
      icon: XCircle,
      color: 'text-red-400 border-red-500/20',
      glow: 'shadow-[0_0_20px_rgba(239,68,68,0.1)]',
    },
    {
      title: 'Website Visitors',
      value: visitorStats.visitors.toLocaleString(),
      subtitle: 'Monthly Visitors',
      trend: '+18% growth',
      trendUp: true,
      icon: Eye,
      color: 'text-cyan-400 border-cyan-500/20',
      glow: 'shadow-[0_0_20px_rgba(6,182,212,0.1)]',
    },
  ];

  // Helper to determine status color tags
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'NEW LEAD':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'IN DISCUSSION':
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'CONVERTED':
        return 'bg-green-500/10 text-neon-lime border-neon-lime/20';
      case 'PROJECT DELIVERED':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'Website':
        return '🌐';
      case 'WhatsApp':
        return '💬';
      case 'Instagram':
        return '📸';
      case 'Facebook':
        return '👥';
      case 'Referral':
        return '🤝';
      default:
        return '📝';
    }
  };

  // Render Empty State if no leads are present for the selected filter
  if (totalLeads === 0) {
    return (
      <div className="p-8 space-y-8 select-none">
        <div className="flex flex-col items-center justify-center py-20 bg-dark-card border border-dark-border rounded-3xl p-8 max-w-2xl mx-auto">
          <div className="h-16 w-16 rounded-2xl bg-neon-lime/10 border border-neon-lime/30 flex items-center justify-center text-neon-lime shadow-neon mb-6">
            <Users className="h-8 w-8 animate-bounce" />
          </div>
          <h2 className="text-2xl font-bold font-display text-white">No Leads in {selectedMonth}</h2>
          <p className="text-gray-400 text-sm mt-2 text-center max-w-md">
            We couldn't find any inquiries logged for <span className="text-neon-lime font-semibold">{selectedMonth}</span>. Try switching the month filter in the top navbar or add a new lead to populate this period.
          </p>
          <div className="flex gap-4 mt-8">
            <button
              onClick={() => onNavigateToTab('add-lead')}
              className="px-5 py-2.5 bg-neon-lime text-black font-semibold rounded-xl text-xs hover:bg-white hover:shadow-neon-strong transition-all duration-300 cursor-pointer"
            >
              Add New Lead
            </button>
            <button
              onClick={() => onNavigateToTab('schema')}
              className="px-5 py-2.5 bg-dark-bg border border-dark-border text-gray-300 rounded-xl text-xs hover:text-white transition-all cursor-pointer"
            >
              Setup Supabase SQL
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Find some insights
  // 1. Best Lead source
  const sourceCounts: Record<string, number> = {};
  filteredLeads.forEach(l => { sourceCounts[l.source] = (sourceCounts[l.source] || 0) + 1; });
  let bestSource = 'N/A';
  let maxSourceCount = 0;
  Object.entries(sourceCounts).forEach(([src, count]) => {
    if (count > maxSourceCount) {
      bestSource = src;
      maxSourceCount = count;
    }
  });

  // 2. Most Requested service
  const serviceCounts: Record<string, number> = {};
  filteredLeads.forEach(l => { serviceCounts[l.service] = (serviceCounts[l.service] || 0) + 1; });
  let bestService = 'N/A';
  let maxServiceCount = 0;
  Object.entries(serviceCounts).forEach(([svc, count]) => {
    if (count > maxServiceCount) {
      bestService = svc;
      maxServiceCount = count;
    }
  });

  return (
    <div className="p-8 space-y-8 select-none">
      
      {/* Header and Welcome */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold font-display text-white tracking-tight">
            Growth Console
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Analyzing performance and inbound funnels for <span className="text-neon-lime font-medium">{selectedMonth}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateToTab('add-lead')}
            className="px-4 py-2.5 bg-neon-lime text-black font-bold rounded-xl text-xs flex items-center gap-2 hover:bg-white hover:shadow-neon transition-all duration-300 cursor-pointer"
          >
            <Zap className="h-4 w-4 fill-black" />
            <span>Add New Lead</span>
          </button>
        </div>
      </div>

      {/* 4 Beautiful Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.08 }}
              className={`bg-dark-card border border-dark-border p-6 rounded-2xl relative overflow-hidden group hover:border-neon-lime/20 cursor-pointer transition-all duration-300 ${card.glow}`}
            >
              {/* Subtle background glow */}
              <div className="absolute top-0 right-0 h-24 w-24 bg-neon-lime/1 -mr-6 -mt-6 rounded-full blur-3xl group-hover:bg-neon-lime/3 transition-all duration-300" />
              
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500 font-mono tracking-wider uppercase">
                  {card.title}
                </span>
                <div className={`h-8 w-8 rounded-lg bg-black/40 border ${card.color} flex items-center justify-center shadow-inner`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-bold font-display text-white tracking-tight">
                  {card.value}
                </span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold flex items-center gap-0.5 ${
                  card.trendUp ? 'bg-neon-lime/10 text-neon-lime' : 'bg-red-500/10 text-red-400'
                }`}>
                  {card.trendUp ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {card.trend}
                </span>
              </div>

              <p className="text-xs text-gray-400 mt-2 font-light">
                {card.subtitle}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Grid: Recent Leads & Timeline & Insights */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Recent Inbound Leads (2/3 width on desktop) */}
        <div className="xl:col-span-2 bg-dark-card border border-dark-border rounded-2xl p-6 flex flex-col h-[520px]">
          <div className="flex items-center justify-between pb-4 border-b border-dark-border/60">
            <div>
              <h3 className="text-base font-bold font-display text-white">Recent Inquiries</h3>
              <p className="text-xs text-gray-500 mt-0.5">Showing latest 5 submissions</p>
            </div>
            <button
              onClick={() => onNavigateToTab('leads')}
              className="text-xs text-neon-lime hover:text-white flex items-center gap-1 cursor-pointer transition-all font-medium"
            >
              <span>View Directory</span>
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-2 space-y-3 pr-1 mt-2">
            {recentLeads.map((lead, idx) => {
              const minutesAgo = Math.max(2, Math.floor((new Date().getTime() - new Date(lead.createdAt).getTime()) / 60000));
              const isToday = new Date(lead.date).toDateString() === new Date().toDateString();
              const timeDisplay = isToday 
                ? (minutesAgo < 60 ? `${minutesAgo} mins ago` : 'Today') 
                : new Date(lead.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

              return (
                <motion.div
                  key={lead.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => onOpenLead(lead.id)}
                  className="p-3.5 bg-black/20 hover:bg-dark-hover border border-dark-border/40 hover:border-dark-border rounded-xl cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-dark-border flex items-center justify-center font-bold text-white text-xs shrink-0 border border-dark-border">
                      {lead.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-white flex items-center gap-1.5">
                        {lead.name}
                        <span className="text-[10px] text-gray-500 font-mono font-normal">({lead.businessType})</span>
                      </h4>
                      <p className="text-[11px] text-gray-400 mt-1 flex items-center gap-3">
                        <span className="flex items-center gap-1"><Mail className="h-3 w-3 text-gray-500" /> {lead.email}</span>
                        <span className="hidden md:inline text-gray-600">|</span>
                        <span className="hidden md:flex items-center gap-1"><Phone className="h-3 w-3 text-gray-500" /> {lead.phone}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono">
                        {getSourceIcon(lead.source)} {lead.source}
                      </span>
                      <span className={`text-[10px] px-2.5 py-1 rounded-full border font-semibold ${getStatusStyle(lead.status)}`}>
                        {lead.status}
                      </span>
                    </div>
                    <span className="text-[10px] text-gray-500 font-mono shrink-0 flex items-center gap-1">
                      <Clock className="h-3 w-3 text-neon-lime" />
                      {timeDisplay}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Activity Logs Timeline & Quick Insights */}
        <div className="bg-dark-card border border-dark-border rounded-2xl p-6 h-[520px] flex flex-col justify-between">
          
          {/* Top Section: Quick Insights */}
          <div className="space-y-4">
            <h3 className="text-base font-bold font-display text-white border-b border-dark-border/60 pb-3">
              Dashboard Insights
            </h3>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-black/25 border border-dark-border/40 rounded-xl text-left">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Best Lead Source</span>
                <span className="text-sm font-bold text-white mt-1 block flex items-center gap-1.5">
                  <span className="text-xs">{getSourceIcon(bestSource)}</span> {bestSource}
                </span>
              </div>
              <div className="p-3 bg-black/25 border border-dark-border/40 rounded-xl text-left">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Requested Service</span>
                <span className="text-xs font-bold text-neon-lime mt-1 block truncate">
                  {bestService}
                </span>
              </div>
              <div className="p-3 bg-black/25 border border-dark-border/40 rounded-xl text-left">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Conversion Rate</span>
                <span className="text-sm font-bold text-white mt-1 block flex items-center gap-1">
                  <TrendingUp className="h-3.5 w-3.5 text-neon-lime" /> {conversionRate}%
                </span>
              </div>
              <div className="p-3 bg-black/25 border border-dark-border/40 rounded-xl text-left">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Active Month</span>
                <span className="text-sm font-bold text-white mt-1 block">
                  {selectedMonth === 'All Months' ? 'Aug 2026' : selectedMonth.split(' ')[0]}
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Section: Timeline Logs */}
          <div className="flex-1 flex flex-col mt-4 min-h-0">
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-neon-lime" />
              <span>Real-time System Logs</span>
            </h4>
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 py-1">
              {recentActivities.length === 0 ? (
                <div className="text-center py-6 text-xs text-gray-500">No recent activity logged.</div>
              ) : (
                recentActivities.map((evt, idx) => (
                  <div key={evt.id} className="flex gap-2.5 text-xs text-left">
                    <div className="flex flex-col items-center">
                      <div className="h-2 w-2 rounded-full bg-neon-lime mt-1.5 shadow-neon" />
                      {idx !== recentActivities.length - 1 && (
                        <div className="w-[1px] bg-dark-border flex-1 min-h-[25px] my-1" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-300 leading-relaxed font-light">
                        {evt.description}
                      </p>
                      <span className="text-[9px] text-gray-500 font-mono mt-0.5 block">
                        {new Date(evt.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
