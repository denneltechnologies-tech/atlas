'use client';

import React, { useEffect, useState } from 'react';
import { api, getApiOrigin } from '@/lib/api';
import { Badge, Button, Card, ErrorState, Input, PageHeader, Select, Spinner, Table, Textarea } from '@/components/ui';

type Expenditure = {
  id: string;
  referenceCode: string;
  title: string;
  purpose: string;
  category: string;
  department?: string | null;
  amount: number;
  currency: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'DISBURSED';
  receiptUrl?: string | null;
  receiptFileName?: string | null;
  requestedByName?: string | null;
  approvedByName?: string | null;
  rejectionReason?: string | null;
  transactionDate: string;
};

type Summary = {
  pendingCount: number;
  pendingAmount: number;
  approvedCount: number;
  approvedAmount: number;
  disbursedCount: number;
  disbursedAmount: number;
  rejectedCount: number;
  rejectedAmount: number;
};

const CATEGORIES = ['OPERATIONS', 'AIRPORT_OPS', 'TRAVEL', 'OFFICE_SUPPLIES', 'UTILITIES', 'MARKETING', 'STAFF_WELFARE', 'OTHER'];
const DEPARTMENTS = ['Operations & Airport GSA', 'Commercial & Sales', 'Ticketing & Reservations', 'Finance & Accounts', 'Human Resources', 'Administration'];

export default function ExpendituresPage() {
  const [items, setItems] = useState<Expenditure[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    purpose: '',
    category: 'OPERATIONS',
    department: DEPARTMENTS[0],
    amount: '',
    currency: 'GHS',
    transactionDate: new Date().toISOString().slice(0, 10),
    receiptUrl: '',
    receiptFileName: '',
    notes: '',
  });

  async function loadExpenditures() {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ limit: '100' });
      if (statusFilter !== 'ALL') qs.set('status', statusFilter);
      if (search.trim()) qs.set('search', search.trim());
      const res = await api.get<{ items: Expenditure[]; summary: Summary }>(`/expenditures?${qs.toString()}`);
      setItems(res?.items ?? []);
      setSummary(res?.summary ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load expenditure requests');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadExpenditures();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  async function handleReceiptUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const uploaded = await api.upload<{ receiptUrl: string; fileName: string }>('/expenditures/upload-receipt', fd);
      setForm((prev) => ({
        ...prev,
        receiptUrl: uploaded.receiptUrl,
        receiptFileName: uploaded.fileName,
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Receipt upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function submitRequest(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post('/expenditures', {
        ...form,
        amount: Number(form.amount),
      });
      setShowModal(false);
      setForm({
        title: '',
        purpose: '',
        category: 'OPERATIONS',
        department: DEPARTMENTS[0],
        amount: '',
        currency: 'GHS',
        transactionDate: new Date().toISOString().slice(0, 10),
        receiptUrl: '',
        receiptFileName: '',
        notes: '',
      });
      await loadExpenditures();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit financial request');
    }
  }

  async function decideRequest(id: string, status: 'APPROVED' | 'REJECTED' | 'DISBURSED') {
    let rejectionReason: string | undefined;
    if (status === 'REJECTED') {
      rejectionReason = window.prompt('Enter rejection reason (optional):') ?? undefined;
    }
    try {
      await api.post(`/expenditures/${id}/approve`, { status, rejectionReason });
      await loadExpenditures();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <PageHeader
        title="Transaction & Expenditure"
        subtitle="Submit financial requests, upload supporting receipts, approve/reject disbursements & track status"
        action={<Button onClick={() => setShowModal(true)}>+ New Financial Request</Button>}
      />

      {error && <ErrorState message={error} />}

      {summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
          <Card>
            <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>PENDING APPROVAL ({summary.pendingCount})</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#d97706', marginTop: '4px' }}>
              GHS {summary.pendingAmount.toLocaleString()}
            </div>
          </Card>
          <Card>
            <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>APPROVED ({summary.approvedCount})</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#16a34a', marginTop: '4px' }}>
              GHS {summary.approvedAmount.toLocaleString()}
            </div>
          </Card>
          <Card>
            <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>DISBURSED ({summary.disbursedCount})</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#0284c7', marginTop: '4px' }}>
              GHS {summary.disbursedAmount.toLocaleString()}
            </div>
          </Card>
          <Card>
            <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>REJECTED ({summary.rejectedCount})</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#dc2626', marginTop: '4px' }}>
              GHS {summary.rejectedAmount.toLocaleString()}
            </div>
          </Card>
        </div>
      )}

      <Card
        title="Expenditure Requests & Ledger"
        action={
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input
              className="input"
              placeholder="Search reference, title, staff..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void loadExpenditures()}
              style={{ width: '220px' }}
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Statuses' },
                { value: 'PENDING', label: 'Pending' },
                { value: 'APPROVED', label: 'Approved' },
                { value: 'DISBURSED', label: 'Disbursed' },
                { value: 'REJECTED', label: 'Rejected' },
              ]}
            />
            <Button variant="secondary" onClick={() => void loadExpenditures()}>
              Filter
            </Button>
          </div>
        }
      >
        {loading ? (
          <Spinner />
        ) : (
          <Table
            rows={items}
            columns={[
              {
                key: 'referenceCode',
                label: 'Reference',
                render: (r) => (
                  <div>
                    <div style={{ fontWeight: 700 }}>{r.referenceCode}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{r.transactionDate.slice(0, 10)}</div>
                  </div>
                ),
              },
              {
                key: 'title',
                label: 'Title & Purpose',
                render: (r) => (
                  <div>
                    <div style={{ fontWeight: 600 }}>{r.title}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{r.purpose}</div>
                  </div>
                ),
              },
              {
                key: 'department',
                label: 'Dept / Category',
                render: (r) => (
                  <div style={{ fontSize: '13px' }}>
                    <div>{r.department || 'General'}</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>{r.category}</div>
                  </div>
                ),
              },
              {
                key: 'amount',
                label: 'Amount',
                render: (r) => (
                  <strong>
                    {r.currency} {r.amount.toLocaleString()}
                  </strong>
                ),
              },
              {
                key: 'receipt',
                label: 'Receipt',
                render: (r) =>
                  r.receiptUrl ? (
                    <a
                      href={`${getApiOrigin()}${r.receiptUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: '#16a34a', fontWeight: 600, textDecoration: 'underline' }}
                    >
                      {r.receiptFileName || 'View Receipt'}
                    </a>
                  ) : (
                    <span style={{ color: '#94a3b8' }}>None</span>
                  ),
              },
              { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
              {
                key: 'actions',
                label: 'Workflow',
                render: (r) => (
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {r.status === 'PENDING' && (
                      <>
                        <Button onClick={() => void decideRequest(r.id, 'APPROVED')}>Approve</Button>
                        <Button variant="danger" onClick={() => void decideRequest(r.id, 'REJECTED')}>
                          Reject
                        </Button>
                      </>
                    )}
                    {r.status === 'APPROVED' && (
                      <Button variant="secondary" onClick={() => void decideRequest(r.id, 'DISBURSED')}>
                        Mark Disbursed
                      </Button>
                    )}
                  </div>
                ),
              },
            ]}
          />
        )}
      </Card>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: '600px', width: '95%' }}>
            <div className="modal-header">
              <h2>Submit Financial / Expenditure Request</h2>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={submitRequest} style={{ display: 'grid', gap: '12px', padding: '16px' }}>
              <Input
                label="Request Title"
                name="title"
                required
                placeholder="e.g., Kotoka Airport Station Supplies"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <Textarea
                label="Purpose / Justification"
                name="purpose"
                rows={2}
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <Input
                  label="Amount"
                  name="amount"
                  type="number"
                  step="0.01"
                  required
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
                <Select
                  label="Currency"
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  options={[
                    { value: 'GHS', label: 'GHS (Ghana Cedis)' },
                    { value: 'USD', label: 'USD (US Dollars)' },
                  ]}
                />
                <Select
                  label="Category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                />
                <Select
                  label="Department"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  options={DEPARTMENTS.map((d) => ({ value: d, label: d }))}
                />
                <Input
                  label="Transaction Date"
                  name="transactionDate"
                  type="date"
                  value={form.transactionDate}
                  onChange={(e) => setForm({ ...form, transactionDate: e.target.value })}
                />
                <label className="field">
                  <span className="field-label">Upload Receipt (PDF/Image)</span>
                  <input type="file" accept="image/*,.pdf" onChange={handleReceiptUpload} />
                  {uploading && <span style={{ fontSize: '12px', color: '#64748b' }}>Uploading…</span>}
                  {form.receiptFileName && (
                    <span style={{ fontSize: '12px', color: '#16a34a' }}>Attached: {form.receiptFileName}</span>
                  )}
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <Button variant="secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={uploading}>
                  Submit Request
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
