'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { MONTH_NAMES } from '@/constants/months';
import { Spinner } from '@/components/Spinner';
import {
  IconSearch,
  IconPin,
  IconMonitor,
  IconCalendar,
  IconDollar,
  IconDatabase,
  IconBolt,
} from '@/components/icons';
import type { CostReport } from '@/types/cost';

async function fetchUsdBrl(): Promise<number | null> {
  try {
    const res = await fetch('https://economia.awesomeapi.com.br/json/last/USD-BRL');
    const json = await res.json();
    return parseFloat(json.USDBRL.bid);
  } catch {
    return null;
  }
}

function BrlHint({ usd, rate }: { usd: number; rate: number | null }) {
  if (!rate || usd === 0) return null;
  return (
    <span className="text-[11px] text-gray-400 font-normal ml-1">
      (~R$ {(usd * rate).toFixed(2)})
    </span>
  );
}

const API_ROWS = [
  {
    key: 'textSearch' as const,
    label: 'Text Search',
    desc: 'Busca por segmento + cidade',
    icon: <IconSearch />,
    color: 'bg-blue-50 text-blue-600',
  },
  {
    key: 'placeDetails' as const,
    label: 'Place Details',
    desc: 'Detalhes de cada empresa',
    icon: <IconPin />,
    color: 'bg-violet-50 text-violet-600',
  },
  {
    key: 'siteAnalysis' as const,
    label: 'Análise de sites',
    desc: 'Axios + Cheerio (sem custo)',
    icon: <IconMonitor />,
    color: 'bg-gray-50 text-gray-500',
  },
];

export default function CostsPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [report, setReport] = useState<CostReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [usdBrl, setUsdBrl] = useState<number | null>(null);

  useEffect(() => {
    fetchUsdBrl().then(setUsdBrl);
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .getCostReport(year, month)
      .then(setReport)
      .finally(() => setLoading(false));
  }, [year, month]);

  const totalCalls = report
    ? report.usage.textSearch + report.usage.placeDetails + report.usage.siteAnalysis
    : 0;

  return (
    <div className="space-y-8">
      <CostsHeader usdBrl={usdBrl} />
      <PeriodSelector month={month} year={year} onMonthChange={setMonth} onYearChange={setYear} />

      {loading ? (
        <Spinner />
      ) : report ? (
        <div className="space-y-6">
          <CostsSummaryCards report={report} totalCalls={totalCalls} usdBrl={usdBrl} />
          <CostsTable report={report} usdBrl={usdBrl} />
        </div>
      ) : null}
    </div>
  );
}

function CostsHeader({ usdBrl }: { usdBrl: number | null }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Custos API</h2>
        <p className="text-sm text-gray-400 mt-0.5">
          Relatório de consumo e gastos com APIs externas
        </p>
      </div>
      {usdBrl && (
        <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 border border-gray-200">
          <IconDollar className="w-4 h-4 text-gray-400" />
          <span className="text-xs text-gray-500">US$ 1 = R$ {usdBrl.toFixed(2)}</span>
        </div>
      )}
    </div>
  );
}

function PeriodSelector({
  month,
  year,
  onMonthChange,
  onYearChange,
}: {
  month: number;
  year: number;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-wrap items-center gap-4 shadow-sm">
      <div className="flex items-center gap-2 text-gray-400">
        <IconCalendar />
        <span className="text-sm font-medium text-gray-600">Período:</span>
      </div>
      <select
        value={month}
        onChange={(e) => onMonthChange(Number(e.target.value))}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-colors"
      >
        {MONTH_NAMES.map((name, i) => (
          <option key={i} value={i + 1}>
            {name}
          </option>
        ))}
      </select>
      <select
        value={year}
        onChange={(e) => onYearChange(Number(e.target.value))}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-colors"
      >
        {[2025, 2026, 2027].map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  );
}

function CostsSummaryCards({
  report,
  totalCalls,
  usdBrl,
}: {
  report: CostReport;
  totalCalls: number;
  usdBrl: number | null;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-lg p-2.5 bg-gray-50 text-gray-500">
            <IconDatabase />
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
              Operações
            </p>
            <p className="text-2xl font-bold text-gray-900">{report.usage.totalOperations}</p>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-lg p-2.5 bg-blue-50 text-blue-500">
            <IconBolt />
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
              Chamadas API
            </p>
            <p className="text-2xl font-bold text-gray-900">{totalCalls}</p>
          </div>
        </div>
      </div>
      <div className="bg-indigo-50 rounded-xl border border-indigo-200 p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-lg p-2.5 bg-indigo-100 text-indigo-500">
            <IconDollar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold text-indigo-400">
              Custo estimado
            </p>
            <p className="text-2xl font-bold text-indigo-700">
              US$ {report.costs.total.toFixed(2)}
            </p>
            {usdBrl && report.costs.total > 0 && (
              <p className="text-sm text-indigo-400 mt-0.5">
                ~R$ {(report.costs.total * usdBrl).toFixed(2)}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function CostsTable({ report, usdBrl }: { report: CostReport; usdBrl: number | null }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50/80 border-b border-gray-200">
            <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
              API
            </th>
            <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Chamadas
            </th>
            <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Preço / 1k
            </th>
            <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Custo
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {API_ROWS.map((row) => {
            const calls = report.usage[row.key];
            const isFree = row.key === 'siteAnalysis';
            const cost = isFree ? 0 : report.costs[row.key as 'textSearch' | 'placeDetails'];
            const price =
              row.key === 'textSearch'
                ? report.pricing.textSearchPer1k
                : row.key === 'placeDetails'
                  ? report.pricing.placeDetailsPer1k
                  : null;

            return (
              <tr key={row.key} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`rounded-lg p-2 ${row.color}`}>{row.icon}</div>
                    <div>
                      <p className="font-medium text-gray-900">{row.label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{row.desc}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 text-right">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                    {calls}
                  </span>
                </td>
                <td className="px-5 py-4 text-right text-gray-500">
                  {price !== null ? (
                    `US$ ${price.toFixed(2)}`
                  ) : (
                    <span className="text-gray-300">-</span>
                  )}
                </td>
                <td className="px-5 py-4 text-right">
                  {isFree ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-600 border border-green-200">
                      Grátis
                    </span>
                  ) : (
                    <span className="font-semibold text-gray-900">
                      US$ {cost.toFixed(2)}
                      <BrlHint usd={cost} rate={usdBrl} />
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="bg-gradient-to-r from-indigo-50 to-indigo-100/50 border-t border-indigo-200">
            <td className="px-5 py-4 font-bold text-gray-900" colSpan={3}>
              Total do período
            </td>
            <td className="px-5 py-4 text-right font-bold text-indigo-700 text-base">
              US$ {report.costs.total.toFixed(2)}
              <BrlHint usd={report.costs.total} rate={usdBrl} />
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
