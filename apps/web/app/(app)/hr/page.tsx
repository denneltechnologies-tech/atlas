'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  PageHeader,
  Select,
  Spinner,
  Table,
  Textarea,
} from '@/components/ui';

type Employee = {
  id: string;
  employeeCode?: string | null;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  department?: string | null;
  jobTitle?: string | null;
  hireDate?: string | null;
  baseSalary?: number | string | null;
  currency?: string | null;
  employmentStatus: string;
  emergencyContact?: string | null;
  notes?: string | null;
};

type LeaveRecord = {
  id: string;
  employeeId: string;
  employee?: { firstName: string; lastName: string; department?: string | null; jobTitle?: string | null };
  leaveType: string;
  startDate: string;
  endDate: string;
  reason?: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  approvedAt?: string | null;
  createdAt: string;
};

const DEPARTMENTS = [
  'Operations & Airport GSA',
  'Commercial & Sales',
  'Ticketing & Reservations',
  'Finance & Accounts',
  'Human Resources',
  'Administration',
  'Cargo & Logistics',
];

export default function HrStaffPage() {
  const [tab, setTab] = useState<'staff' | 'leave'>('staff');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [leaveStatusFilter, setLeaveStatusFilter] = useState('ALL');

  const [showEmpModal, setShowEmpModal] = useState(false);
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);
  const [empForm, setEmpForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    department: DEPARTMENTS[0],
    jobTitle: '',
    hireDate: new Date().toISOString().slice(0, 10),
    baseSalary: '',
    currency: 'GHS',
    employmentStatus: 'ACTIVE',
    emergencyContact: '',
    notes: '',
  });

  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    employeeId: '',
    leaveType: 'ANNUAL',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    reason: '',
  });

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [empRes, leaveRes] = await Promise.all([
        api.get<{ items: Employee[] }>('/employees?limit=100'),
        api.get<{ items: LeaveRecord[] }>('/leave?limit=100'),
      ]);
      const empItems = empRes?.items ?? [];
      setEmployees(empItems);
      setLeaves(leaveRes?.items ?? []);
      if (empItems.length > 0 && !leaveForm.employeeId) {
        setLeaveForm((prev) => ({ ...prev, employeeId: empItems[0].id }));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load HR records');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openNewEmployee() {
    setEditingEmp(null);
    setEmpForm({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      department: DEPARTMENTS[0],
      jobTitle: '',
      hireDate: new Date().toISOString().slice(0, 10),
      baseSalary: '',
      currency: 'GHS',
      employmentStatus: 'ACTIVE',
      emergencyContact: '',
      notes: '',
    });
    setShowEmpModal(true);
  }

  function openEditEmployee(emp: Employee) {
    setEditingEmp(emp);
    setEmpForm({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email ?? '',
      phone: emp.phone ?? '',
      department: emp.department ?? DEPARTMENTS[0],
      jobTitle: emp.jobTitle ?? '',
      hireDate: emp.hireDate ? emp.hireDate.slice(0, 10) : '',
      baseSalary: emp.baseSalary ? String(emp.baseSalary) : '',
      currency: emp.currency ?? 'GHS',
      employmentStatus: emp.employmentStatus,
      emergencyContact: emp.emergencyContact ?? '',
      notes: emp.notes ?? '',
    });
    setShowEmpModal(true);
  }

  async function saveEmployee(e: React.FormEvent) {
    e.preventDefault();
    try {
      const payload = {
        ...empForm,
        baseSalary: empForm.baseSalary ? Number(empForm.baseSalary) : undefined,
        hireDate: empForm.hireDate ? new Date(empForm.hireDate).toISOString() : undefined,
      };
      if (editingEmp) {
        await api.patch(`/employees/${editingEmp.id}`, payload);
      } else {
        await api.post('/employees', payload);
      }
      setShowEmpModal(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save staff profile');
    }
  }

  async function submitLeave(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post('/leave', {
        ...leaveForm,
        startDate: new Date(leaveForm.startDate).toISOString(),
        endDate: new Date(leaveForm.endDate).toISOString(),
      });
      setShowLeaveModal(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit leave application');
    }
  }

  async function handleLeaveDecision(id: string, status: 'APPROVED' | 'REJECTED') {
    try {
      await api.post(`/leave/${id}/approve`, { status });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update leave status');
    }
  }

  const filteredEmployees = employees.filter((emp) => {
    const matchesDept = deptFilter === 'ALL' || emp.department === deptFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(q) ||
      (emp.email ?? '').toLowerCase().includes(q) ||
      (emp.jobTitle ?? '').toLowerCase().includes(q) ||
      (emp.employeeCode ?? '').toLowerCase().includes(q);
    return matchesDept && matchesSearch;
  });

  const filteredLeaves = leaves.filter((l) => leaveStatusFilter === 'ALL' || l.status === leaveStatusFilter);
  const pendingLeaves = leaves.filter((l) => l.status === 'PENDING').length;
  const activeStaff = employees.filter((e) => e.employmentStatus === 'ACTIVE').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <PageHeader
        title="HR & Staff Management"
        subtitle="Atlas GSA Ghana Limited — Staff profiles, employee records, leave applications & approvals"
        action={
          <div style={{ display: 'flex', gap: '10px' }}>
            <Button variant="secondary" onClick={() => setShowLeaveModal(true)}>
              + Apply for Leave
            </Button>
            <Button onClick={openNewEmployee}>+ Add Staff Profile</Button>
          </div>
        }
      />

      {error && <ErrorState message={error} />}

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
        <Card>
          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>TOTAL STAFF</div>
          <div style={{ fontSize: '28px', fontWeight: 800, marginTop: '4px' }}>{employees.length}</div>
        </Card>
        <Card>
          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>ACTIVE EMPLOYEES</div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#16a34a', marginTop: '4px' }}>{activeStaff}</div>
        </Card>
        <Card>
          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>PENDING LEAVE REQUESTS</div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#d97706', marginTop: '4px' }}>{pendingLeaves}</div>
        </Card>
        <Card>
          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>LEAVE HISTORY RECORDS</div>
          <div style={{ fontSize: '28px', fontWeight: 800, marginTop: '4px' }}>{leaves.length}</div>
        </Card>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <Button variant={tab === 'staff' ? 'primary' : 'secondary'} onClick={() => setTab('staff')}>
          Staff Profiles & Records ({employees.length})
        </Button>
        <Button variant={tab === 'leave' ? 'primary' : 'secondary'} onClick={() => setTab('leave')}>
          Leave Applications & History ({leaves.length})
        </Button>
      </div>

      {loading ? (
        <Spinner />
      ) : tab === 'staff' ? (
        <Card
          title="Employee Directory"
          action={
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <input
                className="input"
                placeholder="Search name, code, title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ width: '220px' }}
              />
              <Select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Departments' },
                  ...DEPARTMENTS.map((d) => ({ value: d, label: d })),
                ]}
              />
            </div>
          }
        >
          <Table
            rows={filteredEmployees}
            columns={[
              {
                key: 'name',
                label: 'Staff Member',
                render: (row) => (
                  <div>
                    <div style={{ fontWeight: 700 }}>
                      {row.firstName} {row.lastName}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      {row.employeeCode || 'GSA-STAFF'} • {row.email || 'No email'}
                    </div>
                  </div>
                ),
              },
              { key: 'department', label: 'Department', render: (r) => r.department || '—' },
              { key: 'jobTitle', label: 'Role / Title', render: (r) => r.jobTitle || '—' },
              { key: 'phone', label: 'Phone', render: (r) => r.phone || '—' },
              {
                key: 'employmentStatus',
                label: 'Status',
                render: (r) => <Badge>{r.employmentStatus}</Badge>,
              },
              {
                key: 'actions',
                label: 'Actions',
                render: (r) => (
                  <Button variant="secondary" onClick={() => openEditEmployee(r)}>
                    Edit Profile
                  </Button>
                ),
              },
            ]}
          />
        </Card>
      ) : (
        <Card
          title="Leave Applications & History"
          action={
            <Select
              value={leaveStatusFilter}
              onChange={(e) => setLeaveStatusFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Statuses' },
                { value: 'PENDING', label: 'Pending' },
                { value: 'APPROVED', label: 'Approved' },
                { value: 'REJECTED', label: 'Rejected' },
              ]}
            />
          }
        >
          {filteredLeaves.length === 0 ? (
            <EmptyState message="No leave applications found." />
          ) : (
            <Table
              rows={filteredLeaves}
              columns={[
                {
                  key: 'employee',
                  label: 'Employee',
                  render: (r) =>
                    r.employee ? `${r.employee.firstName} ${r.employee.lastName}` : r.employeeId,
                },
                { key: 'leaveType', label: 'Leave Type' },
                {
                  key: 'dates',
                  label: 'Dates',
                  render: (r) => `${r.startDate.slice(0, 10)} → ${r.endDate.slice(0, 10)}`,
                },
                { key: 'reason', label: 'Reason', render: (r) => r.reason || '—' },
                { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
                {
                  key: 'actions',
                  label: 'Approval',
                  render: (r) =>
                    r.status === 'PENDING' ? (
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <Button onClick={() => handleLeaveDecision(r.id, 'APPROVED')}>Approve</Button>
                        <Button variant="danger" onClick={() => handleLeaveDecision(r.id, 'REJECTED')}>
                          Reject
                        </Button>
                      </div>
                    ) : (
                      <span style={{ fontSize: '12px', color: '#64748b' }}>
                        {r.approvedAt ? `Processed ${r.approvedAt.slice(0, 10)}` : 'Processed'}
                      </span>
                    ),
                },
              ]}
            />
          )}
        </Card>
      )}

      {/* Employee Modal */}
      {showEmpModal && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: '640px', width: '95%' }}>
            <div className="modal-header">
              <h2>{editingEmp ? 'Edit Staff Profile' : 'New Staff Profile'}</h2>
              <button className="btn btn-ghost" onClick={() => setShowEmpModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={saveEmployee} style={{ display: 'grid', gap: '12px', padding: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <Input
                  label="First Name"
                  name="firstName"
                  required
                  value={empForm.firstName}
                  onChange={(e) => setEmpForm({ ...empForm, firstName: e.target.value })}
                />
                <Input
                  label="Last Name"
                  name="lastName"
                  required
                  value={empForm.lastName}
                  onChange={(e) => setEmpForm({ ...empForm, lastName: e.target.value })}
                />
                <Input
                  label="Email"
                  name="email"
                  type="email"
                  value={empForm.email}
                  onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                />
                <Input
                  label="Phone"
                  name="phone"
                  value={empForm.phone}
                  onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })}
                />
                <Select
                  label="Department"
                  value={empForm.department}
                  onChange={(e) => setEmpForm({ ...empForm, department: e.target.value })}
                  options={DEPARTMENTS.map((d) => ({ value: d, label: d }))}
                />
                <Input
                  label="Job Title"
                  name="jobTitle"
                  value={empForm.jobTitle}
                  onChange={(e) => setEmpForm({ ...empForm, jobTitle: e.target.value })}
                />
                <Input
                  label="Hire Date"
                  name="hireDate"
                  type="date"
                  value={empForm.hireDate}
                  onChange={(e) => setEmpForm({ ...empForm, hireDate: e.target.value })}
                />
                <Select
                  label="Status"
                  value={empForm.employmentStatus}
                  onChange={(e) => setEmpForm({ ...empForm, employmentStatus: e.target.value })}
                  options={[
                    { value: 'ACTIVE', label: 'Active' },
                    { value: 'ON_LEAVE', label: 'On Leave' },
                    { value: 'SUSPENDED', label: 'Suspended' },
                    { value: 'TERMINATED', label: 'Terminated' },
                  ]}
                />
              </div>
              <Input
                label="Emergency Contact"
                name="emergencyContact"
                value={empForm.emergencyContact}
                onChange={(e) => setEmpForm({ ...empForm, emergencyContact: e.target.value })}
              />
              <Textarea
                label="Notes"
                name="notes"
                rows={2}
                value={empForm.notes}
                onChange={(e) => setEmpForm({ ...empForm, notes: e.target.value })}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <Button variant="secondary" onClick={() => setShowEmpModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Staff Profile</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Leave Modal */}
      {showLeaveModal && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: '500px', width: '95%' }}>
            <div className="modal-header">
              <h2>Submit Leave Application</h2>
              <button className="btn btn-ghost" onClick={() => setShowLeaveModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={submitLeave} style={{ display: 'grid', gap: '12px', padding: '16px' }}>
              <Select
                label="Employee"
                value={leaveForm.employeeId}
                onChange={(e) => setLeaveForm({ ...leaveForm, employeeId: e.target.value })}
                options={employees.map((emp) => ({
                  value: emp.id,
                  label: `${emp.firstName} ${emp.lastName} (${emp.department || 'Staff'})`,
                }))}
              />
              <Select
                label="Leave Type"
                value={leaveForm.leaveType}
                onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })}
                options={[
                  { value: 'ANNUAL', label: 'Annual Leave' },
                  { value: 'SICK', label: 'Sick Leave' },
                  { value: 'CASUAL', label: 'Casual Leave' },
                  { value: 'MATERNITY', label: 'Maternity Leave' },
                  { value: 'PATERNITY', label: 'Paternity Leave' },
                  { value: 'UNPAID', label: 'Unpaid Leave' },
                ]}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <Input
                  label="Start Date"
                  name="startDate"
                  type="date"
                  required
                  value={leaveForm.startDate}
                  onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                />
                <Input
                  label="End Date"
                  name="endDate"
                  type="date"
                  required
                  value={leaveForm.endDate}
                  onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                />
              </div>
              <Textarea
                label="Reason"
                name="reason"
                rows={3}
                value={leaveForm.reason}
                onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <Button variant="secondary" onClick={() => setShowLeaveModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">Submit Application</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
