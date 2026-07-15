import { supabase } from './supabase';

export interface VisitRecord {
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

export async function fetchAllVisits(): Promise<VisitRecord[]> {
  try {
    const { data, error } = await supabase
      .from('website_visits')
      .select('*')
      .order('visit_time', { ascending: false });

    if (error) {
      console.error('[Analytics] Error fetching visits:', error);
      return [];
    }

    return data || [];
  } catch (err) {
    console.error('[Analytics] Exception fetching visits:', err);
    return [];
  }
}

export function getVisitStats(visits: VisitRecord[]) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const today_visits = visits.filter((v) => new Date(v.visit_time) >= today);

  const sevenDaysAgo = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000);
  const last7days_visits = visits.filter((v) => new Date(v.visit_time) >= sevenDaysAgo);

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const thismonth_visits = visits.filter((v) => new Date(v.visit_time) >= monthStart);

  return {
    totalVisitors: visits.length,
    todayVisitors: today_visits.length,
    last7DaysVisitors: last7days_visits.length,
    thisMonthVisitors: thismonth_visits.length,
  };
}

export function getVisitsInRange(visits: VisitRecord[], startDate: Date, endDate: Date): VisitRecord[] {
  return visits.filter((v) => {
    const visitDate = new Date(v.visit_time);
    return visitDate >= startDate && visitDate <= endDate;
  });
}

export function getDeviceBreakdown(visits: VisitRecord[]) {
  const breakdown: Record<string, number> = {};
  visits.forEach((v) => {
    const device = v.device_type || 'Unknown';
    breakdown[device] = (breakdown[device] || 0) + 1;
  });
  return breakdown;
}

export function getBrowserBreakdown(visits: VisitRecord[]) {
  const breakdown: Record<string, number> = {};
  visits.forEach((v) => {
    const browser = v.browser || 'Unknown';
    breakdown[browser] = (breakdown[browser] || 0) + 1;
  });
  return breakdown;
}

export function getTrafficSourceBreakdown(visits: VisitRecord[]) {
  const breakdown: Record<string, number> = {};
  visits.forEach((v) => {
    const source = v.traffic_source || 'Direct';
    breakdown[source] = (breakdown[source] || 0) + 1;
  });
  return breakdown;
}
