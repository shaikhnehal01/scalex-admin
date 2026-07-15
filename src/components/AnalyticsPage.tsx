import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  AreaChart,
  Area,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Globe,
  TrendingUp,
  Calendar,
  Users,
  Monitor,
  AlertCircle,
  Loader2,
  MapPin,
  Award,
  Flame,
  BarChart3,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Lead } from '../types';
import { MONTHS_LIST } from '../data';

interface VisitRecord {
  id: string;
  visit_time: string;
  device_type: string;
  browser: string;
  operating_system: string;
  traffic_source: string;
  city: string | null;
  state: string | null;
  country: string | null;
  ip_address: string | null;
  user_agent: string;
}

type FilterType = 'today' | 'last7days' | 'thismonth';

interface AnalyticsPageProps {
  leads: Lead[];
}

export default function AnalyticsPage({ leads }: AnalyticsPageProps) {
  const [visits, setVisits] = useState<VisitRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FilterType>('last7days');

  useEffect(() => {
    const loadVisits = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('website_visits')
          .select('*')
          .order('visit_time', { ascending: false });
        if (error) throw error;
        setVisits(data || []);
      } catch (error) {
        console.error('Failed to load website visits:', error);
        setVisits([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadVisits();
  }, []);

  const leadStats = useMemo(() => {
    if (leads.length === 0) return null;

    const monthlyData: Record<string, { month: string; leads: number; conversions: number }> = {};
    MONTHS_LIST.forEach((month) => {
      monthlyData[month] = { month: month.split(' ')[0], leads: 0, conversions: 0 };
    });

    const sourceCount: Record<string, number> = {};
    const serviceCount: Record<string, number> = {};
    const statusCount: Record<string, number> = {
      'NEW LEAD': 0,
      'IN DISCUSSION': 0,
      CONVERTED: 0,
      'PROJECT DELIVERED': 0,
      LOST: 0,
    };

    leads.forEach((lead) => {
      const dateObj = new Date(`${lead.date}T12:00:00`);
      const monthKey = dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      if (monthlyData[monthKey]) {
        monthlyData[monthKey].leads += 1;
        if (lead.status === 'CONVERTED' || lead.status === 'PROJECT DELIVERED') {
          monthlyData[monthKey].conversions += 1;
        }
      }

      sourceCount[lead.source] = (sourceCount[lead.source] || 0) + 1;
      serviceCount[lead.service] = (serviceCount[lead.service] || 0) + 1;
      if (statusCount[lead.status] !== undefined) {
        statusCount[lead.status] += 1;
      }
    });

    const totalLeads = leads.length;
    const totalConversions = statusCount.CONVERTED + statusCount['PROJECT DELIVERED'];

    const topSource = Object.entries(sourceCount).sort(([, a], [, b]) => b - a)[0];
    const topService = Object.entries(serviceCount).sort(([, a], [, b]) => b - a)[0];

    const sourceData = Object.entries(sourceCount).map(([name, value]) => ({ name, value }));
    const serviceData = Object.entries(serviceCount).map(([name, value]) => ({ name, value }));
    const statusData = Object.entries(statusCount).map(([name, value]) => ({ name, value }));

    const peakMonth = Object.values(monthlyData).reduce(
      (best, current) => (current.leads > best.leads ? current : best),
      { month: 'N/A', leads: 0, conversions: 0 }
    );
    const conversionRate = totalLeads > 0 ? ((totalConversions / totalLeads) * 100).toFixed(1) : '0.0';

    return {
      monthlyChartList: Object.values(monthlyData),
      sourceData,
      serviceData,
      statusData,
      totalLeads,
      totalConversions,
      topSource: topSource ? `${topSource[0]} (${topSource[1]})` : 'N/A',
      topService: topService ? `${topService[0]} (${topService[1]})` : 'N/A',
      peakMonth: peakMonth.month,
      peakMonthLeads: peakMonth.leads,
      conversionRate,
    };
  }, [leads]);

  const visitStats = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const sevenDaysAgo = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const browsers: Record<string, number> = {};
    const devices: Record<string, number> = {};
    const sources: Record<string, number> = {};
    const countries: Record<string, number> = {};

    visits.forEach((visit) => {
      browsers[visit.browser] = (browsers[visit.browser] || 0) + 1;
      devices[visit.device_type] = (devices[visit.device_type] || 0) + 1;
      sources[visit.traffic_source] = (sources[visit.traffic_source] || 0) + 1;
      if (visit.country) {
        countries[visit.country] = (countries[visit.country] || 0) + 1;
      }
    });

    const topBrowser = Object.entries(browsers).sort(([, a], [, b]) => b - a)[0];
    const topDevice = Object.entries(devices).sort(([, a], [, b]) => b - a)[0];
    const topSource = Object.entries(sources).sort(([, a], [, b]) => b - a)[0];
    const topCountry = Object.entries(countries).sort(([, a], [, b]) => b - a)[0];

    const dailyData = Array.from({ length: 7 }, (_, i) => {
      const day = new Date(today.getTime() - (6 - i) * 24 * 60 * 60 * 1000);
      const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate());
      const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000 - 1);
      const visitors = visits.filter(
        (v) => new Date(v.visit_time) >= dayStart && new Date(v.visit_time) <= dayEnd
      ).length;
      return {
        day: day.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        visitors,
      };
    });

    const monthlyData = Array.from({ length: 12 }, (_, index) => {
      const monthStartDate = new Date(now.getFullYear(), index, 1);
      const monthEndDate = new Date(now.getFullYear(), index + 1, 0, 23, 59, 59, 999);
      return {
        month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][index],
        visitors: visits.filter((v) => new Date(v.visit_time) >= monthStartDate && new Date(v.visit_time) <= monthEndDate).length,
      };
    });

    return {
      totalVisitors: visits.length,
      todayVisitors: visits.filter((v) => new Date(v.visit_time) >= today).length,
      last7DaysVisitors: visits.filter((v) => new Date(v.visit_time) >= sevenDaysAgo).length,
      thisMonthVisitors: visits.filter((v) => new Date(v.visit_time) >= monthStart).length,
      topBrowser: topBrowser ? `${topBrowser[0]} (${topBrowser[1]})` : 'N/A',
      topDevice: topDevice ? `${topDevice[0]} (${topDevice[1]})` : 'N/A',
      topSource: topSource ? `${topSource[0]} (${topSource[1]})` : 'N/A',
      topCountry: topCountry ? `${topCountry[0]} (${topCountry[1]})` : 'N/A',
      dailyData,
      monthlyData,
    };
  }, [visits]);

  const filteredVisits = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    switch (activeFilter) {
      case 'today':
        return visits.filter((visit) => new Date(visit.visit_time) >= today);
      case 'last7days': {
        const sevenDaysAgo = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000);
        return visits.filter((visit) => new Date(visit.visit_time) >= sevenDaysAgo);
      }
      case 'thismonth': {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        return visits.filter((visit) => new Date(visit.visit_time) >= monthStart);
      }
      default:
        return visits;
    }
  }, [visits, activeFilter]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-dark-card border border-dark-border p-3.5 rounded-xl text-xs space-y-1 shadow-neon">
          {label && <p className="font-bold text-white font-display mb-1">{label}</p>}
          {payload.map((p: any, index: number) => (
            <p key={index} className="font-mono text-gray-300" style={{ color: p.color || p.fill }}>
              <span className="uppercase font-semibold">{p.name}:</span> {p.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (!leadStats || leadStats.totalLeads === 0) {
    return (
      <div className="p-8 space-y-8 select-none">
        <div className="flex flex-col items-center justify-center py-20 bg-dark-card border border-dark-border rounded-3xl p-8 max-w-2xl mx-auto">
          <div className="h-16 w-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.1)] mb-6">
            <AlertCircle className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold font-display text-white">No Analytics Available</h2>
          <p className="text-gray-400 text-sm mt-2 text-center max-w-md">
            To view conversion charts, funnel visualizations, and acquisition channel splits, add leads and refresh the page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 select-none">
      <div>
        <h2 className="text-3xl font-extrabold font-display text-white tracking-tight">Analytics Insights</h2>
        <p className="text-sm text-gray-400 mt-1">High-fidelity conversions, acquisition metrics, and service breakdowns</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-dark-card border border-dark-border p-5 rounded-2xl shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Conversion Efficiency</span>
            <TrendingUp className="h-4 w-4 text-neon-lime" />
          </div>
          <p className="text-2xl font-bold font-display text-white mt-3">{leadStats.conversionRate}%</p>
          <p className="text-xs text-gray-400 mt-1.5">Average ratio across all months</p>
        </div>

        <div className="bg-dark-card border border-dark-border p-5 rounded-2xl shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Peak Acquisition Month</span>
            <Calendar className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="text-2xl font-bold font-display text-white mt-3">{leadStats.peakMonth}</p>
          <p className="text-xs text-gray-400 mt-1.5">{leadStats.peakMonthLeads} leads received this period</p>
        </div>

        <div className="bg-dark-card border border-dark-border p-5 rounded-2xl shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Best Acquisition Channel</span>
            <Globe className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold font-display text-white mt-3">{leadStats.topSource}</p>
          <p className="text-xs text-gray-400 mt-1.5">Top source by lead volume</p>
        </div>

        <div className="bg-dark-card border border-dark-border p-5 rounded-2xl shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Top Service Demanded</span>
            <Award className="h-4 w-4 text-fuchsia-400" />
          </div>
          <p className="text-xl font-bold font-display text-neon-lime mt-3 truncate">{leadStats.topService}</p>
          <p className="text-xs text-gray-400 mt-1.5">Most requested service</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-dark-card border border-dark-border rounded-2xl p-6 flex flex-col justify-between" style={{ height: 380 }}>
          <div className="pb-4 border-b border-dark-border/40 mb-4">
            <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-neon-lime" />
              <span>Monthly Inbound Leads Volumetrics</span>
            </h3>
            <p className="text-[11px] text-gray-500 mt-0.5">Tracking total inbound CRM entries over the calendar period</p>
          </div>
          <div className="flex-1 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leadStats.monthlyChartList}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                <XAxis dataKey="month" stroke="#888" fontSize={10} tickLine={false} />
                <YAxis stroke="#888" fontSize={10} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="leads" name="Leads" fill="#C6FF00" radius={[4, 4, 0, 0]} barSize={25} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-dark-card border border-dark-border rounded-2xl p-6 flex flex-col justify-between" style={{ height: 380 }}>
          <div className="pb-4 border-b border-dark-border/40 mb-4">
            <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-cyan-400" />
              <span>Conversion Closures Trend</span>
            </h3>
            <p className="text-[11px] text-gray-500 mt-0.5">Chronological progress of converted and delivered prospects</p>
          </div>
          <div className="flex-1 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={leadStats.monthlyChartList}>
                <defs>
                  <linearGradient id="colorConversions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                <XAxis dataKey="month" stroke="#888" fontSize={10} tickLine={false} />
                <YAxis stroke="#888" fontSize={10} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="conversions" name="Conversions" stroke="#06B6D4" fillOpacity={1} fill="url(#colorConversions)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-dark-card border border-dark-border rounded-2xl p-6 flex flex-col justify-between" style={{ height: 380 }}>
          <div className="pb-4 border-b border-dark-border/40 mb-4">
            <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
              <Globe className="h-4 w-4 text-emerald-400" />
              <span>Acquisition Channel Split</span>
            </h3>
            <p className="text-[11px] text-gray-500 mt-0.5">Inbound funnel source distributions across campaigns</p>
          </div>
          <div className="flex-1 w-full text-xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="w-full sm:w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={leadStats.sourceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {leadStats.sourceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={['#C6FF00', '#22C55E', '#06B6D4', '#D946EF', '#F59E0B', '#EF4444'][index % 6]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full sm:w-1/2 grid grid-cols-2 gap-2 text-left">
              {leadStats.sourceData.map((item, index) => (
                <div key={item.name} className="flex items-center gap-2 p-1.5 rounded hover:bg-black/10">
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: ['#C6FF00', '#22C55E', '#06B6D4', '#D946EF', '#F59E0B', '#EF4444'][index % 6] }} />
                  <div>
                    <span className="text-[10px] text-gray-400 block font-light">{item.name}</span>
                    <span className="text-xs font-semibold text-white font-mono">{item.value} ({((item.value / leadStats.totalLeads) * 100).toFixed(0)}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-dark-card border border-dark-border rounded-2xl p-6 flex flex-col justify-between" style={{ height: 380 }}>
          <div className="pb-4 border-b border-dark-border/40 mb-4">
            <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
              <Flame className="h-4 w-4 text-fuchsia-400" />
              <span>Pipeline Stage Distributions</span>
            </h3>
            <p className="text-[11px] text-gray-500 mt-0.5">Volume density in each lead pipeline stage</p>
          </div>
          <div className="flex-1 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leadStats.statusData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#222" horizontal={false} />
                <XAxis type="number" stroke="#888" fontSize={10} tickLine={false} />
                <YAxis dataKey="name" type="category" stroke="#888" fontSize={9} tickLine={false} width={110} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Leads" fill="#C6FF00" radius={[16, 16, 16, 16]} barSize={16}>
                  {leadStats.statusData.map((entry, index) => (
                    <Cell key={`status-${index}`} fill={{ 'NEW LEAD': '#3B82F6', 'IN DISCUSSION': '#EAB308', CONVERTED: '#C6FF00', 'PROJECT DELIVERED': '#A855F7', LOST: '#EF4444' }[entry.name] || '#C6FF00'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="space-y-8 pt-8 border-t border-dark-border/40">
        <div>
          <h2 className="text-3xl font-extrabold font-display text-white tracking-tight">🌍 Website Visitor Analytics</h2>
          <p className="text-sm text-gray-400 mt-1">Real-time website traffic insights and visitor behavior</p>
        </div>

        {isLoading ? (
          <div className="p-8 flex items-center justify-center" style={{ minHeight: 300 }}>
            <div className="text-center">
              <Loader2 className="h-12 w-12 text-neon-lime animate-spin mx-auto mb-4" />
              <p className="text-gray-400">Loading visitor analytics...</p>
            </div>
          </div>
        ) : visits.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-dark-card border border-dark-border rounded-3xl p-8 max-w-2xl mx-auto">
            <Globe className="h-16 w-16 text-blue-500/30 mb-6" />
            <h2 className="text-2xl font-bold font-display text-white">No Visitor Data Yet</h2>
            <p className="text-gray-400 text-sm mt-2 text-center max-w-md">
              Analytics will appear here as visitors start accessing your website. Make sure your frontend tracking is active.
            </p>
          </div>
        ) : (
          <>
            <div className="flex gap-3 flex-wrap">
              {(['today', 'last7days', 'thismonth'] as const).map((filter) => {
                const labels = {
                  today: 'Today',
                  last7days: 'Last 7 Days',
                  thismonth: 'This Month',
                };
                return (
                  <motion.button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                      activeFilter === filter
                        ? 'bg-neon-lime text-black border border-neon-lime shadow-neon'
                        : 'bg-dark-card border border-dark-border text-gray-400 hover:text-white hover:border-neon-lime/40'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {labels[filter]}
                  </motion.button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-dark-card border border-dark-border p-6 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Total Visitors</span>
                  <Users className="h-4 w-4 text-neon-lime" />
                </div>
                <p className="text-3xl font-bold font-display text-white">{visitStats.totalVisitors}</p>
                <p className="text-xs text-gray-400 mt-2">All-time visits</p>
              </div>

              <div className="bg-dark-card border border-dark-border p-6 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Today's Visitors</span>
                  <Calendar className="h-4 w-4 text-cyan-400" />
                </div>
                <p className="text-3xl font-bold font-display text-white">{visitStats.todayVisitors}</p>
                <p className="text-xs text-gray-400 mt-2">Visitors today</p>
              </div>

              <div className="bg-dark-card border border-dark-border p-6 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Last 7 Days</span>
                  <TrendingUp className="h-4 w-4 text-emerald-400" />
                </div>
                <p className="text-3xl font-bold font-display text-white">{visitStats.last7DaysVisitors}</p>
                <p className="text-xs text-gray-400 mt-2">Weekly total</p>
              </div>

              <div className="bg-dark-card border border-dark-border p-6 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">This Month</span>
                  <Monitor className="h-4 w-4 text-fuchsia-400" />
                </div>
                <p className="text-3xl font-bold font-display text-white">{visitStats.thisMonthVisitors}</p>
                <p className="text-xs text-gray-400 mt-2">Monthly total</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-dark-card border border-dark-border rounded-2xl p-6 h-96 flex flex-col">
                <div className="pb-4 border-b border-dark-border/40 mb-4">
                  <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-neon-lime" />
                    <span>Daily Visitors (Last 7 Days)</span>
                  </h3>
                </div>
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={visitStats.dailyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                      <XAxis dataKey="day" stroke="#888" fontSize={10} tickLine={false} />
                      <YAxis stroke="#888" fontSize={10} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Line type="monotone" dataKey="visitors" stroke="#C6FF00" strokeWidth={2.5} dot={{ fill: '#C6FF00', r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-dark-card border border-dark-border rounded-2xl p-6 h-96 flex flex-col">
                <div className="pb-4 border-b border-dark-border/40 mb-4">
                  <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
                    <Globe className="h-4 w-4 text-cyan-400" />
                    <span>Monthly Visitors (Current Year)</span>
                  </h3>
                </div>
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={visitStats.monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                      <XAxis dataKey="month" stroke="#888" fontSize={10} tickLine={false} />
                      <YAxis stroke="#888" fontSize={10} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="visitors" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-dark-card border border-dark-border p-5 rounded-2xl">
                <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-3">Top Browser</p>
                <p className="text-lg font-bold text-neon-lime font-mono">{visitStats.topBrowser}</p>
              </div>
              <div className="bg-dark-card border border-dark-border p-5 rounded-2xl">
                <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-3">Top Device</p>
                <p className="text-lg font-bold text-cyan-400 font-mono">{visitStats.topDevice}</p>
              </div>
              <div className="bg-dark-card border border-dark-border p-5 rounded-2xl">
                <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-3">Traffic Source</p>
                <p className="text-lg font-bold text-emerald-400 font-mono">{visitStats.topSource}</p>
              </div>
              <div className="bg-dark-card border border-dark-border p-5 rounded-2xl">
                <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-3">Top Country</p>
                <p className="text-lg font-bold text-fuchsia-400 font-mono truncate">{visitStats.topCountry}</p>
              </div>
            </div>

            <div className="bg-dark-card border border-dark-border rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-dark-border/40">
                <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-neon-lime" />
                  <span>Recent Visitors</span>
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-dark-border/40 bg-black/20">
                      <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Time</th>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Device</th>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Browser</th>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">OS</th>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Traffic</th>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Location</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVisits.slice(0, 20).map((visit, index) => (
                      <motion.tr
                        key={visit.id}
                        className="border-b border-dark-border/20 hover:bg-black/20 transition-colors"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <td className="px-6 py-3 text-xs text-gray-300">
                          {new Date(visit.visit_time).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </td>
                        <td className="px-6 py-3 text-xs">
                          <span className="px-2.5 py-1 rounded-lg bg-neon-lime/10 text-neon-lime font-medium">
                            {visit.device_type}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-xs text-gray-300">{visit.browser}</td>
                        <td className="px-6 py-3 text-xs text-gray-300">{visit.operating_system}</td>
                        <td className="px-6 py-3 text-xs">
                          <span className="px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 font-medium">
                            {visit.traffic_source}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-xs text-gray-400">
                          {visit.city && visit.country
                            ? `${visit.city}, ${visit.country}`
                            : visit.country
                            ? visit.country
                            : 'Unknown'}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filteredVisits.length > 20 && (
                <div className="px-6 py-3 border-t border-dark-border/40 text-center text-xs text-gray-400">
                  Showing 20 of {filteredVisits.length} recent visitors
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
