'use client';

import React, { useEffect, useState } from 'react';
import { api, getApiOrigin } from '@/lib/api';
import { Badge, Button, Card, EmptyState, ErrorState, Input, PageHeader, Select, Spinner, Table, Textarea } from '@/components/ui';

type Policy = {
  id: string;
  title: string;
  category: string;
  version: string;
  description?: string | null;
  fileName: string;
  fileUrl: string;
  mimeType?: string | null;
  fileSize?: number | null;
  effectiveDate?: string | null;
  isActive: boolean;
  uploadedByName?: string | null;
  createdAt: string;
};

const POLICY_CATEGORIES = [
  { value: 'ALL', label: 'All Categories' },
  { value: 'HR_POLICY', label: 'HR & Staff Policy' },
  { value: 'FINANCE_EXPENDITURE', label: 'Finance & Expenditure' },
  { value: 'OPERATIONS_GSA', label: 'Airline GSA Operations (ASKY)' },
  { value: 'SAFETY_COMPLIANCE', label: 'Aviation Safety & Compliance' },
  { value: 'IT_SECURITY', label: 'IT & Data Security' },
  { value: 'CODE_OF_CONDUCT', label: 'Code of Conduct' },
  { value: 'GENERAL', label: 'General Policy' },
];

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState('ALL');
  const [search, setSearch] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    title: '',
    category: 'HR_POLICY',
    version: '1.0',
    description: '',
    effectiveDate: new Date().toISOString().slice(0, 10),
  });

  async function loadPolicies() {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (category !== 'ALL') qs.set('category', category);
      if (search.trim()) qs.set('search', search.trim());
      const res = await api.get<{ items: Policy[] }>(`/policies?${qs.toString()}`);
      setPolicies(res?.items ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load company policies');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPolicies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  async function uploadPolicy(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError('Please select a policy document file to upload.');
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', form.title);
      fd.append('category', form.category);
      fd.append('version', form.version);
      fd.append('description', form.description);
      fd.append('effectiveDate', form.effectiveDate);
      await api.upload('/policies', fd);
      setShowModal(false);
      setFile(null);
      setForm({
        title: '',
        category: 'HR_POLICY',
        version: '1.0',
        description: '',
        effectiveDate: new Date().toISOString().slice(0, 10),
      });
      await loadPolicies();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload policy');
    } finally {
      setUploading(false);
    }
  }

  async function deletePolicy(id: string) {
    if (!window.confirm('Delete this policy document?')) return;
    try {
      await api.delete(`/policies/${id}`);
      await loadPolicies();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete policy');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <PageHeader
        title="Company Policies"
        subtitle="Atlas GSA Ghana Limited — Upload, categorize, view, download & manage official policy documents"
        action={<Button onClick={() => setShowModal(true)}>+ Upload Policy Document</Button>}
      />

      {error && <ErrorState message={error} />}

      <Card
        title={`Policy Repository (${policies.length})`}
        action={
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input
              className="input"
              placeholder="Search policies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void loadPolicies()}
              style={{ width: '220px' }}
            />
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={POLICY_CATEGORIES}
            />
            <Button variant="secondary" onClick={() => void loadPolicies()}>
              Search
            </Button>
          </div>
        }
      >
        {loading ? (
          <Spinner />
        ) : policies.length === 0 ? (
          <EmptyState message="No company policy documents uploaded yet." />
        ) : (
          <Table
            rows={policies}
            columns={[
              {
                key: 'title',
                label: 'Policy Document',
                render: (p) => (
                  <div>
                    <div style={{ fontWeight: 700 }}>{p.title}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      {p.description || p.fileName}
                    </div>
                  </div>
                ),
              },
              { key: 'category', label: 'Category', render: (p) => <Badge>{p.category}</Badge> },
              { key: 'version', label: 'Version', render: (p) => `v${p.version}` },
              {
                key: 'effectiveDate',
                label: 'Effective Date',
                render: (p) => (p.effectiveDate ? p.effectiveDate.slice(0, 10) : p.createdAt.slice(0, 10)),
              },
              {
                key: 'uploadedByName',
                label: 'Uploaded By',
                render: (p) => p.uploadedByName || 'Admin',
              },
              {
                key: 'actions',
                label: 'View / Download / Manage',
                render: (p) => {
                  const baseUrl = `${getApiOrigin()}${p.fileUrl}`;
                  return (
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <a href={baseUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">
                        View
                      </a>
                      <a href={`${baseUrl}?download=1`} className="btn btn-primary">
                        Download
                      </a>
                      <Button variant="danger" onClick={() => void deletePolicy(p.id)}>
                        Delete
                      </Button>
                    </div>
                  );
                },
              },
            ]}
          />
        )}
      </Card>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: '560px', width: '95%' }}>
            <div className="modal-header">
              <h2>Upload Company Policy Document</h2>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={uploadPolicy} style={{ display: 'grid', gap: '12px', padding: '16px' }}>
              <Input
                label="Policy Title"
                name="title"
                required
                placeholder="e.g., ASKY GSA Ground Operations & Ticketing SOP"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <Select
                  label="Category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  options={POLICY_CATEGORIES.filter((c) => c.value !== 'ALL')}
                />
                <Input
                  label="Version"
                  name="version"
                  value={form.version}
                  onChange={(e) => setForm({ ...form, version: e.target.value })}
                />
                <Input
                  label="Effective Date"
                  name="effectiveDate"
                  type="date"
                  value={form.effectiveDate}
                  onChange={(e) => setForm({ ...form, effectiveDate: e.target.value })}
                />
                <label className="field">
                  <span className="field-label">Document File (PDF, DOCX, XLSX)</span>
                  <input
                    type="file"
                    required
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,image/*"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>
              <Textarea
                label="Description"
                name="description"
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <Button variant="secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={uploading}>
                  {uploading ? 'Uploading…' : 'Upload Policy'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
