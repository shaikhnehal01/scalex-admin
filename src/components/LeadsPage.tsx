import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Trash2, 
  Eye, 
  Phone, 
  MessageSquare, 
  Mail, 
  ChevronUp, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight,
  PlusCircle,
  HelpCircle,
  Clock,
  ArrowUpDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Lead, LeadStatus, LeadSource } from '../types';

interface LeadsPageProps {
  leads: Lead[];
  onOpenLead: (leadId: string) => void;
  onDeleteLead: (leadId: string) => void;
  onNavigateToTab: (tab: string) => void;
}

type SortField = 'name' | 'date' | 'status' | 'businessName';
type SortOrder = 'asc' | 'desc';

export default function LeadsPage({ 
  leads, 
  onOpenLead, 
  onDeleteLead, 
  onNavigateToTab 
}: LeadsPageProps) {
  
  // Search and Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [serviceFilter, setServiceFilter] = useState<string>('ALL');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  // Status List
  const statuses = ['ALL', 'NEW LEAD', 'IN DISCUSSION', 'CONVERTED', 'PROJECT DELIVERED', 'LOST'];
  
  // Service List
  const services = ['ALL', 'Business Growth Kit', 'Custom Software Development'];

  // Toggle Checkbox for single lead
  const handleToggleSelect = (leadId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Stop clicking row from opening details
    setSelectedLeads(prev => 
      prev.includes(leadId) ? prev.filter(id => id !== leadId) : [...prev, leadId]
    );
  };

  // Toggle Checkbox for all leads on current page
  const handleToggleSelectAll = (pageLeads: Lead[]) => {
    const pageLeadIds = pageLeads.map(l => l.id);
    const allSelected = pageLeadIds.every(id => selectedLeads.includes(id));
    
    if (allSelected) {
      // Unselect all leads on this page
      setSelectedLeads(prev => prev.filter(id => !pageLeadIds.includes(id)));
    } else {
      // Select all leads on this page
      setSelectedLeads(prev => [...new Set([...prev, ...pageLeadIds])]);
    }
  };

  // Sort toggle handler
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
    setCurrentPage(1); // reset to page 1
  };

  // Multi-Filter & Search Logic
  const processedLeads = useMemo(() => {
    let result = [...leads];

    // 1. Search filter (Name, Phone, Email, Business Name, Business Type)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(lead => 
        lead.name.toLowerCase().includes(q) ||
        lead.phone.includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        (lead.businessName && lead.businessName.toLowerCase().includes(q)) ||
        (lead.businessType && lead.businessType.toLowerCase().includes(q))
      );
    }

    // 2. Status filter
    if (statusFilter !== 'ALL') {
      result = result.filter(lead => lead.status === statusFilter);
    }

    // 3. Service filter
    if (serviceFilter !== 'ALL') {
      result = result.filter(lead => lead.service === serviceFilter);
    }

    // 4. Sorting
    result.sort((a, b) => {
      let valA = a[sortField] || '';
      let valB = b[sortField] || '';

      if (sortField === 'date') {
        valA = new Date(a.date).getTime();
        valB = new Date(b.date).getTime();
      } else {
        valA = valA.toString().toLowerCase();
        valB = valB.toString().toLowerCase();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [leads, searchQuery, statusFilter, serviceFilter, sortField, sortOrder]);

  // Paginated leads
  const paginatedLeads = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return processedLeads.slice(startIndex, startIndex + pageSize);
  }, [processedLeads, currentPage, pageSize]);

  const totalPages = Math.max(1, Math.ceil(processedLeads.length / pageSize));

  // Style helper for Status Badge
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

  const getSourceStyle = (source: string) => {
    switch (source) {
      case 'Website':
        return 'bg-indigo-500/10 text-indigo-300 border-indigo-500/15';
      case 'WhatsApp':
        return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/15';
      case 'Instagram':
        return 'bg-pink-500/10 text-pink-300 border-pink-500/15';
      case 'Facebook':
        return 'bg-sky-500/10 text-sky-300 border-sky-500/15';
      case 'Referral':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/15';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/15';
    }
  };

  const handleBulkDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedLeads.length} selected lead(s)?`)) {
      selectedLeads.forEach(id => onDeleteLead(id));
      setSelectedLeads([]);
    }
  };

  return (
    <div className="p-8 space-y-6 select-none">
      
      {/* Page Title & Add CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold font-display text-white tracking-tight">Leads Directory</h2>
          <p className="text-sm text-gray-400 mt-1">Manage, filter, and track all inbound prospective clients</p>
        </div>
        <button
          onClick={() => onNavigateToTab('add-lead')}
          className="px-4 py-2.5 bg-neon-lime text-black font-bold rounded-xl text-xs flex items-center gap-2 hover:bg-white hover:shadow-neon transition-all duration-300 cursor-pointer self-start sm:self-auto"
        >
          <PlusCircle className="h-4 w-4" />
          <span>New Lead</span>
        </button>
      </div>

      {/* FILTER BAR PANEL */}
      <div className="bg-dark-card border border-dark-border rounded-2xl p-5 space-y-4 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
          <Filter className="h-3.5 w-3.5 text-neon-lime" />
          <span>Filter Parameters</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* 1. Interactive Text Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search Name, Phone, Email, etc..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-black/30 border border-dark-border/80 focus:border-neon-lime/40 rounded-xl pl-9 pr-4 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:shadow-neon transition-all"
            />
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-gray-500" />
          </div>

          {/* 2. Status Selector */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 font-mono uppercase">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="flex-1 bg-black/30 border border-dark-border/80 text-xs text-gray-300 rounded-xl p-2 focus:outline-none focus:border-neon-lime/40 cursor-pointer"
            >
              {statuses.map(st => (
                <option key={st} value={st} className="bg-dark-card text-gray-300">
                  {st === 'ALL' ? 'All Statuses' : st}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Service Selector */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 font-mono uppercase">Service:</span>
            <select
              value={serviceFilter}
              onChange={(e) => {
                setServiceFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="flex-1 bg-black/30 border border-dark-border/80 text-xs text-gray-300 rounded-xl p-2 focus:outline-none focus:border-neon-lime/40 cursor-pointer"
            >
              {services.map(sv => (
                <option key={sv} value={sv} className="bg-dark-card text-gray-300">
                  {sv === 'ALL' ? 'All Services' : sv}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Quick Sort Reset/Order Button */}
          <div className="flex gap-2">
            <button
              onClick={() => handleSort('date')}
              className={`flex-1 flex items-center justify-center gap-2 border text-xs font-semibold rounded-xl py-2 cursor-pointer transition-all ${
                sortField === 'date' 
                  ? 'bg-neon-lime/10 border-neon-lime/30 text-neon-lime' 
                  : 'bg-black/30 border-dark-border/80 text-gray-400 hover:text-white hover:border-dark-border'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Sort by Date ({sortOrder === 'desc' ? 'Newest' : 'Oldest'})</span>
            </button>
          </div>

        </div>

        {/* Bulk Action Panel */}
        {selectedLeads.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between p-3 bg-red-500/5 border border-red-500/10 rounded-xl"
          >
            <span className="text-xs text-red-400 font-medium">
              {selectedLeads.length} lead(s) selected for operations.
            </span>
            <button
              onClick={handleBulkDelete}
              className="px-3.5 py-1.5 bg-red-500 text-white hover:bg-red-600 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Selected</span>
            </button>
          </motion.div>
        )}
      </div>

      {/* LEADS DIRECTORY TABLE CONTAINER */}
      <div className="bg-dark-card border border-dark-border rounded-2xl shadow-lg overflow-hidden flex flex-col">
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse table-auto min-w-[900px]">
            
            {/* Table Sticky Header */}
            <thead className="bg-black/40 border-b border-dark-border/80 sticky top-0 text-gray-400 text-xs font-semibold uppercase tracking-wider font-mono">
              <tr>
                <th className="px-6 py-4 w-12 text-center">
                  <input
                    type="checkbox"
                    checked={paginatedLeads.length > 0 && paginatedLeads.every(l => selectedLeads.includes(l.id))}
                    onChange={() => handleToggleSelectAll(paginatedLeads)}
                    className="h-3.5 w-3.5 rounded border-dark-border bg-black text-neon-lime focus:ring-0 focus:ring-offset-0 cursor-pointer"
                  />
                </th>
                <th className="px-6 py-4 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('name')}>
                  <div className="flex items-center gap-1.5">
                    <span>Name</span>
                    {sortField === 'name' ? (sortOrder === 'asc' ? <ChevronUp className="h-3 w-3 text-neon-lime" /> : <ChevronDown className="h-3 w-3 text-neon-lime" />) : <ArrowUpDown className="h-3 w-3 text-gray-600" />}
                  </div>
                </th>
                <th className="px-6 py-4">Contact Details</th>
                <th className="px-6 py-4 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('businessName')}>
                  <div className="flex items-center gap-1.5">
                    <span>Business</span>
                    {sortField === 'businessName' ? (sortOrder === 'asc' ? <ChevronUp className="h-3 w-3 text-neon-lime" /> : <ChevronDown className="h-3 w-3 text-neon-lime" />) : <ArrowUpDown className="h-3 w-3 text-gray-600" />}
                  </div>
                </th>
                <th className="px-6 py-4">Inquired Service</th>
                <th className="px-6 py-4 cursor-pointer hover:text-white transition-colors text-center" onClick={() => handleSort('status')}>
                  <div className="flex items-center justify-center gap-1.5">
                    <span>Status</span>
                    {sortField === 'status' ? (sortOrder === 'asc' ? <ChevronUp className="h-3 w-3 text-neon-lime" /> : <ChevronDown className="h-3 w-3 text-neon-lime" />) : <ArrowUpDown className="h-3 w-3 text-gray-600" />}
                  </div>
                </th>
                <th className="px-6 py-4 cursor-pointer hover:text-white transition-colors text-center" onClick={() => handleSort('date')}>
                  <div className="flex items-center justify-center gap-1.5">
                    <span>Date</span>
                    {sortField === 'date' ? (sortOrder === 'asc' ? <ChevronUp className="h-3 w-3 text-neon-lime" /> : <ChevronDown className="h-3 w-3 text-neon-lime" />) : <ArrowUpDown className="h-3 w-3 text-gray-600" />}
                  </div>
                </th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-dark-border/40 text-xs">
              {paginatedLeads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <HelpCircle className="h-10 w-10 text-gray-500 mb-3 animate-pulse" />
                      <p className="text-gray-300 font-medium">No records found matching search filters</p>
                      <p className="text-gray-500 text-[11px] mt-1">Try modifying your query terms or reset filters</p>
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setStatusFilter('ALL');
                          setServiceFilter('ALL');
                        }}
                        className="mt-4 px-3.5 py-1.5 bg-dark-bg border border-dark-border hover:border-neon-lime/30 text-neon-lime rounded-lg text-xs cursor-pointer transition-all"
                      >
                        Reset Search Filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedLeads.map((lead) => {
                  const isChecked = selectedLeads.includes(lead.id);
                  return (
                    <tr
                      key={lead.id}
                      onClick={() => onOpenLead(lead.id)}
                      className={`hover:bg-dark-hover/40 transition-colors cursor-pointer border-l-2 ${
                        isChecked ? 'bg-neon-lime/[0.02] border-l-neon-lime' : 'border-l-transparent'
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="px-6 py-4 w-12 text-center" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            setSelectedLeads(prev => 
                              prev.includes(lead.id) ? prev.filter(id => id !== lead.id) : [...prev, lead.id]
                            );
                          }}
                          className="h-3.5 w-3.5 rounded border-dark-border bg-black text-neon-lime focus:ring-0 cursor-pointer"
                        />
                      </td>

                      {/* Lead Name & Initials */}
                      <td className="px-6 py-4 font-semibold text-white">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-dark-bg/80 border border-dark-border flex items-center justify-center font-bold text-[10px] text-gray-400 shrink-0 uppercase">
                            {lead.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <span className="text-gray-100 hover:text-neon-lime transition-colors block">{lead.name}</span>
                            <span className={`text-[10px] px-1.5 py-0.2 rounded border uppercase font-mono tracking-wider ${getSourceStyle(lead.source)}`}>
                              {lead.source}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contact Info */}
                      <td className="px-6 py-4 text-gray-400 font-light">
                        <span className="block hover:text-white transition-all">{lead.email}</span>
                        <span className="block text-[11px] text-gray-500 font-mono mt-0.5">{lead.phone}</span>
                      </td>

                      {/* Business Entity */}
                      <td className="px-6 py-4">
                        <span className="text-gray-200 block font-medium">{lead.businessName || 'N/A'}</span>
                        <span className="text-[10px] text-gray-500 uppercase font-mono">{lead.businessType || 'General'}</span>
                      </td>

                      {/* Service Plan */}
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded font-medium ${
                          lead.service === 'Business Growth Kit' 
                            ? 'text-cyan-400' 
                            : 'text-fuchsia-400'
                        }`}>
                          {lead.service}
                        </span>
                      </td>

                      {/* Status Badge */}
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2.5 py-1 rounded-full border text-[10px] font-bold tracking-wider font-mono uppercase inline-block ${getStatusStyle(lead.status)}`}>
                          {lead.status}
                        </span>
                      </td>

                      {/* Created Date */}
                      <td className="px-6 py-4 text-center text-gray-400 font-mono">
                        {new Date(lead.date + 'T12:00:00').toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </td>

                      {/* Action buttons (Row specific) */}
                      <td className="px-6 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => onOpenLead(lead.id)}
                            className="p-1.5 hover:bg-dark-hover hover:text-neon-lime rounded-lg text-gray-400 cursor-pointer transition-all"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <a
                            href={`tel:${lead.phone}`}
                            className="p-1.5 hover:bg-dark-hover hover:text-cyan-400 rounded-lg text-gray-400 cursor-pointer transition-all"
                            title="Call Lead"
                          >
                            <Phone className="h-4 w-4" />
                          </a>
                          <a
                            href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 hover:bg-dark-hover hover:text-emerald-400 rounded-lg text-gray-400 cursor-pointer transition-all"
                            title="Send WhatsApp"
                          >
                            <MessageSquare className="h-4 w-4" />
                          </a>
                          <button
                            onClick={() => {
                              if (confirm(`Delete lead "${lead.name}"?`)) onDeleteLead(lead.id);
                            }}
                            className="p-1.5 hover:bg-red-500/10 hover:text-red-400 rounded-lg text-gray-500 cursor-pointer transition-all"
                            title="Delete Lead"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>

          </table>
        </div>

        {/* PAGINATION CONTROLS */}
        {processedLeads.length > 0 && (
          <div className="p-4 bg-black/25 border-t border-dark-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Entries Display */}
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-400 font-light">
                Showing <span className="font-semibold text-white">{Math.min(processedLeads.length, (currentPage - 1) * pageSize + 1)}</span> to{' '}
                <span className="font-semibold text-white">{Math.min(processedLeads.length, currentPage * pageSize)}</span> of{' '}
                <span className="font-semibold text-white">{processedLeads.length}</span> leads
              </span>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-gray-500 font-mono uppercase">Show:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="bg-black/30 border border-dark-border/80 text-[10px] text-gray-400 rounded-lg p-1.5 focus:outline-none focus:border-neon-lime/40 cursor-pointer"
                >
                  {[5, 8, 12, 20, 50].map(size => (
                    <option key={size} value={size} className="bg-dark-card text-gray-400">
                      {size}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Navigation buttons */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="h-8 w-8 rounded-lg border border-dark-border hover:border-neon-lime/30 flex items-center justify-center text-gray-400 hover:text-white cursor-pointer transition-all disabled:opacity-35 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              
              {/* Simple page numbers */}
              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNo = i + 1;
                const isCurrent = pageNo === currentPage;
                return (
                  <button
                    key={pageNo}
                    onClick={() => setCurrentPage(pageNo)}
                    className={`h-8 w-8 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center justify-center ${
                      isCurrent 
                        ? 'bg-neon-lime text-black shadow-neon font-bold' 
                        : 'border border-transparent text-gray-400 hover:text-white hover:bg-dark-hover'
                    }`}
                  >
                    {pageNo}
                  </button>
                );
              })}

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="h-8 w-8 rounded-lg border border-dark-border hover:border-neon-lime/30 flex items-center justify-center text-gray-400 hover:text-white cursor-pointer transition-all disabled:opacity-35 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
