'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Badge, Button, Card, ErrorState, PageHeader, Select, Spinner, Table } from '@/components/ui';

type FinancialReport = {
  period: string;
  dateRange: { start: string; end: string };
  summary: {
    totalRevenue: number;
    previousRevenue: number;
    revenueChangePct: number;
    totalExpenditure: number;
    previousExpenditure: number;
    expenditureChangePct: number;
    pendingExpenditureAmount: number;
    pendingExpenditureCount: number;
    netMargin: number;
    previousNetMargin: number;
    netMarginChangePct: number;
    profitMarginPct: number;
  };
  commercialPerformance: {
    totalInvoiced: number;
    invoiceCount: number;
    bookingsCount: number;
    dealsWonCount: number;
    leadsCount: number;
    conversionRatePct: number;
    paymentCount: number;
  };
  departmentalBreakdown: { department: string; expenditure: number; requests: number }[];
  transactions: {
    id: string;
    type: 'REVENUE' | 'EXPENDITURE';
    reference: string;
    title: string;
    category: string;
    department: string;
    amount: number;
    currency: string;
    status: string;
    date: string;
  }[];
};

export default function ReportsHubPage() {
  const [period, setPeriod] = useState<'daily' | 'monthly' | 'annual' | 'custom'>('monthly');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [report, setReport] = useState<FinancialReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function buildQuery() {
    const qs = new URLSearchParams({ period });
    if (startDate) qs.set('startDate', startDate);
    if (endDate) qs.set('endDate', endDate);
    return qs.toString();
  }

  async function loadReport() {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<FinancialReport>(`/reports/financial-summary?${buildQuery()}`);
      setReport(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load financial & commercial report');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period]);

  async function handleExport(format: 'pdf' | 'excel') {
    setExporting(format);
    setError(null);
    try {
      const ext = format === 'pdf' ? 'pdf' : 'xlsx';
      await api.downloadBlob(
        `/reports/export/${format}?${buildQuery()}`,
        `atlas-gsa-${period}-report.${ext}`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : `Failed to export ${format.toUpperCase()}`);
    } finally {
      setExporting(null);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <PageHeader
        title="Reporting & Commercial Finance"
        subtitle="Daily, monthly & annual reports • Revenue & expenditure summaries • PDF & Excel exports"
        action={
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Link href="/reports/weekly-sales" className="btn btn-secondary">
              Weekly Sales Report
            </Link>
            <Button variant="secondary" disabled={exporting !== null} onClick={() => void handleExport('excel')}>
              {exporting === 'excel' ? 'Exporting…' : 'Export Excel (.xlsx)'}
            </Button>
            <Button disabled={exporting !== null} onClick={() => void handleExport('pdf')}>
              {exporting === 'pdf' ? 'Exporting…' : 'Export PDF'}
            </Button>
          </div>
        }
      />

      {error && <ErrorState message={error} />}

      {/* Date & Period Filters */}
      <Card title="Report Period & Date Filters">
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <Select
            label="Report Cadence"
            value={period}
            onChange={(e) => setPeriod(e.target.value as 'daily' | 'monthly' | 'annual' | 'custom')}
            options={[
              { value: 'daily', label: 'Daily Report (Today)' },
              { value: 'monthly', label: 'Monthly Report (This Month)' },
              { value: 'annual', label: 'Annual Report (This Year)' },
              { value: 'custom', label: 'Custom Date Range' },
            ]}
          />
          <label className="field">
            <span className="field-label">Start Date</span>
            <input
              type="date"
              className="input"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPeriod('custom');
              }}
            />
          </label>
          <label className="field">
            <span className="field-label">End Date</span>
            <input
              type="date"
              className="input"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPeriod('custom');
              }}
            />
          </label>
          <Button onClick={() => void loadReport()}>Apply Filter</Button>
        </div>
      </Card>

      {loading || !report ? (
        <Spinner />
      ) : (
        <>
          {/* Revenue & Expenditure Summaries + Financial Comparisons */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            <Card>
              <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>TOTAL REVENUE</div>
              <div style={{ fontSize: '26px', fontWeight: 800, color: '#16a34a', marginTop: '4px' }}>
                GHS {report.summary.totalRevenue.toLocaleString()}
              </div>
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                vs prev period: {report.summary.revenueChangePct >= 0 ? '+' : ''}
                {report.summary.revenueChangePct}% (GHS {report.summary.previousRevenue.toLocaleString()})
              </div>
            </Card>
            <Card>
              <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>APPROVED EXPENDITURE</div>
              <div style={{ fontSize: '26px', fontWeight: 800, color: '#dc2626', marginTop: '4px' }}>
                GHS {report.summary.totalExpenditure.toLocaleString()}
              </div>
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                vs prev period: {report.summary.expenditureChangePct >= 0 ? '+' : ''}
                {report.summary.expenditureChangePct}% (Pending: GHS {report.summary.pendingExpenditureAmount.toLocaleString()})
              </div>
            </Card>
            <Card>
              <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>NET COMMERCIAL MARGIN</div>
              <div
                style={{
                  fontSize: '26px',
                  fontWeight: 800,
                  color: report.summary.netMargin >= 0 ? '#0284c7' : '#dc2626',
                  marginTop: '4px',
                }}
              >
                GHS {report.summary.netMargin.toLocaleString()}
              </div>
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                Profit Margin: {report.summary.profitMarginPct}%
              </div>
            </Card>
            <Card>
              <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>COMMERCIAL PERFORMANCE</div>
              <div style={{ fontSize: '26px', fontWeight: 800, marginTop: '4px' }}>
                {report.commercialPerformance.bookingsCount} Bookings
              </div>
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                {report.commercialPerformance.dealsWonCount} Deals Won • {report.commercialPerformance.conversionRatePct}% Conversion
              </div>
            </Card>
          </div>

          {/* Departmental Financial Comparison */}
          {report.departmentalBreakdown.length > 0 && (
            <Card title="Departmental Expenditure Breakdown">
              <Table
                rows={report.departmentalBreakdown.map((d) => ({ ...d, id: d.department }))}
                columns={[
                  { key: 'department', label: 'Department' },
                  { key: 'requests', label: 'Approved Requests' },
                  {
                    key: 'expenditure',
                    label: 'Total Expenditure',
                    render: (r) => <strong>GHS {r.expenditure.toLocaleString()}</strong>,
                  },
                ]}
              />
            </Card>
          )}

          {/* Transaction Reports */}
          <Card title={`Transaction Report (${report.transactions.length} records)`}>
            <Table
              rows={report.transactions}
              columns={[
                { key: 'date', label: 'Date', render: (r) => r.date.slice(0, 10) },
                {
                  key: 'type',
                  label: 'Type',
                  render: (r) => <Badge>{r.type}</Badge>,
                },
                { key: 'reference', label: 'Reference' },
                { key: 'title', label: 'Description' },
                { key: 'department', label: 'Department' },
                {
                  key: 'amount',
                  label: 'Amount',
                  render: (r) => (
                    <strong style={{ color: r.type === 'REVENUE' ? '#16a34a' : '#dc2626' }}>
                      {r.type === 'REVENUE' ? '+' : '-'} {r.currency} {r.amount.toLocaleString()}
                    </strong>
                  ),
                },
                { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
              ]}
            />
          </Card>
        </>
      )}
    </div>
  );
}
