import React, { useState } from 'react';
import { 
  Database, 
  Copy, 
  Check, 
  ArrowRight, 
  ShieldCheck, 
  Cpu, 
  HelpCircle,
  Code2,
  Table,
  Link,
  Lock
} from 'lucide-react';
import { SUPABASE_SCHEMA_SQL } from '../data';

export default function DatabaseSchemaPage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(SUPABASE_SCHEMA_SQL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ER Diagram Table Metadata representation
  const tablesMetadata = [
    {
      name: 'leads',
      description: 'Core CRM inquiries and customer records',
      columns: [
        { name: 'id', type: 'UUID', key: 'PK', desc: 'Primary key (auto UUID)' },
        { name: 'name', type: 'VARCHAR(255)', key: 'NOT NULL', desc: 'Full client name' },
        { name: 'email', type: 'VARCHAR(255)', key: 'NOT NULL', desc: 'Client communication email' },
        { name: 'phone', type: 'VARCHAR(50)', key: 'NULL', desc: 'Phone / WhatsApp digits' },
        { name: 'business_name', type: 'VARCHAR(255)', key: 'NULL', desc: 'Organization / Company name' },
        { name: 'business_type', type: 'VARCHAR(100)', key: 'NULL', desc: 'Business category' },
        { name: 'service', type: 'VARCHAR(100)', key: 'NOT NULL', desc: 'Service growth kit choice' },
        { name: 'status', type: 'VARCHAR(50)', key: 'NOT NULL', desc: 'NEW LEAD, DISCUSSION, etc.' },
        { name: 'notes', type: 'TEXT', key: 'NULL', desc: 'Internal detailed commentary' },
        { name: 'source', type: 'VARCHAR(50)', key: 'NOT NULL', desc: 'Website, Instagram, WhatsApp, etc.' },
        { name: 'created_at', type: 'TIMESTAMP', key: 'DEFAULT NOW', desc: 'UTC submission time' },
        { name: 'updated_at', type: 'TIMESTAMP', key: 'DEFAULT NOW', desc: 'UTC update time' },
      ],
      indexes: ['idx_leads_status', 'idx_leads_created_at']
    },
    {
      name: 'lead_tags',
      description: 'Unlimited custom tag mapping records (Many-to-One)',
      columns: [
        { name: 'id', type: 'UUID', key: 'PK', desc: 'Primary identifier' },
        { name: 'lead_id', type: 'UUID', key: 'FK', desc: 'References leads(id) CASCADE' },
        { name: 'tag_name', type: 'VARCHAR(50)', key: 'NOT NULL', desc: 'Text (Gym, Urgent, Clinic, etc)' },
        { name: 'created_at', type: 'TIMESTAMP', key: 'DEFAULT NOW', desc: 'UTC registration time' }
      ],
      indexes: ['idx_lead_tags_lead_id']
    },
    {
      name: 'lead_notes',
      description: 'Communication threads and activity notes',
      columns: [
        { name: 'id', type: 'UUID', key: 'PK', desc: 'Primary key' },
        { name: 'lead_id', type: 'UUID', key: 'FK', desc: 'References leads(id) CASCADE' },
        { name: 'content', type: 'TEXT', key: 'NOT NULL', desc: 'Note paragraph contents' },
        { name: 'author', type: 'VARCHAR(100)', key: 'DEFAULT Admin', desc: 'Note writer name' },
        { name: 'created_at', type: 'TIMESTAMP', key: 'DEFAULT NOW', desc: 'UTC registration time' }
      ],
      indexes: ['idx_lead_notes_lead_id']
    },
    {
      name: 'lead_timeline',
      description: 'Automatic historical status & interaction log',
      columns: [
        { name: 'id', type: 'UUID', key: 'PK', desc: 'Primary key' },
        { name: 'lead_id', type: 'UUID', key: 'FK', desc: 'References leads(id) CASCADE' },
        { name: 'action', type: 'VARCHAR(50)', key: 'NOT NULL', desc: 'created, status_changed, called, etc' },
        { name: 'description', type: 'TEXT', key: 'NOT NULL', desc: 'Detailed log description' },
        { name: 'created_at', type: 'TIMESTAMP', key: 'DEFAULT NOW', desc: 'UTC log time' }
      ],
      indexes: ['idx_lead_timeline_lead_id']
    },
    {
      name: 'website_visitors',
      description: 'Historical monthly visitor traffic summary',
      columns: [
        { name: 'id', type: 'UUID', key: 'PK', desc: 'Primary key' },
        { name: 'month', type: 'VARCHAR(50)', key: 'UNIQUE', desc: 'e.g., January 2026' },
        { name: 'visitors', type: 'INT', key: 'DEFAULT 0', desc: 'Cumulative visitor counter' },
        { name: 'leads_count', type: 'INT', key: 'DEFAULT 0', desc: 'Total inquiries recorded' },
        { name: 'conversions_count', type: 'INT', key: 'DEFAULT 0', desc: 'Inquiries successfully converted' },
        { name: 'created_at', type: 'TIMESTAMP', key: 'DEFAULT NOW', desc: 'UTC creation time' }
      ],
      indexes: []
    }
  ];

  return (
    <div className="p-8 space-y-8 select-none text-left">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold font-display text-white tracking-tight">Supabase Workbench</h2>
          <p className="text-sm text-gray-400 mt-1">
            Scalable PostgreSQL schema for the <span className="text-neon-lime">ScaleX Business Growth Kit</span>
          </p>
        </div>
        <button
          onClick={handleCopy}
          className="px-4 py-2.5 bg-neon-lime hover:bg-white text-black font-bold rounded-xl text-xs flex items-center gap-2 transition-all duration-300 cursor-pointer shadow-neon"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span>{copied ? 'Schema Copied!' : 'Copy SQL Schema'}</span>
        </button>
      </div>

      {/* ER Visual Diagram section */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider flex items-center gap-2">
          <Table className="h-4 w-4 text-neon-lime" />
          <span>Interactive ER Data Model Diagram</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {tablesMetadata.map((tbl) => (
            <div key={tbl.name} className="bg-dark-card border border-dark-border rounded-2xl overflow-hidden shadow-md flex flex-col justify-between">
              
              {/* Header */}
              <div className="bg-black/35 p-4 border-b border-dark-border flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white font-mono flex items-center gap-1.5 uppercase tracking-wide">
                    <Database className="h-3.5 w-3.5 text-neon-lime" />
                    <span>{tbl.name}</span>
                  </h4>
                  <p className="text-[10px] text-gray-500 font-light mt-0.5">{tbl.description}</p>
                </div>
                <span className="text-[9px] font-bold font-mono bg-neon-lime/10 text-neon-lime px-2 py-0.5 rounded border border-neon-lime/20">Table</span>
              </div>

              {/* Columns List */}
              <div className="p-4 space-y-2.5 divide-y divide-dark-border/40 flex-1">
                {tbl.columns.map((col) => (
                  <div key={col.name} className="flex items-start justify-between pt-2.5 first:pt-0 gap-3 text-[11px]">
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-mono font-semibold text-gray-200 flex items-center gap-1">
                        <span>{col.name}</span>
                        {col.key === 'PK' && <span className="text-[8px] font-bold font-mono text-cyan-400 bg-cyan-400/10 px-1 rounded">PK</span>}
                        {col.key === 'FK' && <span className="text-[8px] font-bold font-mono text-fuchsia-400 bg-fuchsia-400/10 px-1 rounded">FK</span>}
                      </p>
                      <p className="text-[10px] text-gray-500 font-light truncate">{col.desc}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono text-gray-400 font-medium">{col.type}</span>
                      <span className="block text-[8px] text-gray-500 font-mono font-bold mt-0.5">{col.key}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Indexes Footer */}
              {tbl.indexes.length > 0 && (
                <div className="bg-black/15 p-3.5 border-t border-dark-border/50 text-[10px] font-mono text-gray-500 space-y-1">
                  <span className="text-neon-lime text-[9px] uppercase tracking-wider font-bold">Indexes:</span>
                  <div className="flex flex-wrap gap-1">
                    {tbl.indexes.map(idx => (
                      <span key={idx} className="bg-black/30 px-1.5 py-0.5 rounded border border-dark-border text-gray-400">
                        {idx}
                      </span>
                    ))}
                  </div>
                </div>
              )}

            </div>
          ))}
        </div>
      </div>

      {/* SQL Script Viewer */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider flex items-center gap-2">
          <Code2 className="h-4 w-4 text-cyan-400" />
          <span>Supabase Schema DDL Script</span>
        </h3>

        <div className="bg-dark-card border border-dark-border rounded-2xl overflow-hidden relative shadow-inner">
          
          {/* Header controls */}
          <div className="bg-black/30 p-3.5 border-b border-dark-border flex items-center justify-between text-xs font-mono">
            <span className="text-gray-400">scalex_supabase_schema.sql</span>
            <button
              onClick={handleCopy}
              className="px-2.5 py-1.5 hover:bg-dark-hover rounded-lg text-gray-400 hover:text-neon-lime cursor-pointer transition-all flex items-center gap-1 border border-transparent hover:border-dark-border"
            >
              {copied ? <Check className="h-3 w-3 text-neon-lime" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {/* Core code block */}
          <pre className="p-5 overflow-auto text-[11px] font-mono text-gray-300 leading-relaxed max-h-[350px] bg-black/25">
            {SUPABASE_SCHEMA_SQL}
          </pre>

        </div>
      </div>

      {/* Educational Integration guidelines */}
      <div className="bg-dark-card border border-dark-border rounded-2xl p-6 space-y-6 shadow">
        <h3 className="text-base font-bold font-display text-white border-b border-dark-border/40 pb-3 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-neon-lime" />
          <span>Real-World Supabase Integration Guide</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="space-y-2">
            <div className="h-8 w-8 rounded-lg bg-neon-lime/10 border border-neon-lime/30 text-neon-lime flex items-center justify-center font-bold text-xs font-mono shadow-neon">
              01
            </div>
            <h4 className="text-xs font-bold text-white">Create Supabase Project</h4>
            <p className="text-xs text-gray-400 font-light leading-relaxed">
              Navigate to <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-neon-lime hover:underline inline-flex items-center gap-0.5">Supabase.com <Link className="h-2.5 w-2.5" /></a> and provision a free PostgreSQL database. Retrieve your project's URL and anonymized API keys.
            </p>
          </div>

          <div className="space-y-2">
            <div className="h-8 w-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center font-bold text-xs font-mono">
              02
            </div>
            <h4 className="text-xs font-bold text-white">Execute SQL Script</h4>
            <p className="text-xs text-gray-400 font-light leading-relaxed">
              Open the <strong>SQL Editor</strong> workspace inside your Supabase browser dashboard, paste the exact DDL SQL script shown above, and run it to instantly create all tables, indexes, and cascades.
            </p>
          </div>

          <div className="space-y-2">
            <div className="h-8 w-8 rounded-lg bg-fuchsia-500/10 border border-fuchsia-500/30 text-fuchsia-400 flex items-center justify-center font-bold text-xs font-mono">
              03
            </div>
            <h4 className="text-xs font-bold text-white">Link Environment variables</h4>
            <p className="text-xs text-gray-400 font-light leading-relaxed">
              Add your credentials into your project's <code>.env</code> file. AI Studio automatically prompts the user safely without leaking credentials in code repositories.
            </p>
          </div>

        </div>

        <div className="p-4 bg-black/20 border border-dark-border/40 rounded-xl flex items-start gap-3">
          <Lock className="h-5 w-5 text-neon-lime shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h5 className="text-xs font-bold text-white font-display">Row Level Security (RLS) is Active</h5>
            <p className="text-[11px] text-gray-500 font-light leading-relaxed">
              The provided SQL schema enforces strict Row-Level-Security (RLS) policies. Only authenticated administrators linked via Supabase Auth can query, update, insert, or delete record tables, securing your ScaleX client logs from any unauthorized external reads.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
