import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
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
  RefreshCw,
  MapPin,
} from 'lucide-react';
import { fetchAllVisits, getVisitStats, getVisitsInRange } from '../lib/analytics';
import { supabase } from '../lib/supabase';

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

export default function VisitorAnalyticsPage() {
  const [visits, setVisits] = useState<VisitRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FilterType>('last7days');

  // ─────────────────────────────────────────────────
  // Load Initial Data
  // ─────────────────────────────────────────────────
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const allVisits = await fetchAllVisits();
        setVisits(allVisits);
      } catch (error) {
        console.error('Failed to load visits:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();

    // Subscribe to real-time updates
    const subscription = supabase
      .from('website_visits')
      .on('*', (payload) => {
        if (payload.eventType === 'INSERT') {
          setVisits((prev) => [payload.new as VisitRecord, ...prev]);
        } else if (payload.eventType === 'DELETE') {
          setVisits((prev) => prev.filter((v) => v.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // ─────────────────────────────────────────────────
  // Filter Visits Based on Active Filter
  // ─────────────────────────────────────────────────
  const filteredVisits = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch (activeFilter) {
      case 'today':
        return visits.filter((v) => new Date(v.visit_time) >= today);
      case 'last7days': {
        const sevenDaysAgo = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000);
        return visits.filter((v) => new Date(v.visit_time) >= sevenDaysAgo);
      }
      case 'thismonth': {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        return visits.filter((v) => new Date(v.visit_time) >= monthStart);
      }
      default:
        return visits;
    }
  }, [visits, activeFilter]);

  // ─────────────────────────────────────────────────
  // Calculate Statistics
  // ─────────────────────────────────────────────────
  const stats = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const last7Days = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const todayVisits = visits.filter((v) => new Date(v.visit_time) >= today).length;
    const last7DaysVisits = visits.filter((v) => new Date(v.visit_time) >= last7Days).length;
    const thisMonthVisits = visits.filter((v) => new Date(v.visit_time) >= monthStart).length;

    // Top browser
    const browserCount: Record<string, number> = {};
    visits.forEach((v) => {
      browserCount[v.browser] = (browserCount[v.browser] || 0) + 1;
    });
    const topBrowser = Object.entries(browserCount).sort(([, a], [, b]) => b - a)[0];

    // Top device
    const deviceCount: Record<string, number> = {};
    visits.forEach((v) => {
      deviceCount[v.device_type] = (deviceCount[v.device_type] || 0) + 1;
    });
    const topDevice = Object.entries(deviceCount).sort(([, a], [, b]) => b - a)[0];

    // Top traffic source
    const sourceCount: Record<string, number> = {};
    visits.forEach((v) => {
      sourceCount[v.traffic_source] = (sourceCount[v.traffic_source] || 0) + 1;
    });
    const topSource = Object.entries(sourceCount).sort(([, a], [, b]) => b - a)[0];

    // Top country
    const countryCount: Record<string, number> = {};
    visits.forEach((v) => {
      if (v.country) countryCount[v.country] = (countryCount[v.country] || 0) + 1;
    });
    const topCountry = Object.entries(countryCount).sort(([, a], [, b]) => b - a)[0];

    // Daily data for last 7 days
    const dailyData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000 - 1);
      const dayVisits = visits.filter(
        (v) => new Date(v.visit_time) >= dayStart && new Date(v.visit_time) <= dayEnd
      ).length;
      dailyData.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        visitors: dayVisits,
      });
    }

    // Monthly data for current year
    const monthlyData = [];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = now.getFullYear();
    for (let month = 0; month < 12; month++) {
      const monthStartDate = new Date(currentYear, month, 1);
      const monthEndDate = new Date(currentYear, month + 1, 0, 23, 59, 59, 999);
      const monthVisits = visits.filter(
        (v) => new Date(v.visit_time) >= monthStartDate && new Date(v.visit_time) <= monthEndDate
      ).length;
      monthlyData.push({
        month: months[month],
        visitors: monthVisits,
      });
    }

    return {
      totalVisitors: visits.length,
      todayVisitors,
      last7DaysVisitors,
      thisMonthVisitors,
      topBrowser: topBrowser ? `${topBrowser[0]} (${topBrowser[1]})` : 'N/A',
      topDevice: topDevice ? `${topDevice[0]} (${topDevice[1]})` : 'N/A',
      topSource: topSource ? `${topSource[0]} (${topSource[1]})` : 'N/A',
      topCountry: topCountry ? `${topCountry[0]} (${topCountry[1]})` : 'N/A',
      dailyData,
      monthlyData,
    };
  }, [visits]);

  // ─────────────────────────────────────────────────
  // Custom Tooltip
  // ─────────────────────────────────────────────────
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-dark-card border border-dark-border p-3.5 rounded-xl text-xs space-y-1 shadow-neon">
          {label && <p className="font-bold text-white font-display mb-1">{label}</p>}
          {payload.map((p: any, i: number) => (
            <p key={i} className="font-mono text-gray-300" style={{ color: p.color }}>
              <span className="uppercase font-semibold">{p.name}:</span> {p.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // ─────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-neon-lime animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading visitor analytics...</p>
        </div>
      </div>
    );
  }

  if (visits.length === 0) {
    return (
      <div className="p-8 space-y-8 select-none">
        <div className="flex flex-col items-center justify-center py-20 bg-dark-card border border-dark-border rounded-3xl p-8 max-w-2xl mx-auto">
          <div className="h-16 w-16 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.1)] mb-6">
            <Globe className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold font-display text-white">No Visitor Data Yet</h2>
          <p className="text-gray-400 text-sm mt-2 text-center max-w-md">
            Analytics will appear here as visitors start accessing your website. Make sure your frontend is running and the analytics tracking is active.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 select-none">
      {/* Title */}
      <div>
        <h2 className="text-3xl font-extrabold font-display text-white tracking-tight">Visitor Analytics</h2>
        <p className="text-sm text-gray-400 mt-1">Real-time website traffic insights and visitor behavior</p>
      </div>

      {/* Filter Buttons */}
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Visitors */}
        <motion.div
          className="bg-dark-card border border-dark-border p-6 rounded-2xl shadow-sm"
          whileHover={{ borderColor: '#C6FF00' }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Total Visitors</span>
            <Users className="h-4 w-4 text-neon-lime" />
          </div>
          <p className="text-3xl font-bold font-display text-white">{stats.totalVisitors}</p>
          <p className="text-xs text-gray-400 mt-2">All-time visits</p>
        </motion.div>

        {/* Today's Visitors */}
        <motion.div
          className="bg-dark-card border border-dark-border p-6 rounded-2xl shadow-sm"
          whileHover={{ borderColor: '#06B6D4' }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Today's Visitors</span>
            <Calendar className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="text-3xl font-bold font-display text-white">{stats.todayVisitors}</p>
          <p className="text-xs text-gray-400 mt-2">Visitors today</p>
        </motion.div>

        {/* Last 7 Days */}
        <motion.div
          className="bg-dark-card border border-dark-border p-6 rounded-2xl shadow-sm"
          whileHover={{ borderColor: '#22C55E' }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Last 7 Days</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="text-3xl font-bold font-display text-white">{stats.last7DaysVisitors}</p>
          <p className="text-xs text-gray-400 mt-2">Weekly total</p>
        </motion.div>

        {/* This Month */}
        <motion.div
          className="bg-dark-card border border-dark-border p-6 rounded-2xl shadow-sm"
          whileHover={{ borderColor: '#D946EF' }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">This Month</span>
            <Monitor className="h-4 w-4 text-fuchsia-400" />
          </div>
          <p className="text-3xl font-bold font-display text-white">{stats.thisMonthVisitors}</p>
          <p className="text-xs text-gray-400 mt-2">Monthly total</p>
        </motion.div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Daily Visitors Chart (Line) */}
        <div className="bg-dark-card border border-dark-border rounded-2xl p-6 h-[380px] flex flex-col">
          <div className="pb-4 border-b border-dark-border/40 mb-4">
            <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-neon-lime" />
              <span>Daily Visitors (Last 7 Days)</span>
            </h3>
            <p className="text-[11px] text-gray-500 mt-0.5">Visitor trends over the past week</p>
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                <XAxis dataKey="day" stroke="#888" fontSize={10} tickLine={false} />
                <YAxis stroke="#888" fontSize={10} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="visitors"
                  stroke="#C6FF00"
                  strokeWidth={2.5}
                  dot={{ fill: '#C6FF00', r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Visitors"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Visitors Chart (Bar) */}
        <div className="bg-dark-card border border-dark-border rounded-2xl p-6 h-[380px] flex flex-col">
          <div className="pb-4 border-b border-dark-border/40 mb-4">
            <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
              <Globe className="h-4 w-4 text-cyan-400" />
              <span>Monthly Visitors (Current Year)</span>
            </h3>
            <p className="text-[11px] text-gray-500 mt-0.5">Monthly distribution of visitors</p>
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                <XAxis dataKey="month" stroke="#888" fontSize={10} tickLine={false} />
                <YAxis stroke="#888" fontSize={10} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="visitors" fill="#06B6D4" radius={[4, 4, 0, 0]} name="Visitors" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Top Browser */}
        <div className="bg-dark-card border border-dark-border p-5 rounded-2xl">
          <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-3">Top Browser</p>
          <p className="text-lg font-bold text-neon-lime font-mono">{stats.topBrowser}</p>
        </div>

        {/* Top Device */}
        <div className="bg-dark-card border border-dark-border p-5 rounded-2xl">
          <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-3">Top Device</p>
          <p className="text-lg font-bold text-cyan-400 font-mono">{stats.topDevice}</p>
        </div>

        {/* Top Traffic Source */}
        <div className="bg-dark-card border border-dark-border p-5 rounded-2xl">
          <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-3">Traffic Source</p>
          <p className="text-lg font-bold text-emerald-400 font-mono">{stats.topSource}</p>
        </div>

        {/* Top Country */}
        <div className="bg-dark-card border border-dark-border p-5 rounded-2xl">
          <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-3">Top Country</p>
          <p className="text-lg font-bold text-fuchsia-400 font-mono truncate">{stats.topCountry}</p>
        </div>
      </div>

      {/* Recent Visitors Table */}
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
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Device
                </th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Browser
                </th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  OS
                </th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Traffic
                </th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Location
                </th>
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
    </div>
  );
}
