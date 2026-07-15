import React, { useState, useMemo } from 'react';
import { 
  ArrowLeft, 
  Phone, 
  MessageSquare, 
  Mail, 
  Trash2, 
  Clock, 
  Tag as TagIcon, 
  Calendar, 
  Plus, 
  X, 
  Edit, 
  Save, 
  AlertCircle,
  TrendingUp,
  Sparkles,
  Award,
  BookOpen,
  CheckCircle,
  FileText,
  User,
  ExternalLink,
  MessageCircle,
  Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Lead, LeadStatus, LeadSource, LeadTimelineEvent, LeadNote } from '../types';

interface LeadDetailsPageProps {
  lead: Lead;
  timelineEvents: LeadTimelineEvent[];
  notesHistory: LeadNote[];
  onBack: () => void;
  onUpdateLead: (updatedLead: Lead) => void;
  onAddTimelineEvent: (leadId: string, action: LeadTimelineEvent['action'], description: string) => void;
  onAddNote: (leadId: string, content: string) => void;
  onDeleteLead: (leadId: string) => void;
}

export default function LeadDetailsPage({
  lead,
  timelineEvents,
  notesHistory,
  onBack,
  onUpdateLead,
  onAddTimelineEvent,
  onAddNote,
  onDeleteLead
}: LeadDetailsPageProps) {
  
  // Tab control inside details
  const [activeSubTab, setActiveSubTab] = useState<'timeline' | 'notes'>('timeline');
  
  // Edit mode controls
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedName, setEditedName] = useState(lead.name);
  const [editedPhone, setEditedPhone] = useState(lead.phone);
  const [editedEmail, setEditedEmail] = useState(lead.email);
  const [editedBusinessName, setEditedBusinessName] = useState(lead.businessName);
  const [editedBusinessType, setEditedBusinessType] = useState(lead.businessType);
  const [editedService, setEditedService] = useState(lead.service);
  const [editedSource, setEditedSource] = useState(lead.source);
  
  // New Note state
  const [newNoteContent, setNewNoteContent] = useState('');
  
  // New tag state
  const [newTagInput, setNewTagInput] = useState('');

  // Simulators popups state
  const [showCallSimulator, setShowCallSimulator] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [callTimerId, setCallTimerId] = useState<any>(null);
  const [callNotes, setCallNotes] = useState('');
  
  const [showWhatsappSimulator, setShowWhatsappSimulator] = useState(false);
  const [whatsappTemplate, setWhatsappTemplate] = useState('proposal');
  const [customWhatsappText, setCustomWhatsappText] = useState('');
  
  const [showEmailSimulator, setShowEmailSimulator] = useState(false);
  const [emailSubject, setEmailSubject] = useState(`ScaleX Growth Proposal - ${lead.businessName}`);
  const [emailBody, setEmailBody] = useState('');

  // 1. Filtered timelines for this lead
  const leadTimeline = useMemo(() => {
    return timelineEvents
      .filter(evt => evt.leadId === lead.id)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [timelineEvents, lead.id]);

  // 2. Filtered notes for this lead
  const leadNotesList = useMemo(() => {
    return notesHistory
      .filter(n => n.leadId === lead.id)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [notesHistory, lead.id]);

  // Handle status update and log automatically
  const handleStatusChange = (newStatus: LeadStatus) => {
    if (newStatus === lead.status) return;
    
    const prevStatus = lead.status;
    const updatedLead: Lead = {
      ...lead,
      status: newStatus,
      updatedAt: new Date().toISOString()
    };
    
    onUpdateLead(updatedLead);
    
    // Auto record in timeline
    onAddTimelineEvent(
      lead.id, 
      'status_changed', 
      `Workflow status transitioned from ${prevStatus} to ${newStatus}.`
    );
  };

  // Add tag in details
  const handleAddTag = () => {
    const text = newTagInput.trim();
    if (text && !lead.tags.includes(text)) {
      const updatedLead = {
        ...lead,
        tags: [...lead.tags, text],
        updatedAt: new Date().toISOString()
      };
      onUpdateLead(updatedLead);
      onAddTimelineEvent(lead.id, 'tag_added', `Added custom tag: "${text}"`);
    }
    setNewTagInput('');
  };

  // Remove tag in details
  const handleRemoveTag = (tagText: string) => {
    const updatedLead = {
      ...lead,
      tags: lead.tags.filter(t => t !== tagText),
      updatedAt: new Date().toISOString()
    };
    onUpdateLead(updatedLead);
    onAddTimelineEvent(lead.id, 'tag_removed', `Removed tag: "${tagText}"`);
  };

  // Save Lead profile updates
  const handleSaveProfile = () => {
    const updatedLead: Lead = {
      ...lead,
      name: editedName.trim(),
      phone: editedPhone.trim(),
      email: editedEmail.trim(),
      businessName: editedBusinessName.trim(),
      businessType: editedBusinessType,
      service: editedService,
      source: editedSource,
      updatedAt: new Date().toISOString()
    };

    onUpdateLead(updatedLead);
    setIsEditMode(false);
    onAddTimelineEvent(lead.id, 'edited', `Lead profile details were updated by Admin.`);
  };

  // Save general comment note
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;
    
    onAddNote(lead.id, newNoteContent.trim());
    onAddTimelineEvent(lead.id, 'note_added', `Admin logged an internal notes update.`);
    setNewNoteContent('');
  };

  // Simulated Communication Triggers
  // CALLS
  const startCallSim = () => {
    setShowCallSimulator(true);
    setCallDuration(0);
    setCallNotes('');
    const id = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
    setCallTimerId(id);
  };

  const endCallSim = (save = true) => {
    clearInterval(callTimerId);
    setCallTimerId(null);
    setShowCallSimulator(false);
    
    if (save) {
      const formattedDur = `${Math.floor(callDuration / 60)}m ${callDuration % 60}s`;
      const desc = `Outgoing call made. Duration: ${formattedDur}. Outcome: ${callNotes || 'No notes taken.'}`;
      onAddTimelineEvent(lead.id, 'called', desc);
      if (callNotes) {
        onAddNote(lead.id, `[Call Note] ${callNotes}`);
      }
    }
  };

  // WHATSAPP
  const templates: Record<string, string> = {
    discovery: `Hi ${lead.name}, this is Nehal from ScaleX. I saw your inquiry for the ${lead.service}. Would you be free for a quick 10-minute discovery call tomorrow at 11 AM?`,
    proposal: `Hello ${lead.name}, hope you're doing well! I've put together a tailored growth proposal for ${lead.businessName || 'your business'}. Let me know if you would like me to share the link.`,
    followup: `Hi ${lead.name}, just following up on our previous conversation regarding the ScaleX Growth Kit. Let me know if you have any questions!`
  };

  const sendWhatsappSim = () => {
    const textToSend = customWhatsappText || templates[whatsappTemplate];
    // Log timeline
    onAddTimelineEvent(lead.id, 'whatsapp_sent', `WhatsApp message dispatched. Content preview: "${textToSend.substring(0, 50)}..."`);
    onAddNote(lead.id, `[WhatsApp Log] Sent message: "${textToSend}"`);
    setShowWhatsappSimulator(false);
    setCustomWhatsappText('');
  };

  // EMAIL
  const sendEmailSim = () => {
    const previewText = emailBody || `Tailored proposal details for ${lead.service} integration.`;
    onAddTimelineEvent(lead.id, 'email_sent', `Simulated Email dispatched: "${emailSubject}"`);
    onAddNote(lead.id, `[Email Draft] Subject: ${emailSubject}\nBody:\n${previewText}`);
    setShowEmailSimulator(false);
    setEmailBody('');
  };

  // Render Status styles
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
        return 'bg-red-500/10 text-red-400 border-red-500/20';
    }
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'Website': return '🌐';
      case 'WhatsApp': return '💬';
      case 'Instagram': return '📸';
      case 'Facebook': return '👥';
      case 'Referral': return '🤝';
      default: return '📝';
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 select-none relative">
      
      {/* HEADER BAR AND QUICK ACTIONS */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-dark-border/60">
        
        {/* Back and title */}
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="h-10 w-10 bg-dark-card hover:bg-dark-hover border border-dark-border rounded-xl flex items-center justify-center text-gray-400 hover:text-white cursor-pointer transition-all shadow"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold font-display text-white">{lead.name}</h2>
              <span className={`px-2.5 py-0.5 rounded-full border text-[9px] font-bold tracking-wider font-mono uppercase ${getStatusStyle(lead.status)}`}>
                {lead.status}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Acquired via <span className="text-neon-lime">{lead.source}</span> on {new Date(lead.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          
          <button
            onClick={startCallSim}
            className="px-3.5 py-2 bg-dark-card hover:bg-dark-hover border border-dark-border hover:border-cyan-500/30 text-xs font-semibold rounded-xl text-cyan-400 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Phone className="h-3.5 w-3.5" />
            <span>Simulate Call</span>
          </button>

          <button
            onClick={() => {
              setCustomWhatsappText(templates.proposal);
              setShowWhatsappSimulator(true);
            }}
            className="px-3.5 py-2 bg-dark-card hover:bg-dark-hover border border-dark-border hover:border-emerald-500/30 text-xs font-semibold rounded-xl text-emerald-400 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Simulate WA</span>
          </button>

          <button
            onClick={() => setShowEmailSimulator(true)}
            className="px-3.5 py-2 bg-dark-card hover:bg-dark-hover border border-dark-border hover:border-fuchsia-500/30 text-xs font-semibold rounded-xl text-fuchsia-400 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Simulate Email</span>
          </button>

          <div className="w-[1px] h-6 bg-dark-border mx-1 hidden sm:block" />

          <button
            onClick={() => {
              if (confirm(`Are you sure you want to delete lead "${lead.name}"?`)) {
                onDeleteLead(lead.id);
              }
            }}
            className="px-3.5 py-2 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete Lead</span>
          </button>

        </div>

      </div>

      {/* CORE TWO-COLUMN CRM LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* LEFT COLUMN: Core CRM Profile Detail (1/3 Width) */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Status Pipeline Transition Selector */}
          <div className="bg-dark-card border border-dark-border rounded-2xl p-5 space-y-3 shadow">
            <h4 className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">
              Instantly Change Pipeline State
            </h4>
            <div className="grid grid-cols-1 gap-2">
              {(['NEW LEAD', 'IN DISCUSSION', 'CONVERTED', 'PROJECT DELIVERED', 'LOST'] as LeadStatus[]).map(st => {
                const isCurrent = lead.status === st;
                return (
                  <button
                    key={st}
                    onClick={() => handleStatusChange(st)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer border transition-all flex items-center justify-between ${
                      isCurrent 
                        ? 'bg-neon-lime text-black border-neon-lime shadow-neon font-bold' 
                        : 'bg-black/30 border-dark-border text-gray-400 hover:text-white hover:bg-dark-hover'
                    }`}
                  >
                    <span>{st}</span>
                    {isCurrent && <CheckCircle className="h-3.5 w-3.5 text-black" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lead Profile Metadata Card */}
          <div className="bg-dark-card border border-dark-border rounded-2xl p-5 space-y-6 shadow">
            
            <div className="flex items-center justify-between pb-3 border-b border-dark-border/40">
              <span className="text-xs font-bold text-white flex items-center gap-1.5 font-display">
                <User className="h-3.5 w-3.5 text-neon-lime" />
                <span>Client Profile details</span>
              </span>
              <button
                onClick={() => {
                  if (isEditMode) {
                    handleSaveProfile();
                  } else {
                    setEditedName(lead.name);
                    setEditedPhone(lead.phone);
                    setEditedEmail(lead.email);
                    setEditedBusinessName(lead.businessName);
                    setEditedBusinessType(lead.businessType);
                    setEditedService(lead.service);
                    setEditedSource(lead.source);
                    setIsEditMode(true);
                  }
                }}
                className="text-[10px] bg-dark-bg hover:bg-dark-hover hover:text-neon-lime px-2.5 py-1.5 border border-dark-border rounded-lg text-gray-400 transition-all cursor-pointer flex items-center gap-1"
              >
                {isEditMode ? <Save className="h-3 w-3 text-neon-lime" /> : <Edit className="h-3 w-3" />}
                <span>{isEditMode ? 'Save Profile' : 'Edit Profile'}</span>
              </button>
            </div>

            {/* Editable or Standard Form fields */}
            <div className="space-y-4">
              
              {/* Field 1: Name */}
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Lead Name</span>
                {isEditMode ? (
                  <input
                    type="text"
                    value={editedName}
                    onChange={(e) => setEditedName(e.target.value)}
                    className="w-full bg-black/45 border border-dark-border rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-neon-lime/40"
                  />
                ) : (
                  <span className="text-xs font-semibold text-white block">{lead.name}</span>
                )}
              </div>

              {/* Field 2: Business */}
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Business Entity</span>
                {isEditMode ? (
                  <input
                    type="text"
                    value={editedBusinessName}
                    onChange={(e) => setEditedBusinessName(e.target.value)}
                    className="w-full bg-black/45 border border-dark-border rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-neon-lime/40"
                  />
                ) : (
                  <span className="text-xs font-semibold text-gray-200 block">{lead.businessName || 'N/A'}</span>
                )}
              </div>

              {/* Field 3: Industry */}
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Industry</span>
                {isEditMode ? (
                  <input
                    type="text"
                    value={editedBusinessType}
                    onChange={(e) => setEditedBusinessType(e.target.value)}
                    className="w-full bg-black/45 border border-dark-border rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-neon-lime/40"
                  />
                ) : (
                  <span className="text-xs text-gray-400 block">{lead.businessType || 'General'}</span>
                )}
              </div>

              {/* Field 4: Contact */}
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Email Address</span>
                {isEditMode ? (
                  <input
                    type="email"
                    value={editedEmail}
                    onChange={(e) => setEditedEmail(e.target.value)}
                    className="w-full bg-black/45 border border-dark-border rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-neon-lime/40"
                  />
                ) : (
                  <a href={`mailto:${lead.email}`} className="text-xs font-medium text-cyan-400 hover:underline block truncate">{lead.email}</a>
                )}
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Phone Number</span>
                {isEditMode ? (
                  <input
                    type="text"
                    value={editedPhone}
                    onChange={(e) => setEditedPhone(e.target.value)}
                    className="w-full bg-black/45 border border-dark-border rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-neon-lime/40"
                  />
                ) : (
                  <a href={`tel:${lead.phone}`} className="text-xs font-medium text-gray-300 hover:text-white block">{lead.phone}</a>
                )}
              </div>

              {/* Field 5: Requested Service */}
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Requested Plan</span>
                {isEditMode ? (
                  <select
                    value={editedService}
                    onChange={(e) => setEditedService(e.target.value as any)}
                    className="w-full bg-black/45 border border-dark-border rounded-lg px-2 py-1.5 text-xs text-gray-300 focus:outline-none"
                  >
                    <option value="Business Growth Kit">Business Growth Kit</option>
                    <option value="Custom Software Development">Custom Software Development</option>
                  </select>
                ) : (
                  <span className="text-xs text-neon-lime font-medium block">{lead.service}</span>
                )}
              </div>

              {/* Field 6: Acquisition Source */}
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Traffic Source</span>
                {isEditMode ? (
                  <select
                    value={editedSource}
                    onChange={(e) => setEditedSource(e.target.value as any)}
                    className="w-full bg-black/45 border border-dark-border rounded-lg px-2 py-1.5 text-xs text-gray-300 focus:outline-none"
                  >
                    {['Website', 'WhatsApp', 'Instagram', 'Facebook', 'Referral', 'Manual'].map(src => (
                      <option key={src} value={src}>{src}</option>
                    ))}
                  </select>
                ) : (
                  <span className="text-xs text-gray-300 block">{getSourceIcon(lead.source)} {lead.source}</span>
                )}
              </div>

            </div>

            {/* Tags Manager */}
            <div className="border-t border-dark-border/40 pt-4 space-y-3">
              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Custom Tags</span>
              <div className="flex flex-wrap gap-1.5">
                {lead.tags.map(t => (
                  <span key={t} className="px-2 py-0.5 rounded-full bg-neon-lime/10 border border-neon-lime/20 text-[9px] font-semibold text-neon-lime flex items-center gap-1">
                    <span>{t}</span>
                    <button onClick={() => handleRemoveTag(t)} className="hover:text-white cursor-pointer"><X className="h-2 w-2" /></button>
                  </span>
                ))}
              </div>
              
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="New tag..."
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAddTag(); }}
                  className="flex-1 bg-black/30 border border-dark-border/80 text-[10px] px-2 py-1 rounded-lg text-gray-200 placeholder-gray-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="px-2 py-1 bg-dark-bg border border-dark-border hover:border-neon-lime/30 text-neon-lime text-[10px] rounded-lg cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Timestamps */}
            <div className="border-t border-dark-border/40 pt-4 space-y-1 text-[10px] font-mono text-gray-500">
              <div className="flex justify-between">
                <span>Created Date:</span>
                <span>{new Date(lead.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Last Updated:</span>
                <span>{new Date(lead.updatedAt).toLocaleDateString()}</span>
              </div>
            </div>

          </div>

        </div>

        {/* RIGHT COLUMN: Activities Timeline and Internal Comments Thread (2/3 Width) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Tabs for Timeline and Notes */}
          <div className="bg-dark-card border border-dark-border rounded-2xl overflow-hidden h-[630px] flex flex-col shadow-lg">
            
            {/* Tab Headers */}
            <div className="flex border-b border-dark-border bg-black/20 select-none">
              
              <button
                onClick={() => setActiveSubTab('timeline')}
                className={`flex-1 py-4 text-center text-xs font-semibold transition-all relative flex items-center justify-center gap-2 cursor-pointer ${
                  activeSubTab === 'timeline' ? 'text-white font-bold' : 'text-gray-400 hover:text-white'
                }`}
              >
                <Clock className={`h-4 w-4 ${activeSubTab === 'timeline' ? 'text-neon-lime shadow-neon' : 'text-gray-500'}`} />
                <span>Inquiry Timeline Logs ({leadTimeline.length})</span>
                {activeSubTab === 'timeline' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-neon-lime shadow-neon" />
                )}
              </button>

              <button
                onClick={() => setActiveSubTab('notes')}
                className={`flex-1 py-4 text-center text-xs font-semibold transition-all relative flex items-center justify-center gap-2 cursor-pointer ${
                  activeSubTab === 'notes' ? 'text-white font-bold' : 'text-gray-400 hover:text-white'
                }`}
              >
                <FileText className={`h-4 w-4 ${activeSubTab === 'notes' ? 'text-neon-lime shadow-neon' : 'text-gray-500'}`} />
                <span>Internal Comments Thread ({leadNotesList.length})</span>
                {activeSubTab === 'notes' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-neon-lime shadow-neon" />
                )}
              </button>

            </div>

            {/* Tab Content 1: Timeline Logs */}
            {activeSubTab === 'timeline' && (
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {leadTimeline.length === 0 ? (
                  <div className="text-center py-20 text-xs text-gray-500">
                    No timeline event registered.
                  </div>
                ) : (
                  leadTimeline.map((evt, idx) => (
                    <div key={evt.id} className="flex gap-4 text-xs text-left">
                      
                      {/* Timeline point and vertical line */}
                      <div className="flex flex-col items-center">
                        <div className="h-3 w-3 rounded-full bg-neon-lime border-2 border-dark-card shadow-neon mt-1 shrink-0" />
                        {idx !== leadTimeline.length - 1 && (
                          <div className="w-[1px] bg-dark-border flex-1 min-h-[40px] my-1" />
                        )}
                      </div>

                      {/* Timeline event box */}
                      <div className="flex-1 bg-black/20 border border-dark-border/40 hover:border-dark-border p-3 rounded-xl transition-all space-y-1">
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-semibold text-white capitalize flex items-center gap-1.5 font-mono text-[10px] tracking-wider uppercase text-neon-lime">
                            {evt.action.replace('_', ' ')}
                          </span>
                          <span className="text-[9px] text-gray-500 font-mono">
                            {new Date(evt.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-gray-300 leading-relaxed font-light">{evt.description}</p>
                      </div>

                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab Content 2: Notes History thread & Note Adder */}
            {activeSubTab === 'notes' && (
              <div className="flex-1 flex flex-col min-h-0">
                
                {/* Notes List Thread */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  
                  {/* Notes input form at top */}
                  <form onSubmit={handleAddComment} className="bg-black/30 border border-dark-border/60 p-4 rounded-xl space-y-3 mb-6 text-left shadow-inner">
                    <label className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Add Comment / Call Logs</label>
                    <textarea
                      rows={2}
                      value={newNoteContent}
                      onChange={(e) => setNewNoteContent(e.target.value)}
                      placeholder="Write internal communication update, next steps, meeting notes..."
                      className="w-full bg-black/20 border border-dark-border rounded-xl px-3 py-2 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-neon-lime/40"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="px-4 py-2 bg-neon-lime text-black font-bold rounded-xl text-[11px] cursor-pointer hover:bg-white hover:shadow-neon transition-all"
                      >
                        Append Comment
                      </button>
                    </div>
                  </form>

                  {/* Notes listing */}
                  {leadNotesList.length === 0 ? (
                    <div className="text-center py-10 text-xs text-gray-500">
                      No internal logs appended.
                    </div>
                  ) : (
                    leadNotesList.map((note) => (
                      <div key={note.id} className="p-4 bg-black/15 border border-dark-border/40 rounded-xl space-y-2 text-left">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="h-6 w-6 rounded-full bg-neon-lime/10 border border-neon-lime/30 flex items-center justify-center font-bold text-neon-lime text-[10px]">
                              A
                            </div>
                            <span className="text-xs font-semibold text-white">{note.author}</span>
                          </div>
                          <span className="text-[10px] text-gray-500 font-mono">
                            {new Date(note.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed font-light whitespace-pre-wrap">{note.content}</p>
                      </div>
                    ))
                  )}

                </div>

              </div>
            )}

          </div>

        </div>

      </div>

      {/* POPUP 1: SIMULATED CALL DIALER MODAL */}
      <AnimatePresence>
        {showCallSimulator && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-dark-card border border-dark-border rounded-3xl p-6 max-w-sm w-full text-center space-y-6 shadow-neon-strong"
            >
              <div className="flex justify-between items-center pb-2 border-b border-dark-border/40">
                <span className="text-[10px] font-mono text-neon-lime uppercase tracking-widest">Growth Dialer v1.0</span>
                <button onClick={() => endCallSim(false)} className="text-gray-500 hover:text-white cursor-pointer"><X className="h-4 w-4" /></button>
              </div>

              {/* Call identity visual */}
              <div className="space-y-3 py-4">
                <div className="h-20 w-20 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mx-auto shadow-[0_0_25px_rgba(6,182,212,0.15)] animate-pulse">
                  <Phone className="h-8 w-8 text-cyan-400" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white">{lead.name}</h3>
                  <p className="text-xs text-gray-500 font-mono">{lead.phone}</p>
                  <p className="text-[11px] text-cyan-400 font-mono tracking-widest mt-1">CONNECTED & RECORDING...</p>
                </div>
                
                {/* Duration Timer */}
                <div className="text-2xl font-mono font-bold text-white pt-2">
                  {Math.floor(callDuration / 60).toString().padStart(2, '0')}:
                  {(callDuration % 60).toString().padStart(2, '0')}
                </div>
              </div>

              {/* Post Call Logging Box */}
              <div className="space-y-2 text-left">
                <label className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Call Summary Logs</label>
                <textarea
                  rows={2}
                  value={callNotes}
                  onChange={(e) => setCallNotes(e.target.value)}
                  placeholder="e.g., Client interested in Growth Kit, requested custom invoice tomorrow..."
                  className="w-full bg-black/40 border border-dark-border rounded-xl px-3 py-2 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-cyan-500/40"
                />
              </div>

              {/* Controls */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => endCallSim(false)}
                  className="flex-1 py-2.5 bg-black border border-dark-border text-gray-400 hover:text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Discard Call
                </button>
                <button
                  type="button"
                  onClick={() => endCallSim(true)}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-lg cursor-pointer"
                >
                  End & Save Logs
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* POPUP 2: SIMULATED WHATSAPP TEMPLATE COMPOSER */}
      <AnimatePresence>
        {showWhatsappSimulator && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-dark-card border border-dark-border rounded-3xl p-6 max-w-md w-full text-left space-y-6 shadow-neon-strong"
            >
              <div className="flex justify-between items-center pb-2 border-b border-dark-border/40">
                <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Funnel Simulator
                </span>
                <button onClick={() => setShowWhatsappSimulator(false)} className="text-gray-500 hover:text-white cursor-pointer"><X className="h-4 w-4" /></button>
              </div>

              {/* Select templates */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Select Sales Message Template</span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => { setWhatsappTemplate('discovery'); setCustomWhatsappText(''); }}
                    className={`p-2 rounded-xl border text-[10px] font-semibold text-center cursor-pointer transition-all ${
                      whatsappTemplate === 'discovery' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-black/20 border-dark-border text-gray-500'
                    }`}
                  >
                    Discovery Meet
                  </button>
                  <button
                    type="button"
                    onClick={() => { setWhatsappTemplate('proposal'); setCustomWhatsappText(''); }}
                    className={`p-2 rounded-xl border text-[10px] font-semibold text-center cursor-pointer transition-all ${
                      whatsappTemplate === 'proposal' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-black/20 border-dark-border text-gray-500'
                    }`}
                  >
                    Proposal Pitch
                  </button>
                  <button
                    type="button"
                    onClick={() => { setWhatsappTemplate('followup'); setCustomWhatsappText(''); }}
                    className={`p-2 rounded-xl border text-[10px] font-semibold text-center cursor-pointer transition-all ${
                      whatsappTemplate === 'followup' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-black/20 border-dark-border text-gray-500'
                    }`}
                  >
                    Follow Up
                  </button>
                </div>
              </div>

              {/* Text Preview */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Message Dispatch Draft</span>
                <textarea
                  rows={4}
                  value={customWhatsappText || templates[whatsappTemplate]}
                  onChange={(e) => setCustomWhatsappText(e.target.value)}
                  className="w-full bg-black/40 border border-dark-border rounded-xl px-3 py-2 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-emerald-500/40"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowWhatsappSimulator(false)}
                  className="px-4 py-2 bg-black border border-dark-border text-gray-400 hover:text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={sendWhatsappSim}
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-black font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-lg transition-all"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Simulate Send</span>
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* POPUP 3: SIMULATED EMAIL COMPOSER */}
      <AnimatePresence>
        {showEmailSimulator && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-dark-card border border-dark-border rounded-3xl p-6 max-w-lg w-full text-left space-y-6 shadow-neon-strong"
            >
              <div className="flex justify-between items-center pb-2 border-b border-dark-border/40">
                <span className="text-[10px] font-mono text-fuchsia-400 uppercase tracking-widest flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" /> Growth Email Mailroom
                </span>
                <button onClick={() => setShowEmailSimulator(false)} className="text-gray-500 hover:text-white cursor-pointer"><X className="h-4 w-4" /></button>
              </div>

              <div className="space-y-4">
                
                {/* To Field */}
                <div className="flex items-center gap-3 border-b border-dark-border/20 py-1 text-xs">
                  <span className="text-gray-500 font-mono w-12">To:</span>
                  <span className="text-gray-200 font-medium">{lead.name} ({lead.email})</span>
                </div>

                {/* Subject Field */}
                <div className="flex items-center gap-3 border-b border-dark-border/20 py-1 text-xs">
                  <span className="text-gray-500 font-mono w-12">Subject:</span>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="flex-1 bg-transparent text-gray-200 focus:outline-none"
                  />
                </div>

                {/* Mail Body */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Email Message Draft</span>
                  <textarea
                    rows={6}
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    placeholder={`Dear ${lead.name},\n\nThank you for reaching out to ScaleX Business Growth Kit.\n\nI have carefully reviewed your profile for "${lead.businessName || 'your business'}" and noticed a major optimization opportunity in your CRM funnel setup.\n\nAre you available for a brief discovery video call to review this?\n\nBest Regards,\nNehal Shaikh\nFounder, ScaleX`}
                    className="w-full bg-black/45 border border-dark-border rounded-xl px-4 py-3 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-fuchsia-500/40"
                  />
                </div>

              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEmailSimulator(false)}
                  className="px-4 py-2 bg-black border border-dark-border text-gray-400 hover:text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={sendEmailSim}
                  className="px-5 py-2 bg-fuchsia-600 hover:bg-fuchsia-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-lg transition-all"
                >
                  <Mail className="h-4 w-4" />
                  <span>Send Email</span>
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
