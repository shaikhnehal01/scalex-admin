import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  XCircle, 
  Sparkles,
  TrendingUp,
  X,
  LogOut,
  Loader2
} from 'lucide-react';

// Subcomponents
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import DashboardHome from './components/DashboardHome';
import LeadsPage from './components/LeadsPage';
import AddLeadPage from './components/AddLeadPage';
import LeadDetailsPage from './components/LeadDetailsPage';
import AnalyticsPage from './components/AnalyticsPage';
import DatabaseSchemaPage from './components/DatabaseSchemaPage';
import LoginPage from './components/LoginPage';

// Supabase + Auth
import { supabase } from './lib/supabase';
import { getSession, signOut, onAuthStateChange } from './lib/auth';

// Data seeds & Types
import { 
  INITIAL_LEADS, 
  getInitialTimelineEvents, 
  getInitialNotes 
} from './data';
import { Lead, LeadTimelineEvent, LeadNote, LeadStatus } from './types';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

// Map Supabase row → Lead object
const mapRowToLead = (row: any): Lead => ({
  id: row.id,
  name: row.name,
  phone: row.phone || '',
  email: row.email,
  businessName: row.business_name || '',
  businessType: row.business_type || '',
  service: row.service,
  status: row.status as LeadStatus,
  tags: row.tags || [],
  notes: row.notes || '',
  source: row.source,
  date: row.created_at ? row.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export default function App() {
  // ─── AUTH STATE ────────────────────────────────────
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null); // null = loading
  
  // ─── NAVIGATION STATE ──────────────────────────────
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  // ─── FILTER STATE ──────────────────────────────────
  const [selectedMonth, setSelectedMonth] = useState<string>('July 2026');
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');

  // ─── DATA STATE ────────────────────────────────────
  const [leads, setLeads] = useState<Lead[]>([]);
  const [timelineEvents, setTimelineEvents] = useState<LeadTimelineEvent[]>([]);
  const [notesHistory, setNotesHistory] = useState<LeadNote[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [dataLoading, setDataLoading] = useState<boolean>(false);

  // ─── TOAST STATE ───────────────────────────────────
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // ─────────────────────────────────────────────────────
  // 1. AUTH CHECK ON MOUNT
  // ─────────────────────────────────────────────────────
  useEffect(() => {
    getSession().then(({ session }) => {
      setIsAuthenticated(!!session);
      if (session) {
        fetchAllData();
      } else {
        setIsLoading(false);
      }
    });

    // Listen to auth state changes
    const subscription = onAuthStateChange((session) => {
      const loggedIn = !!session;
      setIsAuthenticated(loggedIn);
      if (loggedIn) {
        fetchAllData();
      } else {
        setLeads([]);
        setTimelineEvents([]);
        setNotesHistory([]);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // ─────────────────────────────────────────────────────
  // 2. FETCH ALL DATA FROM SUPABASE
  // ─────────────────────────────────────────────────────
  const fetchAllData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Fetch leads
      const { data: leadsData, error: leadsError } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (leadsError) throw leadsError;

      const mappedLeads = (leadsData || []).map(mapRowToLead);

      // If no leads in DB yet, seed with initial data
      if (mappedLeads.length === 0) {
        setLeads(INITIAL_LEADS);
        setTimelineEvents(getInitialTimelineEvents(INITIAL_LEADS));
        setNotesHistory(getInitialNotes(INITIAL_LEADS));
      } else {
        setLeads(mappedLeads);
        
        // Fetch timeline events
        const { data: timelineData } = await supabase
          .from('lead_timeline')
          .select('*')
          .order('created_at', { ascending: false });
        
        setTimelineEvents((timelineData || []).map((t: any) => ({
          id: t.id,
          leadId: t.lead_id,
          action: t.action,
          description: t.description,
          timestamp: t.created_at,
        })));

        // Fetch notes
        const { data: notesData } = await supabase
          .from('lead_notes')
          .select('*')
          .order('created_at', { ascending: false });

        setNotesHistory((notesData || []).map((n: any) => ({
          id: n.id,
          leadId: n.lead_id,
          content: n.content,
          author: n.author || 'Admin',
          timestamp: n.created_at,
        })));
      }
    } catch (err: any) {
      console.error('Error fetching data:', err);
      addToast('error', 'Data Fetch Failed', 'Could not load leads from database. Check console.');
      // Fallback to local data
      setLeads(INITIAL_LEADS);
      setTimelineEvents(getInitialTimelineEvents(INITIAL_LEADS));
      setNotesHistory(getInitialNotes(INITIAL_LEADS));
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ─────────────────────────────────────────────────────
  // 3. REAL-TIME SUBSCRIPTION
  // ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated) return;

    const channel = supabase
      .channel('leads-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'leads' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newLead = mapRowToLead(payload.new);
            setLeads((prev) => {
              // Avoid duplicate
              if (prev.find((l) => l.id === newLead.id)) return prev;
              return [newLead, ...prev];
            });
            addToast('success', '🚀 New Lead!', `${newLead.name} just submitted an inquiry from the website!`);
          } else if (payload.eventType === 'UPDATE') {
            const updatedLead = mapRowToLead(payload.new);
            setLeads((prev) =>
              prev.map((l) => (l.id === updatedLead.id ? updatedLead : l))
            );
          } else if (payload.eventType === 'DELETE') {
            setLeads((prev) => prev.filter((l) => l.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isAuthenticated]);

  // ─────────────────────────────────────────────────────
  // 4. SEARCH REDIRECT
  // ─────────────────────────────────────────────────────
  useEffect(() => {
    if (globalSearchQuery.trim() && activeTab !== 'leads' && activeTab !== 'dashboard') {
      setActiveTab('leads');
    }
  }, [globalSearchQuery]);

  // ─────────────────────────────────────────────────────
  // 5. TOAST HELPERS
  // ─────────────────────────────────────────────────────
  const addToast = (type: Toast['type'], title: string, message: string) => {
    const newToast: Toast = {
      id: `toast-${Date.now()}-${Math.random()}`,
      type,
      title,
      message
    };
    setToasts((prev) => [...prev, newToast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
    }, 5000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Simulated shimmer reload
  const triggerSimulateLoader = async () => {
    setDataLoading(true);
    await fetchAllData();
    setDataLoading(false);
    addToast('success', 'Workspace Synced', 'Successfully fetched real-time data from Supabase.');
  };

  // ─────────────────────────────────────────────────────
  // 6. LOGOUT
  // ─────────────────────────────────────────────────────
  const handleLogout = async () => {
    await signOut();
    setIsAuthenticated(false);
    setLeads([]);
    setActiveTab('dashboard');
  };

  // ─────────────────────────────────────────────────────
  // 7. DATABASE MUTATORS (SUPABASE CRUD)
  // ─────────────────────────────────────────────────────

  // ADD NEW LEAD
  const handleAddLead = async (newLeadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const { data, error } = await supabase
        .from('leads')
        .insert([{
          name: newLeadData.name,
          phone: newLeadData.phone,
          email: newLeadData.email,
          business_name: newLeadData.businessName,
          business_type: newLeadData.businessType,
          service: newLeadData.service,
          status: newLeadData.status,
          notes: newLeadData.notes,
          source: newLeadData.source,
          tags: newLeadData.tags || [],
        }])
        .select()
        .single();

      if (error) throw error;

      const finalNewLead = mapRowToLead(data);
      setLeads((prev) => [finalNewLead, ...prev]);

      // Add timeline event
      await supabase.from('lead_timeline').insert([{
        lead_id: finalNewLead.id,
        action: 'created',
        description: `Lead registration established via ${newLeadData.source} for ${newLeadData.service}.`,
      }]);

      // Add initial note if present
      if (newLeadData.notes) {
        await supabase.from('lead_notes').insert([{
          lead_id: finalNewLead.id,
          content: newLeadData.notes,
          author: 'Admin',
        }]);
      }

      addToast('success', 'Lead Added Successfully', `${newLeadData.name} was added to the CRM pipeline.`);
      setActiveTab('leads');
    } catch (err: any) {
      console.error('Add lead error:', err);
      addToast('error', 'Add Lead Failed', 'Could not save lead to database.');
    }
  };

  // UPDATE EXISTING LEAD
  const handleUpdateLead = async (updatedLead: Lead) => {
    try {
      const { error } = await supabase
        .from('leads')
        .update({
          name: updatedLead.name,
          phone: updatedLead.phone,
          email: updatedLead.email,
          business_name: updatedLead.businessName,
          business_type: updatedLead.businessType,
          service: updatedLead.service,
          status: updatedLead.status,
          notes: updatedLead.notes,
          source: updatedLead.source,
          tags: updatedLead.tags || [],
          updated_at: new Date().toISOString(),
        })
        .eq('id', updatedLead.id);

      if (error) throw error;

      setLeads((prev) => prev.map((l) => (l.id === updatedLead.id ? updatedLead : l)));
      addToast('info', 'Lead Profile Updated', `Details for ${updatedLead.name} have been updated.`);
    } catch (err: any) {
      console.error('Update lead error:', err);
      addToast('error', 'Update Failed', 'Could not update lead in database.');
    }
  };

  // DELETE LEAD
  const handleDeleteLead = async (leadId: string) => {
    const targetLead = leads.find((l) => l.id === leadId);
    try {
      const { error } = await supabase.from('leads').delete().eq('id', leadId);
      if (error) throw error;

      setLeads((prev) => prev.filter((l) => l.id !== leadId));
      setTimelineEvents((prev) => prev.filter((evt) => evt.leadId !== leadId));
      setNotesHistory((prev) => prev.filter((n) => n.leadId !== leadId));

      if (selectedLeadId === leadId) {
        setSelectedLeadId(null);
        setActiveTab('leads');
      }

      addToast('error', 'Lead Deleted', `${targetLead ? targetLead.name : 'Lead'} was removed from CRM.`);
    } catch (err: any) {
      console.error('Delete lead error:', err);
      addToast('error', 'Delete Failed', 'Could not delete lead from database.');
    }
  };

  // ADD TIMELINE EVENT
  const handleAddTimelineEvent = async (
    leadId: string,
    action: LeadTimelineEvent['action'],
    description: string
  ) => {
    try {
      const { data, error } = await supabase
        .from('lead_timeline')
        .insert([{ lead_id: leadId, action, description }])
        .select()
        .single();

      if (error) throw error;

      const newEvt: LeadTimelineEvent = {
        id: data.id,
        leadId: data.lead_id,
        action: data.action,
        description: data.description,
        timestamp: data.created_at,
      };
      setTimelineEvents((prev) => [newEvt, ...prev]);

      if (action === 'status_changed') {
        addToast('info', 'Status Updated', description);
      }
    } catch (err: any) {
      console.error('Timeline event error:', err);
    }
  };

  // ADD NOTE
  const handleAddNote = async (leadId: string, content: string) => {
    try {
      const { data, error } = await supabase
        .from('lead_notes')
        .insert([{ lead_id: leadId, content, author: 'Admin' }])
        .select()
        .single();

      if (error) throw error;

      const newNote: LeadNote = {
        id: data.id,
        leadId: data.lead_id,
        content: data.content,
        author: data.author,
        timestamp: data.created_at,
      };
      setNotesHistory((prev) => [newNote, ...prev]);
      addToast('success', 'Note Saved', 'Your note has been saved to the CRM.');
    } catch (err: any) {
      console.error('Add note error:', err);
      addToast('error', 'Note Failed', 'Could not save note to database.');
    }
  };

  // Quick detail launcher
  const handleOpenLeadDetails = (leadId: string) => {
    setSelectedLeadId(leadId);
    setActiveTab('lead-detail');
  };

  // Find active lead
  const activeLead = leads.find((l) => l.id === selectedLeadId);

  // ─────────────────────────────────────────────────────
  // 8. PAGE RENDERER
  // ─────────────────────────────────────────────────────
  const renderActivePage = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardHome
            leads={leads}
            selectedMonth={selectedMonth}
            timelineEvents={timelineEvents}
            onNavigateToTab={(tab) => {
              setActiveTab(tab);
              setSelectedLeadId(null);
            }}
            onOpenLead={handleOpenLeadDetails}
          />
        );
      case 'leads':
        return (
          <LeadsPage
            leads={leads}
            onOpenLead={handleOpenLeadDetails}
            onDeleteLead={handleDeleteLead}
            onNavigateToTab={(tab) => {
              setActiveTab(tab);
              setSelectedLeadId(null);
            }}
          />
        );
      case 'add-lead':
        return (
          <AddLeadPage
            onAddLead={handleAddLead}
            onCancel={() => {
              setActiveTab('leads');
              setSelectedLeadId(null);
            }}
          />
        );
      case 'lead-detail':
        if (!activeLead) {
          return (
            <div className="p-8 text-center">
              <p className="text-red-400">Lead record could not be found or was deleted.</p>
              <button
                onClick={() => setActiveTab('leads')}
                className="mt-4 px-4 py-2 bg-neon-lime text-black rounded-xl text-xs font-semibold"
              >
                Return to Directory
              </button>
            </div>
          );
        }
        return (
          <LeadDetailsPage
            lead={activeLead}
            timelineEvents={timelineEvents}
            notesHistory={notesHistory}
            onBack={() => {
              setActiveTab('leads');
              setSelectedLeadId(null);
            }}
            onUpdateLead={handleUpdateLead}
            onAddTimelineEvent={handleAddTimelineEvent}
            onAddNote={handleAddNote}
            onDeleteLead={handleDeleteLead}
          />
        );
      case 'analytics':
        return <AnalyticsPage leads={leads} />;
      case 'schema':
        return <DatabaseSchemaPage />;
      default:
        return <div className="p-8 text-gray-400">Section not implemented yet.</div>;
    }
  };

  // ─────────────────────────────────────────────────────
  // 9. SHIMMER LOADER
  // ─────────────────────────────────────────────────────
  const renderShimmerSkeletons = () => (
    <div className="p-8 space-y-8 select-none">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <div className="h-8 w-48 bg-dark-card border border-dark-border rounded-xl shimmer-anim" />
          <div className="h-4 w-72 bg-dark-card border border-dark-border rounded-lg shimmer-anim" />
        </div>
        <div className="h-10 w-28 bg-dark-card border border-dark-border rounded-xl shimmer-anim" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-dark-card border border-dark-border p-6 rounded-2xl h-32 space-y-4">
            <div className="flex justify-between">
              <div className="h-3 w-16 bg-black/40 border border-dark-border rounded shimmer-anim" />
              <div className="h-7 w-7 bg-black/40 border border-dark-border rounded shimmer-anim" />
            </div>
            <div className="h-8 w-24 bg-black/40 border border-dark-border rounded-lg shimmer-anim" />
            <div className="h-3.5 w-32 bg-black/40 border border-dark-border rounded shimmer-anim" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 bg-dark-card border border-dark-border rounded-2xl p-6 h-96 space-y-4">
          <div className="flex justify-between border-b border-dark-border/40 pb-4">
            <div className="h-5 w-32 bg-black/40 border border-dark-border rounded shimmer-anim" />
            <div className="h-5 w-16 bg-black/40 border border-dark-border rounded shimmer-anim" />
          </div>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-14 bg-black/20 border border-dark-border/30 rounded-xl shimmer-anim" />
          ))}
        </div>
        <div className="bg-dark-card border border-dark-border rounded-2xl p-6 h-96 space-y-4">
          <div className="h-5 w-32 bg-black/40 border border-dark-border rounded shimmer-anim" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-16 bg-black/20 border border-dark-border/30 rounded-xl shimmer-anim" />
          ))}
        </div>
      </div>
    </div>
  );

  // ─────────────────────────────────────────────────────
  // 10. RENDER
  // ─────────────────────────────────────────────────────

  // Auth loading state
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-[#030305] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-[#ccff00] animate-spin" />
          <p className="text-neutral-500 text-sm font-sans">Initializing ScaleX CRM...</p>
        </div>
      </div>
    );
  }

  // Not authenticated → show login
  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  // Authenticated → show dashboard
  return (
    <div className="min-h-screen bg-dark-bg text-gray-200 flex flex-col md:flex-row font-sans relative antialiased selection:bg-neon-lime selection:text-black">

      {/* 1. LEFT NAVIGATION SIDEBAR */}
      <Sidebar
        activeTab={activeTab === 'lead-detail' ? 'leads' : activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setSelectedLeadId(null);
        }}
        onSimulateLoader={triggerSimulateLoader}
        onLogout={handleLogout}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobileMenu={() => setIsMobileSidebarOpen(false)}
      />

      {/* 2. RIGHT CONTENT WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0 bg-dark-bg overflow-x-hidden">

        {/* Top Header Navbar */}
        <Navbar
          selectedMonth={selectedMonth}
          setSelectedMonth={setSelectedMonth}
          globalSearchQuery={globalSearchQuery}
          setGlobalSearchQuery={setGlobalSearchQuery}
          timelineEvents={timelineEvents}
          onOpenLead={handleOpenLeadDetails}
          onMenuToggle={() => setIsMobileSidebarOpen((prev) => !prev)}
        />

        {/* Dynamic Inner Page */}
        <main className="flex-1 overflow-y-auto">
          {isLoading || dataLoading ? (
            renderShimmerSkeletons()
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeTab}-${selectedMonth}-${selectedLeadId}`}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
              >
                {renderActivePage()}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      {/* 3. FLOATING TOAST CONTAINER */}
      <div className="fixed top-6 right-6 z-50 pointer-events-none space-y-3 w-80 max-w-full">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className="pointer-events-auto bg-dark-card border border-dark-border rounded-2xl p-4 shadow-neon flex items-start gap-3"
            >
              <div className="mt-0.5 shrink-0">
                {toast.type === 'success' && <Sparkles className="h-4.5 w-4.5 text-neon-lime" />}
                {toast.type === 'error' && <XCircle className="h-4.5 w-4.5 text-red-400" />}
                {toast.type === 'info' && <TrendingUp className="h-4.5 w-4.5 text-cyan-400" />}
              </div>
              <div className="flex-1 text-left min-w-0">
                <h4 className="text-xs font-bold text-white font-display">{toast.title}</h4>
                <p className="text-[11px] text-gray-400 font-light leading-relaxed mt-1">{toast.message}</p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-gray-500 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
