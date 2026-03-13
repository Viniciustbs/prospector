'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { CLASSIFICATION_BADGE_COLORS, CLASSIFICATION_LABELS } from '@/constants/classifications';
import type { SearchResult, ProgressStep } from '@/types/search';

export default function SearchPage() {
  const [segment, setSegment] = useState('');
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState<ProgressStep[]>([]);
  const [currentStep, setCurrentStep] = useState<ProgressStep | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    setProgress([]);
    setCurrentStep(null);

    try {
      await api.searchStream(segment, city, (event: any) => {
        if (event.type === 'done') {
          setResult(event.data);
          setCurrentStep(null);
          setProgress((prev) => [...prev, { type: 'done', message: event.message }]);
        } else if (event.type === 'error') {
          setError(event.message);
          setCurrentStep(null);
        } else {
          setCurrentStep(event);
          if (event.type !== 'analyzing') {
            setProgress((prev) => [...prev, event]);
          } else {
            setProgress((prev) => {
              const filtered = prev.filter((p) => p.type !== 'analyzing');
              return [...filtered, event];
            });
          }
        }
      });
    } catch (err: any) {
      setError(err.message || 'Erro ao realizar busca');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">Nova Busca</h2>

      <SearchForm
        segment={segment}
        city={city}
        loading={loading}
        onSegmentChange={setSegment}
        onCityChange={setCity}
        onSubmit={handleSearch}
      />

      {loading && <ProgressPanel currentStep={currentStep} progress={progress} />}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {result && <ResultsPanel result={result} />}
    </div>
  );
}

function SearchForm({
  segment,
  city,
  loading,
  onSegmentChange,
  onCityChange,
  onSubmit,
}: {
  segment: string;
  city: string;
  loading: boolean;
  onSegmentChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="bg-white rounded-lg border p-6 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Segmento</label>
          <input
            type="text"
            value={segment}
            onChange={(e) => onSegmentChange(e.target.value)}
            placeholder="Ex: restaurantes, clinicas, escritorios"
            className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
          <input
            type="text"
            value={city}
            onChange={(e) => onCityChange(e.target.value)}
            placeholder="Ex: Sao Paulo, Curitiba, Porto Alegre"
            className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            required
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Buscando e analisando...' : 'Buscar e Analisar'}
      </button>
    </form>
  );
}

function ProgressPanel({
  currentStep,
  progress,
}: {
  currentStep: ProgressStep | null;
  progress: ProgressStep[];
}) {
  const analysisProgress =
    currentStep?.type === 'analyzing' && currentStep.total
      ? ((currentStep.current || 0) / currentStep.total) * 100
      : null;

  return (
    <div className="bg-white rounded-lg border p-6 space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-medium text-gray-700">Processando...</span>
      </div>

      {analysisProgress !== null && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-500">
            <span>Analisando sites</span>
            <span>
              {currentStep!.current}/{currentStep!.total}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${analysisProgress}%` }}
            />
          </div>
        </div>
      )}

      <div className="space-y-1 max-h-48 overflow-y-auto">
        {progress.map((step, i) => (
          <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
            {step.type === 'done' ? (
              <span className="text-green-500 text-xs">&#10003;</span>
            ) : (
              <span className="text-indigo-500 text-xs">&#9679;</span>
            )}
            <span>{step.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResultsPanel({ result }: { result: SearchResult }) {
  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <div className="bg-white border rounded-lg px-4 py-3">
          <span className="text-2xl font-bold">{result.totalFound}</span>
          <span className="text-sm text-gray-500 ml-2">encontrados</span>
        </div>
        <div className="bg-indigo-50 border border-indigo-200 rounded-lg px-4 py-3">
          <span className="text-2xl font-bold text-indigo-700">{result.leadsGenerated}</span>
          <span className="text-sm text-indigo-600 ml-2">novos leads gerados</span>
        </div>
      </div>

      <div className="bg-white rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Empresa</th>
              <th className="px-4 py-3 font-medium">Telefone</th>
              <th className="px-4 py-3 font-medium">Site</th>
              <th className="px-4 py-3 font-medium">Classificação</th>
              <th className="px-4 py-3 font-medium">Tempo (ms)</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {result.leads.map((lead, i) => (
              <tr key={i}>
                <td className="px-4 py-3">
                  <p className="font-medium">{lead.name}</p>
                  <p className="text-xs text-gray-400">{lead.address}</p>
                </td>
                <td className="px-4 py-3">{lead.phone || '-'}</td>
                <td className="px-4 py-3 max-w-48 truncate text-xs">{lead.website || '-'}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${CLASSIFICATION_BADGE_COLORS[lead.classification] || ''}`}
                  >
                    {CLASSIFICATION_LABELS[lead.classification] || lead.classification}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500">
                  {lead.responseTimeMs ? `${lead.responseTimeMs}ms` : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
