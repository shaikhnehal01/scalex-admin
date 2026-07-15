import React, { useState } from 'react';
import { 
  ArrowLeft, 
  PlusCircle, 
  X, 
  Save, 
  CornerDownRight, 
  Tag as TagIcon,
  Sparkles
} from 'lucide-react';
import { Lead, LeadStatus, LeadSource } from '../types';

interface AddLeadPageProps {
  onAddLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

const PRESET_TAGS = [
  'High Priority', 'Gym', 'Clinic', 'Coaching', 'Travel', 
  'Real Estate', 'Urgent', 'Follow Up', 'Interested', 'Call Tomorrow'
];

const PRESET_BUSINESS_TYPES = [
  'Clinic', 'Gym', 'Coaching', 'Real Estate', 'Travel', 'E-commerce', 'Agency', 'SaaS', 'Consulting'
];

export default function AddLeadPage({ onAddLead, onCancel }: AddLeadPageProps) {
  // Form States
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('Clinic');
  const [service, setService] = useState<'Business Growth Kit' | 'Custom Software Development'>('Business Growth Kit');
  const [status, setStatus] = useState<LeadStatus>('NEW LEAD');
  const [source, setSource] = useState<LeadSource>('Website');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  
  // Custom Tag States
  const [tags, setTags] = useState<string[]>(['High Priority']);
  const [tagInput, setTagInput] = useState('');

  // Add tag handler
  const handleAddTag = (tagText: string) => {
    const formatted = tagText.trim();
    if (formatted && !tags.includes(formatted)) {
      setTags(prev => [...prev, formatted]);
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagText: string) => {
    setTags(prev => prev.filter(t => t !== tagText));
  };

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      alert('Please enter a lead name');
      return;
    }
    if (!email.trim()) {
      alert('Please enter an email address');
      return;
    }

    onAddLead({
      name: name.trim(),
      phone: phone.trim() || 'N/A',
      email: email.trim(),
      businessName: businessName.trim() || 'General Business',
      businessType,
      service,
      status,
      tags,
      notes: notes.trim(),
      source,
      date,
    });
  };

  // Helper to get random beautiful background colors for tags
  const getTagColorClass = (tag: string) => {
    const sum = tag.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const colors = [
      'bg-red-500/10 text-red-400 border-red-500/20',
      'bg-orange-500/10 text-orange-400 border-orange-500/20',
      'bg-yellow-500/10 text-yellow-300 border-yellow-500/20',
      'bg-green-500/10 text-neon-lime border-neon-lime/20',
      'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      'bg-purple-500/10 text-purple-400 border-purple-500/20',
      'bg-pink-500/10 text-pink-400 border-pink-500/20',
      'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    ];
    return colors[sum % colors.length];
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 select-none">
      
      {/* Header back navigation */}
      <div className="flex items-center gap-4">
        <button
          onClick={onCancel}
          className="h-10 w-10 bg-dark-card hover:bg-dark-hover border border-dark-border rounded-xl flex items-center justify-center text-gray-400 hover:text-white cursor-pointer transition-all shadow"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Create Growth Inquiry</h2>
          <p className="text-xs text-gray-500">Add a manually received lead or offline inquiry directly into the ScaleX system</p>
        </div>
      </div>

      {/* FORM BODY CONTAINER */}
      <form onSubmit={handleSubmit} className="bg-dark-card border border-dark-border rounded-2xl p-6 md:p-8 space-y-8 shadow-xl">
        
        {/* Section 1: Basic Information */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold font-display text-white flex items-center gap-2 border-b border-dark-border/40 pb-2">
            <span className="text-neon-lime">01</span> Basic Client Profile
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Full Name */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">Lead Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Rahul Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-black/25 border border-dark-border rounded-xl px-4 py-2.5 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-neon-lime/40 focus:shadow-neon transition-all"
              />
            </div>

            {/* Email Address */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">Email Address *</label>
              <input
                type="email"
                required
                placeholder="e.g. rahul.sharma@drclinic.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-black/25 border border-dark-border rounded-xl px-4 py-2.5 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-neon-lime/40 focus:shadow-neon transition-all"
              />
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">Phone Number</label>
              <input
                type="tel"
                placeholder="e.g. +91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-black/25 border border-dark-border rounded-xl px-4 py-2.5 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-neon-lime/40 focus:shadow-neon transition-all"
              />
            </div>

            {/* Date Received */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">Inquiry Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-black/25 border border-dark-border rounded-xl px-4 py-2.5 text-xs text-gray-100 focus:outline-none focus:border-neon-lime/40 focus:shadow-neon transition-all cursor-pointer"
              />
            </div>

          </div>
        </div>

        {/* Section 2: Business & Service Details */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold font-display text-white flex items-center gap-2 border-b border-dark-border/40 pb-2">
            <span className="text-neon-lime">02</span> Business & Growth Scope
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Business Name */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">Business Name</label>
              <input
                type="text"
                placeholder="e.g. Sharma Dental Clinic"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full bg-black/25 border border-dark-border rounded-xl px-4 py-2.5 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-neon-lime/40 focus:shadow-neon transition-all"
              />
            </div>

            {/* Business Type */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">Business Type</label>
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className="w-full bg-black/25 border border-dark-border rounded-xl p-2.5 text-xs text-gray-300 focus:outline-none focus:border-neon-lime/40 cursor-pointer"
              >
                {PRESET_BUSINESS_TYPES.map(type => (
                  <option key={type} value={type} className="bg-dark-card text-gray-300">
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Service Selection */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">Requested Service</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setService('Business Growth Kit')}
                  className={`px-4 py-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all flex items-center gap-2 ${
                    service === 'Business Growth Kit'
                      ? 'bg-neon-lime/10 border-neon-lime text-white shadow-neon'
                      : 'bg-black/20 border-dark-border text-gray-400 hover:text-white'
                  }`}
                >
                  <Sparkles className={`h-3.5 w-3.5 ${service === 'Business Growth Kit' ? 'text-neon-lime' : 'text-gray-500'}`} />
                  <span>Growth Kit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setService('Custom Software Development')}
                  className={`px-4 py-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all flex items-center gap-2 ${
                    service === 'Custom Software Development'
                      ? 'bg-neon-lime/10 border-neon-lime text-white shadow-neon'
                      : 'bg-black/20 border-dark-border text-gray-400 hover:text-white'
                  }`}
                >
                  <PlusCircle className={`h-3.5 w-3.5 ${service === 'Custom Software Development' ? 'text-neon-lime' : 'text-gray-500'}`} />
                  <span>Custom Dev</span>
                </button>
              </div>
            </div>

            {/* Source Selection */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">Acquisition Source</label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as LeadSource)}
                className="w-full bg-black/25 border border-dark-border rounded-xl p-2.5 text-xs text-gray-300 focus:outline-none focus:border-neon-lime/40 cursor-pointer"
              >
                {['Website', 'WhatsApp', 'Instagram', 'Facebook', 'Referral', 'Manual'].map(src => (
                  <option key={src} value={src} className="bg-dark-card text-gray-300">
                    {src}
                  </option>
                ))}
              </select>
            </div>

          </div>
        </div>

        {/* Section 3: Status & Tag Management */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold font-display text-white flex items-center gap-2 border-b border-dark-border/40 pb-2">
            <span className="text-neon-lime">03</span> Tags & Workflow Status
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Status Dropdown */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">Workflow Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as LeadStatus)}
                className="w-full bg-black/25 border border-dark-border rounded-xl p-2.5 text-xs text-gray-300 focus:outline-none focus:border-neon-lime/40 cursor-pointer"
              >
                {['NEW LEAD', 'IN DISCUSSION', 'CONVERTED', 'PROJECT DELIVERED', 'LOST'].map(st => (
                  <option key={st} value={st} className="bg-dark-card text-gray-300">
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {/* Custom Tag Input */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">Add Custom Tags</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Type custom tag name..."
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag(tagInput);
                      }
                    }}
                    className="w-full bg-black/25 border border-dark-border rounded-xl pl-9 pr-4 py-2.5 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-neon-lime/40 focus:shadow-neon transition-all"
                  />
                  <TagIcon className="absolute left-3 top-3 h-3.5 w-3.5 text-gray-500" />
                </div>
                <button
                  type="button"
                  onClick={() => handleAddTag(tagInput)}
                  className="px-4 py-2.5 bg-dark-bg border border-dark-border hover:border-neon-lime/30 text-neon-lime text-xs font-semibold rounded-xl cursor-pointer transition-all shrink-0"
                >
                  Add
                </button>
              </div>
            </div>

          </div>

          {/* Active Tag Pills */}
          <div className="space-y-2 pt-2">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Active Tags:</span>
            <div className="flex flex-wrap gap-1.5 min-h-[30px] p-2 bg-black/15 border border-dark-border/40 rounded-xl">
              {tags.length === 0 ? (
                <span className="text-[11px] text-gray-500 font-light italic pl-1">No tags assigned yet. Click presets below to add tags.</span>
              ) : (
                tags.map(t => (
                  <span 
                    key={t} 
                    className={`px-2.5 py-1 rounded-full border text-[10px] font-semibold flex items-center gap-1.5 transition-all ${getTagColorClass(t)}`}
                  >
                    <span>{t}</span>
                    <button 
                      type="button" 
                      onClick={() => handleRemoveTag(t)}
                      className="hover:text-white transition-all cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Preset tags clicks */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Common Presets (Click to add):</span>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_TAGS.map(t => {
                const isSelected = tags.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => isSelected ? handleRemoveTag(t) : handleAddTag(t)}
                    className={`px-2 py-1 rounded-md text-[10px] font-medium border cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-neon-lime/10 border-neon-lime/40 text-neon-lime' 
                        : 'bg-black/15 border-dark-border text-gray-500 hover:text-gray-300 hover:border-gray-600'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Section 4: Notes / Communication Log */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold font-display text-white flex items-center gap-2 border-b border-dark-border/40 pb-2">
            <span className="text-neon-lime">04</span> Detailed Communication Notes
          </h3>
          <div className="space-y-2">
            <label className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">Internal Activity Log & Details</label>
            <textarea
              rows={4}
              placeholder="Provide a detailed summary of the prospect's requirements, custom requested features, previous discussions, or pricing constraints..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-black/25 border border-dark-border rounded-xl px-4 py-3 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-neon-lime/40 focus:shadow-neon transition-all"
            />
          </div>
        </div>

        {/* Action Buttons: Save & Cancel */}
        <div className="flex justify-end gap-3 pt-4 border-t border-dark-border/40">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 bg-black border border-dark-border hover:border-gray-700 text-gray-400 hover:text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 bg-neon-lime text-black font-bold rounded-xl text-xs flex items-center gap-2 hover:bg-white hover:shadow-neon transition-all duration-300 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>Save Lead</span>
          </button>
        </div>

      </form>

    </div>
  );
}
