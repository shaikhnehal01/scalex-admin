export type LeadStatus = 'NEW LEAD' | 'IN DISCUSSION' | 'CONVERTED' | 'PROJECT DELIVERED';

export type LeadSource = 'Website' | 'WhatsApp' | 'Instagram' | 'Facebook' | 'Referral' | 'Manual';

export interface LeadTimelineEvent {
  id: string;
  leadId: string;
  action: 'created' | 'status_changed' | 'note_added' | 'tag_added' | 'tag_removed' | 'called' | 'whatsapp_sent' | 'email_sent' | 'edited';
  description: string;
  timestamp: string; // ISO string
}

export interface LeadNote {
  id: string;
  leadId: string;
  content: string;
  author: string;
  timestamp: string; // ISO string
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  businessName: string;
  businessType: string;
  service: 'Business Growth Kit' | 'Custom Software Development';
  status: LeadStatus;
  tags: string[];
  notes: string;
  source: LeadSource;
  date: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export interface MonthlyVisitorStats {
  month: string; // "January 2026", "February 2026", etc.
  visitors: number;
  leadsCount: number;
  conversionsCount: number;
}
