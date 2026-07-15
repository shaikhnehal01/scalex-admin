import { Lead, MonthlyVisitorStats, LeadTimelineEvent, LeadNote } from './types';

export const SUPABASE_SCHEMA_SQL = `-- ScaleX Business Growth Kit - Premium Supabase/Postgres Schema
-- Production-ready database design with relationships, foreign keys, RLS, and indexes.

-- 1. Create leads table
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    email VARCHAR(255) NOT NULL,
    business_name VARCHAR(255),
    business_type VARCHAR(100),
    service VARCHAR(100) NOT NULL, -- 'Business Growth Kit' | 'Custom Software Development'
    status VARCHAR(50) NOT NULL DEFAULT 'NEW LEAD', -- 'NEW LEAD' | 'IN DISCUSSION' | 'CONVERTED' | 'PROJECT DELIVERED' | 'LOST'
    notes TEXT,
    source VARCHAR(50) NOT NULL, -- 'Website' | 'WhatsApp' | 'Instagram' | 'Facebook' | 'Referral' | 'Manual'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Create tags table (Many-to-One / Tag Mapping)
CREATE TABLE lead_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
    tag_name VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. Create notes table for detailed communication thread
CREATE TABLE lead_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    author VARCHAR(100) DEFAULT 'Admin' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. Create timeline table for logging status history & interactions
CREATE TABLE lead_timeline (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL, -- 'created', 'status_changed', 'note_added', 'called', 'whatsapp_sent', etc.
    description TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. Create website visitors table (Analytics summary)
CREATE TABLE website_visitors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    month VARCHAR(50) UNIQUE NOT NULL, -- e.g. 'January 2026'
    visitors INT NOT NULL DEFAULT 0,
    leads_count INT NOT NULL DEFAULT 0,
    conversions_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security (RLS) for Supabase security best practices
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_visitors ENABLE ROW LEVEL SECURITY;

-- Create policies for Admin Access (Only authenticated dashboard users)
CREATE POLICY "Admin full access on leads" ON leads FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin full access on lead_tags" ON lead_tags FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin full access on lead_notes" ON lead_notes FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin full access on lead_timeline" ON lead_timeline FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin full access on website_visitors" ON website_visitors FOR ALL TO authenticated USING (true);

-- Create indexes for extremely fast query execution
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_created_at ON leads(created_at);
CREATE INDEX idx_lead_tags_lead_id ON lead_tags(lead_id);
CREATE INDEX idx_lead_notes_lead_id ON lead_notes(lead_id);
CREATE INDEX idx_lead_timeline_lead_id ON lead_timeline(lead_id);
`;

export const MONTHS_LIST = [
  'January 2026',
  'February 2026',
  'March 2026',
  'April 2026',
  'May 2026',
  'June 2026',
  'July 2026',
  'August 2026',
];

export const INITIAL_VISITORS_STATS: Record<string, MonthlyVisitorStats> = {
  'January 2026': { month: 'January 2026', visitors: 1980, leadsCount: 92, conversionsCount: 22 },
  'February 2026': { month: 'February 2026', visitors: 2240, leadsCount: 110, conversionsCount: 26 },
  'March 2026': { month: 'March 2026', visitors: 2850, leadsCount: 134, conversionsCount: 32 },
  'April 2026': { month: 'April 2026', visitors: 3100, leadsCount: 145, conversionsCount: 37 },
  'May 2026': { month: 'May 2026', visitors: 3290, leadsCount: 149, conversionsCount: 39 },
  'June 2026': { month: 'June 2026', visitors: 3380, leadsCount: 154, conversionsCount: 40 },
  'July 2026': { month: 'July 2026', visitors: 3420, leadsCount: 158, conversionsCount: 41 },
  'August 2026': { month: 'August 2026', visitors: 3800, leadsCount: 175, conversionsCount: 48 },
};

// Realistic baseline leads list
export const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead-1',
    name: 'Rahul Sharma',
    phone: '+91 98765 43210',
    email: 'rahul.sharma@drclinic.in',
    businessName: 'Sharma Dental Clinic',
    businessType: 'Clinic',
    service: 'Business Growth Kit',
    status: 'CONVERTED',
    tags: ['Gym', 'High Priority', 'Interested'],
    notes: 'Requires custom appointment automation and localized Facebook ad setup. Client paid the invoice on March 15th.',
    source: 'Manual',
    date: '2026-03-12',
    createdAt: '2026-03-12T10:15:00Z',
    updatedAt: '2026-03-15T16:30:00Z',
  },
  {
    id: 'lead-2',
    name: 'Sarah Jenkins',
    phone: '+1 (555) 234-5678',
    email: 'sarah@jenkinsmindset.com',
    businessName: 'Jenkins Coaching Services',
    businessType: 'Coaching',
    service: 'Custom Software Development',
    status: 'IN DISCUSSION',
    tags: ['Coaching', 'High Priority', 'Follow Up'],
    notes: 'Discussing high-end custom web application with client dashboards and payment portals. Sent a comprehensive proposal on June 28.',
    source: 'Instagram',
    date: '2026-06-25',
    createdAt: '2026-06-25T14:22:00Z',
    updatedAt: '2026-06-28T11:45:00Z',
  },
  {
    id: 'lead-3',
    name: 'Marcus Vance',
    phone: '+1 (555) 876-5432',
    email: 'marcus@vancefit.com',
    businessName: 'Vance Performance Gym',
    businessType: 'Gym',
    service: 'Business Growth Kit',
    status: 'PROJECT DELIVERED',
    tags: ['Gym', 'Urgent'],
    notes: 'SaaS kit deployed with instant WhatsApp funnel and social media automations. Fully delivered ahead of schedule. Client gave a 5-star review.',
    source: 'Website',
    date: '2026-04-05',
    createdAt: '2026-04-05T09:00:00Z',
    updatedAt: '2026-04-20T18:10:00Z',
  },
  {
    id: 'lead-4',
    name: 'Dr. Priya Patel',
    phone: '+1 (555) 345-6789',
    email: 'contact@patelcare.com',
    businessName: 'Patel Pediatric Care',
    businessType: 'Clinic',
    service: 'Business Growth Kit',
    status: 'NEW LEAD',
    tags: ['Clinic', 'Call Tomorrow'],
    notes: 'Inquiry received about the digital patient intake workflow optimization. Wants to schedule a discovery call tomorrow.',
    source: 'WhatsApp',
    date: '2026-07-14', // Current day in metadata
    createdAt: '2026-07-14T02:21:00-07:00', // 2 mins ago!
    updatedAt: '2026-07-14T02:21:00-07:00',
  },
  {
    id: 'lead-5',
    name: 'Michael Chen',
    phone: '+65 9123 4567',
    email: 'michael@chenescapes.com',
    businessName: 'Chen Luxury Travel',
    businessType: 'Travel',
    service: 'Custom Software Development',
    status: 'CONVERTED',
    tags: ['Travel', 'Interested'],
    notes: 'Needs custom booking engine integration. Paid initial 50% deposit on May 18. Project kicked off successfully.',
    source: 'Referral',
    date: '2026-05-10',
    createdAt: '2026-05-10T11:30:00Z',
    updatedAt: '2026-05-18T15:20:00Z',
  },
  {
    id: 'lead-6',
    name: 'Sophia Martinez',
    phone: '+1 (555) 765-4321',
    email: 'sophia@martinezrealestate.com',
    businessName: 'Martinez Properties',
    businessType: 'Real Estate',
    service: 'Business Growth Kit',
    status: 'IN DISCUSSION',
    tags: ['Real Estate', 'Interested'],
    notes: 'Wants lead capturing website + instant WhatsApp notifications. Reviewing budget constraints.',
    source: 'Facebook',
    date: '2026-07-13',
    createdAt: '2026-07-13T16:40:00-07:00',
    updatedAt: '2026-07-14T01:10:00-07:00',
  },
  {
    id: 'lead-7',
    name: 'David O\'Connor',
    phone: '+353 87 123 4567',
    email: 'david@oconnorconsulting.ie',
    businessName: 'O\'Connor Business Growth',
    businessType: 'Coaching',
    service: 'Custom Software Development',
    status: 'NEW LEAD',
    tags: ['Coaching', 'High Priority'],
    notes: 'Needs custom CRM sync with Microsoft Dynamics. High-value target.',
    source: 'Website',
    date: '2026-07-12',
    createdAt: '2026-07-12T08:15:00-07:00',
    updatedAt: '2026-07-12T08:15:00-07:00',
  },
  {
    id: 'lead-8',
    name: 'Emily Watson',
    phone: '+1 (555) 456-7890',
    email: 'emily@watsonwellness.com',
    businessName: 'Watson Wellness Hub',
    businessType: 'Clinic',
    service: 'Business Growth Kit',
    status: 'CONVERTED',
    tags: ['Clinic', 'Follow Up'],
    notes: 'Gym and Wellness SaaS growth package. Client converted on March 28th after a product demo.',
    source: 'Website',
    date: '2026-03-20',
    createdAt: '2026-03-20T13:10:00Z',
    updatedAt: '2026-03-28T14:00:00Z',
  },
  {
    id: 'lead-9',
    name: 'Vikram Mehta',
    phone: '+91 99887 76655',
    email: 'vikram@mehtaholiday.com',
    businessName: 'Mehta Travel Desk',
    businessType: 'Travel',
    service: 'Business Growth Kit',
    status: 'NEW LEAD',
    tags: ['Travel'],
    notes: 'Inquired through contact page about the automated travel lead qualifier funnel.',
    source: 'Website',
    date: '2026-07-14',
    createdAt: '2026-07-14T01:30:00-07:00',
    updatedAt: '2026-07-14T01:30:00-07:00',
  },
  {
    id: 'lead-10',
    name: 'Amara Okafor',
    phone: '+234 803 123 4567',
    email: 'amara@okaforclinics.com',
    businessName: 'Okafor Specialist Hospital',
    businessType: 'Clinic',
    service: 'Custom Software Development',
    status: 'IN DISCUSSION',
    tags: ['Clinic', 'Urgent', 'Call Tomorrow'],
    notes: 'Needs highly secure custom patient portal. Currently discussing HIPPA compliance constraints.',
    source: 'Referral',
    date: '2026-07-10',
    createdAt: '2026-07-10T10:00:00-07:00',
    updatedAt: '2026-07-13T12:00:00-07:00',
  },
  {
    id: 'lead-11',
    name: 'Thomas Mueller',
    phone: '+49 171 1234567',
    email: 't.mueller@fitberlin.de',
    businessName: 'Mueller Functional Fitness',
    businessType: 'Gym',
    service: 'Business Growth Kit',
    status: 'PROJECT DELIVERED',
    tags: ['Gym'],
    notes: 'Growth funnel set up completed and training delivered. The client is highly satisfied and seeing an 18% increase in signups.',
    source: 'Instagram',
    date: '2026-02-15',
    createdAt: '2026-02-15T11:40:00Z',
    updatedAt: '2026-02-28T15:10:00Z',
  },
  {
    id: 'lead-12',
    name: 'Jessica Taylor',
    phone: '+1 (555) 567-8901',
    email: 'jess@taylorcoaching.co',
    businessName: 'Taylor Professional Coaching',
    businessType: 'Coaching',
    service: 'Business Growth Kit',
    status: 'NEW LEAD',
    tags: ['Coaching'],
    notes: 'Wants automated Instagram DM workflow to capture leads for masterclass registration.',
    source: 'Instagram',
    date: '2026-07-14',
    createdAt: '2026-07-14T00:15:00-07:00',
    updatedAt: '2026-07-14T00:15:00-07:00',
  },
  {
    id: 'lead-13',
    name: 'Elena Rostova',
    phone: '+7 901 123 45 67',
    email: 'elena@rostovatravel.ru',
    businessName: 'Rostova Global Expeditions',
    businessType: 'Travel',
    service: 'Custom Software Development',
    status: 'IN DISCUSSION',
    tags: ['Travel', 'Follow Up'],
    notes: 'Wants travel booking API integration. Follow up email sent on July 9th.',
    source: 'Facebook',
    date: '2026-07-05',
    createdAt: '2026-07-05T09:12:00-07:00',
    updatedAt: '2026-07-09T14:30:00-07:00',
  },
  {
    id: 'lead-14',
    name: 'Arthur Pendelton',
    phone: '+1 (555) 678-9012',
    email: 'arthur@pendeltonmanors.com',
    businessName: 'Pendelton Estates',
    businessType: 'Real Estate',
    service: 'Business Growth Kit',
    status: 'CONVERTED',
    tags: ['Real Estate', 'High Priority'],
    notes: 'Inquired on January 12. Paid growth kit licensing invoice on January 22.',
    source: 'Website',
    date: '2026-01-12',
    createdAt: '2026-01-12T14:30:00Z',
    updatedAt: '2026-01-22T10:00:00Z',
  },
  {
    id: 'lead-15',
    name: 'Kofi Mensah',
    phone: '+233 24 123 4567',
    email: 'kofi@mensahclinics.com',
    businessName: 'Mensah Physiotherapy Center',
    businessType: 'Clinic',
    service: 'Business Growth Kit',
    status: 'PROJECT DELIVERED',
    tags: ['Clinic'],
    notes: 'Completed clinic growth campaign. The integration of Whatsapp scheduling is fully operational.',
    source: 'Referral',
    date: '2026-05-02',
    createdAt: '2026-05-02T10:00:00Z',
    updatedAt: '2026-05-25T16:00:00Z',
  }
];

// Helper to get prebuilt timeline events for our baseline leads
export const getInitialTimelineEvents = (leads: Lead[]): LeadTimelineEvent[] => {
  const events: LeadTimelineEvent[] = [];
  leads.forEach(lead => {
    // Lead created event
    events.push({
      id: `evt-${lead.id}-created`,
      leadId: lead.id,
      action: 'created',
      description: `Inquiry received via ${lead.source} for ${lead.service}.`,
      timestamp: lead.createdAt,
    });

    // If status is not NEW, add updates
    if (lead.status === 'IN DISCUSSION') {
      events.push({
        id: `evt-${lead.id}-discussion`,
        leadId: lead.id,
        action: 'status_changed',
        description: 'Status changed from NEW LEAD to IN DISCUSSION. Commenced follow-up.',
        timestamp: lead.updatedAt,
      });
    } else if (lead.status === 'CONVERTED') {
      events.push({
        id: `evt-${lead.id}-discussion`,
        leadId: lead.id,
        action: 'status_changed',
        description: 'Status changed from NEW LEAD to IN DISCUSSION.',
        timestamp: lead.createdAt, // simulated timestamp shortly after
      });
      events.push({
        id: `evt-${lead.id}-converted`,
        leadId: lead.id,
        action: 'status_changed',
        description: 'Status changed to CONVERTED. Customer profile activated and first payment logged.',
        timestamp: lead.updatedAt,
      });
    } else if (lead.status === 'PROJECT DELIVERED') {
      events.push({
        id: `evt-${lead.id}-discussion`,
        leadId: lead.id,
        action: 'status_changed',
        description: 'Status changed from NEW LEAD to IN DISCUSSION.',
        timestamp: lead.createdAt,
      });
      events.push({
        id: `evt-${lead.id}-converted`,
        leadId: lead.id,
        action: 'status_changed',
        description: 'Status changed to CONVERTED.',
        timestamp: lead.createdAt, // short delay
      });
      events.push({
        id: `evt-${lead.id}-delivered`,
        leadId: lead.id,
        action: 'status_changed',
        description: 'Status changed to PROJECT DELIVERED. Digital assets transferred and growth kit deployment finalized.',
        timestamp: lead.updatedAt,
      });
    }
  });

  return events;
};

export const getInitialNotes = (leads: Lead[]): LeadNote[] => {
  const notes: LeadNote[] = [];
  leads.forEach(lead => {
    if (lead.notes) {
      notes.push({
        id: `note-${lead.id}-init`,
        leadId: lead.id,
        content: lead.notes,
        author: 'Admin',
        timestamp: lead.updatedAt,
      });
    }
  });
  return notes;
};
