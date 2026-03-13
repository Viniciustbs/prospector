'use client';

import { useEffect, useRef, useState } from 'react';
import { BarChart, PieChart } from 'echarts/charts';
import {
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
} from 'echarts/components';
import * as echarts from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { api } from '@/lib/api';
import {
  CLASSIFICATION_LABELS,
  CLASSIFICATION_CHART_COLORS,
  CLASSIFICATION_CARD_BG,
  CLASSIFICATION_CARD_TEXT,
} from '@/constants/classifications';
import { STATUS_LABELS, STATUS_CHART_COLORS } from '@/constants/status';
import { useChart } from '@/hooks/useChart';
import { Spinner } from '@/components/Spinner';
import { SummaryCard } from '@/components/SummaryCard';
import { IconUsers, IconCheckCircle, IconTrend, IconBarChart } from '@/components/icons';
import type { DashboardData } from '@/types/dashboard';

echarts.use([
  PieChart,
  BarChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  CanvasRenderer,
]);

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const pieRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api
      .getDashboard()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const totalClassified = data
    ? Object.values(data.byClassification).reduce((a, b) => a + b, 0)
    : 0;
  const qualifiedLeads = data ? totalClassified - (data.byClassification['adequate'] || 0) : 0;
  const converted = data?.byStatus['converted'] || 0;
  const conversionRate =
    totalClassified > 0 ? ((converted / totalClassified) * 100).toFixed(1) : '0';

  useChart(
    pieRef,
    {
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: {
        orient: 'vertical',
        right: 10,
        top: 'center',
        textStyle: { fontSize: 12, color: '#6b7280' },
      },
      series: [
        {
          type: 'pie',
          radius: ['45%', '75%'],
          center: ['35%', '50%'],
          avoidLabelOverlap: true,
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
          label: { show: false },
          emphasis: {
            label: { show: true, fontSize: 14, fontWeight: 'bold' },
            itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.2)' },
          },
          data: Object.entries(data?.byClassification || {})
            .filter(([, v]) => v > 0)
            .map(([key, value]) => ({
              name: CLASSIFICATION_LABELS[key] || key,
              value,
              itemStyle: { color: CLASSIFICATION_CHART_COLORS[key] || '#ccc' },
            }))
            .sort((a, b) => b.value - a.value),
        },
      ],
    },
    [data],
  );

  const statusEntries = Object.entries(STATUS_LABELS);
  useChart(
    barRef,
    {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: 110, right: 30, top: 10, bottom: 30 },
      xAxis: {
        type: 'value',
        axisLabel: { color: '#9ca3af', fontSize: 11 },
        splitLine: { lineStyle: { color: '#f3f4f6' } },
      },
      yAxis: {
        type: 'category',
        data: statusEntries.map(([, label]) => label).reverse(),
        axisLabel: { color: '#6b7280', fontSize: 12 },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: [
        {
          type: 'bar',
          barWidth: 20,
          itemStyle: { borderRadius: [0, 4, 4, 0] },
          data: statusEntries
            .map(([key]) => ({
              value: data?.byStatus[key] || 0,
              itemStyle: { color: STATUS_CHART_COLORS[key] || '#ccc' },
            }))
            .reverse(),
        },
      ],
    },
    [data],
  );

  if (loading) return <Spinner />;
  if (!data)
    return <p className="text-gray-500">Sem dados disponíveis. Faça uma busca primeiro.</p>;

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          label="Total de Leads"
          value={data.totalLeads}
          icon={<IconUsers />}
          accent="indigo"
        />
        <SummaryCard
          label="Leads Qualificados"
          value={qualifiedLeads}
          icon={<IconCheckCircle />}
          accent="emerald"
        />
        <SummaryCard label="Convertidos" value={converted} icon={<IconTrend />} accent="violet" />
        <SummaryCard
          label="Taxa de Conversão"
          value={`${conversionRate}%`}
          icon={<IconBarChart />}
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border p-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">
            Distribuição por Classificação
          </h3>
          <div ref={pieRef} style={{ width: '100%', height: 300 }} />
        </div>
        <div className="bg-white rounded-xl border p-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Pipeline de Status</h3>
          <div ref={barRef} style={{ width: '100%', height: 300 }} />
        </div>
      </div>

      <ClassificationGrid data={data} />
      <RecentSearchesTable searches={data.recentSearches} />
    </div>
  );
}

function ClassificationGrid({ data }: { data: DashboardData }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Classificações</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {Object.entries(CLASSIFICATION_LABELS).map(([key, label]) => {
          const count = data.byClassification[key] || 0;
          return (
            <div
              key={key}
              className={`rounded-xl border p-4 ${CLASSIFICATION_CARD_BG[key] || 'bg-white'}`}
            >
              <p className={`text-2xl font-bold ${CLASSIFICATION_CARD_TEXT[key] || ''}`}>{count}</p>
              <p className="text-xs text-gray-500 mt-1">{label}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RecentSearchesTable({ searches }: { searches: DashboardData['recentSearches'] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Buscas Recentes</h3>
      <div className="bg-white rounded-xl border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium text-gray-600">Segmento</th>
              <th className="px-4 py-3 font-medium text-gray-600">Cidade</th>
              <th className="px-4 py-3 font-medium text-gray-600">Encontrados</th>
              <th className="px-4 py-3 font-medium text-gray-600">Leads Gerados</th>
              <th className="px-4 py-3 font-medium text-gray-600">Data</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {searches.map((s) => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{s.segment}</td>
                <td className="px-4 py-3 text-gray-600">{s.city}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                    {s.totalFound}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700">
                    {s.leadsGenerated}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">
                  {new Date(s.createdAt).toLocaleDateString('pt-BR')}
                </td>
              </tr>
            ))}
            {searches.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                  Nenhuma busca realizada ainda
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
