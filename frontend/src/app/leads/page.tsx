'use client';

import { BoolCell } from '@/components/BoolCell';
import { ClassificationBadge } from '@/components/ClassificationBadge';
import { EmptyState } from '@/components/EmptyState';
import {
  IconAnalysis,
  IconClipboard,
  IconClose,
  IconContact,
  IconEdit,
  IconExternalLink,
  IconPhone,
  IconSearch,
} from '@/components/icons';
import { InfoCell } from '@/components/InfoCell';
import { SectionTitle } from '@/components/SectionTitle';
import { Spinner } from '@/components/Spinner';
import { CLASSIFICATION_LABELS } from '@/constants/classifications';
import { STATUS_DOT_COLORS, STATUS_LABELS, STATUS_OPTIONS } from '@/constants/status';
import { api } from '@/lib/api';
import type { Lead } from '@/types/lead';
import { useEffect, useState } from 'react';

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterClassification, setFilterClassification] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterSegment, setFilterSegment] = useState('');
  const [filterSegmentInput, setFilterSegmentInput] = useState('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [editingNotes, setEditingNotes] = useState('');

  const fetchLeads = async () => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (filterClassification) params.classification = filterClassification;
    if (filterStatus) params.status = filterStatus;
    if (filterSegment) params.segment = filterSegment;

    try {
      const data = await api.getLeads(params);
      setLeads(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => setFilterSegment(filterSegmentInput), 400);
    return () => clearTimeout(timeout);
  }, [filterSegmentInput]);

  useEffect(() => {
    fetchLeads();
  }, [filterClassification, filterStatus, filterSegment]);

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await api.updateLeadStatus(id, status);
      fetchLeads();
      if (selectedLead?.id === id) {
        setSelectedLead({ ...selectedLead, status });
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedLead) return;
    await api.updateLeadNotes(selectedLead.id, editingNotes);
    setSelectedLead({ ...selectedLead, notes: editingNotes });
    fetchLeads();
  };

  const openLeadDetail = (lead: Lead) => {
    setSelectedLead(lead);
    setEditingNotes(lead.notes || '');
  };

  const closeModal = () => setSelectedLead(null);

  return (
    <div className="space-y-6">
      <LeadsHeader loading={loading} count={leads.length} />

      <LeadsFilters
        segmentInput={filterSegmentInput}
        classification={filterClassification}
        status={filterStatus}
        onSegmentChange={setFilterSegmentInput}
        onClassificationChange={setFilterClassification}
        onStatusChange={setFilterStatus}
      />

      {loading ? (
        <Spinner />
      ) : (
        <LeadsTable
          leads={leads}
          onLeadClick={openLeadDetail}
          onStatusChange={handleStatusChange}
        />
      )}

      {selectedLead && (
        <LeadDetailModal
          lead={selectedLead}
          editingNotes={editingNotes}
          onNotesChange={setEditingNotes}
          onSaveNotes={handleSaveNotes}
          onStatusChange={handleStatusChange}
          onClose={closeModal}
        />
      )}
    </div>
  );
}

function LeadsHeader({ loading, count }: { loading: boolean; count: number }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900">Leads</h2>
      {!loading && (
        <p className="text-sm text-gray-400 mt-0.5">
          {count} resultado{count !== 1 ? 's' : ''}
        </p>
      )}
    </div>
  );
}

function LeadsFilters({
  segmentInput,
  classification,
  status,
  onSegmentChange,
  onClassificationChange,
  onStatusChange,
}: {
  segmentInput: string;
  classification: string;
  status: string;
  onSegmentChange: (value: string) => void;
  onClassificationChange: (value: string) => void;
  onStatusChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <div className="relative">
        <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={segmentInput}
          onChange={(e) => onSegmentChange(e.target.value)}
          placeholder="Buscar segmento..."
          className="border border-gray-200 rounded-lg pl-8 pr-3 py-2 text-sm w-48 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-colors"
        />
      </div>
      <select
        value={classification}
        onChange={(e) => onClassificationChange(e.target.value)}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-colors"
      >
        <option value="">Todas classificações</option>
        {Object.entries(CLASSIFICATION_LABELS).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
      <select
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-colors"
      >
        <option value="">Todos status</option>
        {Object.entries(STATUS_LABELS).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    </div>
  );
}

function LeadsTable({
  leads,
  onLeadClick,
  onStatusChange,
}: {
  leads: Lead[];
  onLeadClick: (lead: Lead) => void;
  onStatusChange: (id: string, status: string) => void;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50/80 border-b border-gray-200">
            <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Empresa
            </th>
            <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Classificação
            </th>
            <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Contato
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {leads.map((lead) => (
            <LeadRow
              key={lead.id}
              lead={lead}
              onClick={() => onLeadClick(lead)}
              onStatusChange={onStatusChange}
            />
          ))}
          {leads.length === 0 && (
            <tr>
              <td colSpan={4}>
                <EmptyState title="Nenhum lead encontrado" subtitle="Tente ajustar os filtros" />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function LeadRow({
  lead,
  onClick,
  onStatusChange,
}: {
  lead: Lead;
  onClick: () => void;
  onStatusChange: (id: string, status: string) => void;
}) {
  return (
    <tr className="cursor-pointer hover:bg-indigo-50/40 transition-colors" onClick={onClick}>
      <td className="px-5 py-3.5">
        <p className="font-medium text-gray-900">{lead.name}</p>
        <p className="text-xs text-gray-400 mt-0.5">
          {lead.segment} &middot; {lead.city}
        </p>
      </td>
      <td className="px-5 py-3.5">
        <ClassificationBadge classification={lead.classification} />
      </td>
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <span
            className={`w-2 h-2 rounded-full flex-shrink-0 ${STATUS_DOT_COLORS[lead.status] || 'bg-gray-400'}`}
          />
          <select
            value={lead.status}
            onChange={(e) => onStatusChange(lead.id, e.target.value)}
            className="border border-gray-200 rounded-lg px-2 py-1 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-colors"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
      </td>
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
          {lead.phone && (
            <a
              href={`tel:${lead.phone}`}
              className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
            >
              <IconPhone />
              Ligar
            </a>
          )}
          {lead.website && (
            <a
              href={lead.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 font-medium transition-colors"
            >
              <IconExternalLink />
              Site
            </a>
          )}
        </div>
      </td>
    </tr>
  );
}

function LeadDetailModal({
  lead,
  editingNotes,
  onNotesChange,
  onSaveNotes,
  onStatusChange,
  onClose,
}: {
  lead: Lead;
  editingNotes: string;
  onNotesChange: (value: string) => void;
  onSaveNotes: () => void;
  onStatusChange: (id: string, status: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[85vh] overflow-y-auto mx-4 p-0">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 rounded-t-2xl flex items-start justify-between z-10">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-gray-900 truncate">{lead.name}</h3>
            <div className="flex items-center gap-2 mt-1.5">
              <ClassificationBadge classification={lead.classification} />
              <span className="text-xs text-gray-400">
                {lead.segment} &middot; {lead.city}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="ml-4 rounded-lg p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <IconClose />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          <section>
            <SectionTitle icon={<IconContact />} label="Contato" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              <InfoCell label="Endereço" value={lead.address} full />
              <InfoCell label="Telefone" value={lead.phone} />
              <InfoCell label="Website" value={lead.website} link />
            </div>
          </section>

          <section>
            <SectionTitle icon={<IconAnalysis />} label="Análise Técnica" />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
              {lead.responseTimeMs !== null && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                    Resposta
                  </p>
                  <p className="text-lg font-bold text-gray-900 mt-0.5">
                    {lead.responseTimeMs}
                    <span className="text-xs text-gray-400 font-normal ml-0.5">ms</span>
                  </p>
                </div>
              )}
              <BoolCell label="Title" value={lead.hasTitle} />
              <BoolCell label="Meta Desc." value={lead.hasMetaDescription} />
              <BoolCell label="Headings" value={lead.hasHeadings} />
              <BoolCell label="SPA sem SSR" value={lead.isSpaNoSsr} inverted />
              {lead.siteBuilderName && (
                <div className="bg-purple-50 rounded-lg p-3">
                  <p className="text-[10px] uppercase tracking-wider text-purple-400 font-semibold">
                    Construtor
                  </p>
                  <p className="text-sm font-bold text-purple-700 mt-0.5">{lead.siteBuilderName}</p>
                </div>
              )}
            </div>
          </section>

          <section>
            <SectionTitle icon={<IconClipboard />} label="Status" />
            <div className="flex flex-wrap gap-1.5 mt-3">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => onStatusChange(lead.id, s)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    lead.status === s
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-600'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${lead.status === s ? 'bg-white' : STATUS_DOT_COLORS[s]}`}
                  />
                  {STATUS_LABELS[s]}
                </button>
              ))}
            </div>
          </section>

          <section>
            <SectionTitle icon={<IconEdit />} label="Observações" />
            <div className="mt-3">
              <textarea
                value={editingNotes}
                onChange={(e) => onNotesChange(e.target.value)}
                rows={3}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-colors resize-none"
                placeholder="Adicionar observações..."
              />
              <button
                onClick={onSaveNotes}
                className="mt-2 bg-indigo-600 text-white px-5 py-2 rounded-lg text-xs font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
              >
                Salvar observações
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
