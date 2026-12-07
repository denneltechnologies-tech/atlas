'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Badge, Button, Card, ErrorState, PageHeader, Spinner } from '@/components/ui';

type AnalyticsData = {
  dateRange: { start: string; end: string };
  kpis: {
    totalRevenue: number;
    totalExpenditure: number;
    netSurplus: number;
    activeStaff: number;
    totalBookings: number;
    leadsCount: number;
    dealsWon: number;
    pipelineValue: number;
  };
  monthlyTrends: { label: string; revenue: number; expenditure: number; net: number }[];
  departmentalComparison: { department: string; staffCount: number; expenditure: number; payroll: number }[];
  expenditureByCategory: { category: string; amount: number }[];
  insights: { title: string; detail: string; tone: 'positive' | 'warning' | 'info' }[];
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  async function loadAnalytics() {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (startDate) qs.set('startDate', startDate);
      if (endDate) qs.set('endDate', endDate);
      const res = await api.get<AnalyticsData>(`/reports/analytics?${qs.toString()}`);
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const maxTrendValue = Math.max(
    1,
    ...(data?.monthlyTrends.flatMap((m) => [m.revenue, m.expenditure]) ?? [1]),
  );

  const maxDeptSpend = Math.max(
    1,
    ...(data?.departmentalComparison.map((d) => d.expenditure) ?? [1]),
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <PageHeader
        title="Analytical Tools & Business Insights"
        subtitle="Interactive financial trends, operational performance, departmental comparisons & executive insights"
        action={
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="date"
              className="input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <input
              type="date"
              className="input"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
            <Button onClick={() => void loadAnalytics()}>Refresh Analytics</Button>
          </div>
        }
      />

      {error && <ErrorState message={error} />}

      {loading || !data ? (
        <Spinner />
      ) : (
        <>
          {/* Operational & Financial KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            <Card>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>REVENUE</div>
              <div style={{ fontSize: '22px', fontWeight: 800, color: '#16a34a' }}>
                GHS {data.kpis.totalRevenue.toLocaleString()}
              </div>
            </Card>
            <Card>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>EXPENDITURE</div>
              <div style={{ fontSize: '22px', fontWeight: 800, color: '#dc2626' }}>
                GHS {data.kpis.totalExpenditure.toLocaleString()}
              </div>
            </Card>
            <Card>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>NET SURPLUS</div>
              <div style={{ fontSize: '22px', fontWeight: 800, color: '#0284c7' }}>
                GHS {data.kpis.netSurplus.toLocaleString()}
              </div>
            </Card>
            <Card>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>ACTIVE STAFF</div>
              <div style={{ fontSize: '22px', fontWeight: 800 }}>{data.kpis.activeStaff}</div>
            </Card>
            <Card>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>BOOKINGS / DEALS WON</div>
              <div style={{ fontSize: '22px', fontWeight: 800 }}>
                {data.kpis.totalBookings} / {data.kpis.dealsWon}
              </div>
            </Card>
          </div>

          {/* Interactive Financial Trends Bar Chart */}
          <Card title="Interactive Financial Trends (Revenue vs Expenditure)">
            <div style={{ display: 'flex', gap: '16px', marginBottom: '12px', fontSize: '13px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '12px', height: '12px', background: '#16a34a', borderRadius: '3px' }} />
                Revenue
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '12px', height: '12px', background: '#ef4444', borderRadius: '3px' }} />
                Expenditure
              </span>
              {hoveredIdx !== null && data.monthlyTrends[hoveredIdx] && (
                <span style={{ marginLeft: 'auto', fontWeight: 700, color: '#0f172a' }}>
                  {data.monthlyTrends[hoveredIdx].label}: Rev GHS{' '}
                  {data.monthlyTrends[hoveredIdx].revenue.toLocaleString()} | Exp GHS{' '}
                  {data.monthlyTrends[hoveredIdx].expenditure.toLocaleString()} | Net GHS{' '}
                  {data.monthlyTrends[hoveredIdx].net.toLocaleString()}
                </span>
              )}
            </div>
            <div style={{ overflowX: 'auto' }}>
              <svg width="100%" height="260" viewBox="0 0 720 260" style={{ minWidth: '520px' }}>
                {data.monthlyTrends.map((m, idx) => {
                  const groupWidth = 720 / Math.max(1, data.monthlyTrends.length);
                  const x = idx * groupWidth + groupWidth * 0.2;
                  const barW = Math.min(28, groupWidth * 0.26);
                  const revH = (m.revenue / maxTrendValue) * 190;
                  const expH = (m.expenditure / maxTrendValue) * 190;
                  return (
                    <g
                      key={m.label}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      style={{ cursor: 'pointer' }}
                    >
                      <rect
                        x={x}
                        y={210 - revH}
                        width={barW}
                        height={Math.max(2, revH)}
                        rx={4}
                        fill={hoveredIdx === idx ? '#15803d' : '#22c55e'}
                      />
                      <rect
                        x={x + barW + 4}
                        y={210 - expH}
                        width={barW}
                        height={Math.max(2, expH)}
                        rx={4}
                        fill={hoveredIdx === idx ? '#b91c1c' : '#ef4444'}
                      />
                      <text x={x + barW} y={235} textAnchor="middle" fontSize="11" fill="#475569">
                        {m.label}
                      </text>
                    </g>
                  );
                })}
                <line x1="0" y1="210" x2="720" y2="210" stroke="#cbd5e1" strokeWidth="1" />
              </svg>
            </div>
          </Card>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
            {/* Departmental Comparisons */}
            <Card title="Departmental Comparisons (Spend & Headcount)">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {data.departmentalComparison.length === 0 ? (
                  <div style={{ color: '#64748b' }}>No departmental data recorded yet.</div>
                ) : (
                  data.departmentalComparison.map((d) => {
                    const pct = Math.round((d.expenditure / maxDeptSpend) * 100);
                    return (
                      <div key={d.department}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                          <strong>{d.department}</strong>
                          <span>
                            {d.staffCount} staff • GHS {d.expenditure.toLocaleString()}
                          </span>
                        </div>
                        <div style={{ height: '10px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                          <div style={{ width: `${Math.max(4, pct)}%`, height: '100%', background: '#0284c7' }} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>

            {/* Automated Business Insights */}
            <Card title="Business Insights & Operational Signals">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {data.insights.length === 0 ? (
                  <div style={{ color: '#64748b' }}>Record transactions, leads, and HR requests to generate insights.</div>
                ) : (
                  data.insights.map((ins, i) => (
                    <div
                      key={i}
                      style={{
                        padding: '12px',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0',
                        background:
                          ins.tone === 'positive'
                            ? '#f0fdf4'
                            : ins.tone === 'warning'
                              ? '#fef2f2'
                              : '#eff6ff',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>{ins.title}</strong>
                        <Badge>{ins.tone.toUpperCase()}</Badge>
                      </div>
                      <p style={{ fontSize: '13px', color: '#334155', marginTop: '4px', marginBottom: 0 }}>
                        {ins.detail}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
