'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Badge, Button, Card, ErrorState, Input, PageHeader, Select, Spinner, Table, Textarea } from '@/components/ui';

type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  position?: string | null;
  organization?: string | null;
  category: string;
  notes?: string | null;
  createdAt: string;
};

const CONTACT_CATEGORIES = [
  { value: 'ALL', label: 'All Categories' },
  { value: 'AIRLINE_PARTNER', label: 'Airline Partner (ASKY)' },
  { value: 'CORPORATE', label: 'Corporate Client' },
  { value: 'TRAVEL_AGENCY', label: 'Travel Agency' },
  { value: 'GOVERNMENT', label: 'Government / Aviation Authority' },
  { value: 'VENDOR', label: 'Vendor / Supplier' },
  { value: 'VIP', label: 'VIP Passenger' },
  { value: 'GENERAL', label: 'General Contact' },
];

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    whatsapp: '',
    position: '',
    organization: '',
    category: 'GENERAL',
    notes: '',
  });

  async function loadContacts() {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ limit: '100' });
      if (category !== 'ALL') qs.set('category', category);
      if (search.trim()) qs.set('search', search.trim());
      const res = await api.get<{ items: Contact[]; total: number }>(`/contacts?${qs.toString()}`);
      setContacts(res?.items ?? []);
      setTotal(res?.total ?? 0);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load contacts');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadContacts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  function openNew() {
    setEditing(null);
    setForm({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      whatsapp: '',
      position: '',
      organization: '',
      category: 'GENERAL',
      notes: '',
    });
    setShowModal(true);
  }

  function openEdit(c: Contact) {
    setEditing(c);
    setForm({
      firstName: c.firstName,
      lastName: c.lastName,
      email: c.email ?? '',
      phone: c.phone ?? '',
      whatsapp: c.whatsapp ?? '',
      position: c.position ?? '',
      organization: c.organization ?? '',
      category: c.category || 'GENERAL',
      notes: c.notes ?? '',
    });
    setShowModal(true);
  }

  async function saveContact(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (editing) {
        await api.patch(`/contacts/${editing.id}`, form);
      } else {
        await api.post('/contacts', form);
      }
      setShowModal(false);
      await loadContacts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save contact');
    }
  }

  async function deleteContact(id: string) {
    if (!window.confirm('Delete this contact record?')) return;
    try {
      await api.delete(`/contacts/${id}`);
      await loadContacts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete contact');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <PageHeader
        title="Contact Management"
        subtitle="Atlas GSA Ghana Limited — Categorized directory of airline partners, agencies, corporate & VIP contacts"
        action={<Button onClick={openNew}>+ Add Contact</Button>}
      />

      {error && <ErrorState message={error} />}

      <Card
        title={`Contacts Directory (${total})`}
        action={
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              className="input"
              placeholder="Search name, phone, email, org..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void loadContacts()}
              style={{ width: '250px' }}
            />
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={CONTACT_CATEGORIES}
            />
            <Button variant="secondary" onClick={() => void loadContacts()}>
              Search
            </Button>
          </div>
        }
      >
        {loading ? (
          <Spinner />
        ) : (
          <Table
            rows={contacts}
            columns={[
              {
                key: 'name',
                label: 'Contact Name',
                render: (c) => (
                  <div>
                    <div style={{ fontWeight: 700 }}>
                      {c.firstName} {c.lastName}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      {c.position ? `${c.position} • ` : ''}
                      {c.organization || 'Independent'}
                    </div>
                  </div>
                ),
              },
              { key: 'category', label: 'Category', render: (c) => <Badge>{c.category}</Badge> },
              {
                key: 'phone',
                label: 'Phone / WhatsApp',
                render: (c) => (
                  <div style={{ fontSize: '13px' }}>
                    <div>{c.phone || '—'}</div>
                    {c.whatsapp && <div style={{ color: '#16a34a', fontSize: '12px' }}>WA: {c.whatsapp}</div>}
                  </div>
                ),
              },
              { key: 'email', label: 'Email', render: (c) => c.email || '—' },
              {
                key: 'actions',
                label: 'Actions',
                render: (c) => (
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <Button variant="secondary" onClick={() => openEdit(c)}>
                      Edit
                    </Button>
                    <Button variant="danger" onClick={() => void deleteContact(c.id)}>
                      Delete
                    </Button>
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
              <h2>{editing ? 'Edit Contact' : 'New Contact Record'}</h2>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={saveContact} style={{ display: 'grid', gap: '12px', padding: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <Input
                  label="First Name"
                  name="firstName"
                  required
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                />
                <Input
                  label="Last Name"
                  name="lastName"
                  required
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                />
                <Input
                  label="Phone Number"
                  name="phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
                <Input
                  label="WhatsApp"
                  name="whatsapp"
                  value={form.whatsapp}
                  onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                />
                <Input
                  label="Email Address"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                <Select
                  label="Category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  options={CONTACT_CATEGORIES.filter((c) => c.value !== 'ALL')}
                />
                <Input
                  label="Organization / Company"
                  name="organization"
                  value={form.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                />
                <Input
                  label="Job Position"
                  name="position"
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                />
              </div>
              <Textarea
                label="Notes"
                name="notes"
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <Button variant="secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Contact</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
