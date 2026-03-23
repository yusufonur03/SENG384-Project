import { useState, useEffect } from 'react';
import {
  Users,
  Mail,
  Pencil,
  Trash2,
  X,
  AlertCircle,
  CheckCircle2,
  Loader2,
  UserX,
  ShieldAlert,
  User,
  Save,
} from 'lucide-react';

/* ── helpers ── */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const AVATAR_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899',
  '#f59e0b', '#10b981', '#3b82f6',
  '#ef4444', '#14b8a6', '#f97316',
];

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(n => n[0].toUpperCase())
    .join('');
}

function getAvatarColor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function countUniqueDomains(people) {
  const domains = new Set(people.map(p => p.email.split('@')[1]).filter(Boolean));
  return domains.size;
}

/* ── component ── */
export default function PeopleList() {
  const [people,      setPeople]      = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [alert,       setAlert]       = useState(null);
  const [editPerson,  setEditPerson]  = useState(null);
  const [editData,    setEditData]    = useState({ full_name: '', email: '' });
  const [editErrors,  setEditErrors]  = useState({});
  const [editLoading, setEditLoading] = useState(false);
  const [deleteTarget,setDeleteTarget]= useState(null);

  /* ── fetch ── */
  useEffect(() => { fetchPeople(); }, []);

  const fetchPeople = async () => {
    setLoading(true);
    try {
      const res  = await fetch('/api/people');
      const data = await res.json();
      setPeople(data);
    } catch {
      setAlert({ type: 'error', message: 'Failed to load data. Please refresh the page.' });
    } finally {
      setLoading(false);
    }
  };

  /* ── edit ── */
  const openEdit = (person) => {
    setEditPerson(person);
    setEditData({ full_name: person.full_name, email: person.email });
    setEditErrors({});
  };

  const validateEdit = () => {
    const e = {};
    if (!editData.full_name.trim())              e.full_name = 'Full name is required.';
    if (!editData.email.trim())                  e.email     = 'Email is required.';
    else if (!EMAIL_REGEX.test(editData.email))  e.email     = 'Invalid email format.';
    return e;
  };

  const handleEditSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validateEdit();
    if (Object.keys(errs).length) { setEditErrors(errs); return; }

    setEditLoading(true);
    try {
      const res  = await fetch(`/api/people/${editPerson.id}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(editData),
      });
      const data = await res.json();

      if (res.ok) {
        setPeople(p => p.map(x => (x.id === editPerson.id ? data : x)));
        setEditPerson(null);
        setAlert({ type: 'success', message: 'Contact updated successfully.' });
      } else {
        const msg = data.error === 'EMAIL_ALREADY_EXISTS'
          ? 'This email is already in use.'
          : data.error || 'Update failed.';
        setEditErrors({ general: msg });
      }
    } catch {
      setEditErrors({ general: 'Network error. Please try again.' });
    } finally {
      setEditLoading(false);
    }
  };

  /* ── delete ── */
  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/people/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        setPeople(p => p.filter(x => x.id !== deleteTarget.id));
        setAlert({ type: 'success', message: `${deleteTarget.full_name} has been removed.` });
      } else {
        setAlert({ type: 'error', message: 'Deletion failed. Please try again.' });
      }
    } catch {
      setAlert({ type: 'error', message: 'Network error. Please try again.' });
    } finally {
      setDeleteTarget(null);
    }
  };

  /* ── render ── */
  return (
    <>
      {/* Page header */}
      <div className="page-header">
        <div className="page-icon-wrap">
          <Users size={22} strokeWidth={2} />
        </div>
        <div>
          <h1 className="page-title">People Directory</h1>
          <p className="page-subtitle">View, update and manage all registered contacts</p>
        </div>
      </div>

      {/* Stats bar */}
      <div className="stats-bar">
        <div className="stat-card">
          <div className="stat-icon si-indigo">
            <Users size={20} strokeWidth={2} />
          </div>
          <div>
            <div className="stat-value">{loading ? '—' : people.length}</div>
            <div className="stat-label">Total People</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon si-violet">
            <Mail size={20} strokeWidth={2} />
          </div>
          <div>
            <div className="stat-value">{loading ? '—' : countUniqueDomains(people)}</div>
            <div className="stat-label">Unique Domains</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon si-emerald">
            <User size={20} strokeWidth={2} />
          </div>
          <div>
            <div className="stat-value">
              {loading ? '—' : people.length > 0 ? getInitials(people[people.length - 1].full_name) : '—'}
            </div>
            <div className="stat-label">Last Registered</div>
          </div>
        </div>
      </div>

      {/* Alert */}
      {alert && (
        <div className={`alert alert-${alert.type}`} style={{ marginBottom: '1rem' }}>
          {alert.type === 'success'
            ? <CheckCircle2 size={16} strokeWidth={2.5} />
            : <AlertCircle  size={16} strokeWidth={2.5} />}
          {alert.message}
        </div>
      )}

      {/* Table card */}
      <div className="table-card">
        <div className="table-toolbar">
          <div className="toolbar-info">
            <span className="toolbar-title">Registered Contacts</span>
            <span className="toolbar-sub">Full CRUD — edit or remove any entry below</span>
          </div>
          <div className="badge badge-indigo">
            <Users size={12} strokeWidth={2.5} />
            {loading ? '…' : people.length} {people.length === 1 ? 'person' : 'people'}
          </div>
        </div>

        {loading ? (
          <div className="loading-wrap">
            <Loader2 size={18} className="spin" />
            Loading contacts…
          </div>
        ) : people.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon-wrap">
              <UserX size={26} strokeWidth={1.5} />
            </div>
            <p className="empty-title">No contacts yet</p>
            <p className="empty-desc">
              Head over to the Register page to add your first person.
            </p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th style={{ width: 48 }}>#</th>
                <th>Name</th>
                <th>Email Address</th>
                <th style={{ width: 140 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {people.map((person, index) => (
                <tr key={person.id}>
                  <td>
                    <span className="row-num">{String(index + 1).padStart(2, '0')}</span>
                  </td>
                  <td>
                    <div className="person-cell">
                      <div
                        className="avatar"
                        style={{ background: getAvatarColor(person.full_name) }}
                      >
                        {getInitials(person.full_name)}
                      </div>
                      <div>
                        <div className="person-name">{person.full_name}</div>
                        <div className="person-id">ID #{person.id}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="email-chip">
                      <Mail size={12} strokeWidth={2} />
                      {person.email}
                    </span>
                  </td>
                  <td>
                    <div className="action-cell">
                      <button
                        className="btn btn-edit"
                        onClick={() => openEdit(person)}
                        title="Edit contact"
                      >
                        <Pencil size={13} strokeWidth={2.5} />
                        Edit
                      </button>
                      <button
                        className="btn btn-danger-outline"
                        onClick={() => setDeleteTarget(person)}
                        title="Delete contact"
                      >
                        <Trash2 size={13} strokeWidth={2.5} />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Edit Modal ──────────────────────────────────────── */}
      {editPerson && (
        <div className="modal-overlay" onClick={() => setEditPerson(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Edit Contact</span>
              <button className="modal-close" onClick={() => setEditPerson(null)}>
                <X size={15} strokeWidth={2.5} />
              </button>
            </div>

            <div className="modal-body">
              {editErrors.general && (
                <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
                  <AlertCircle size={15} strokeWidth={2.5} />
                  {editErrors.general}
                </div>
              )}

              <form id="edit-form" onSubmit={handleEditSubmit} noValidate>
                <div className="form-group">
                  <label className="form-label">
                    Full Name <span className="label-required">*</span>
                  </label>
                  <div className="input-wrapper">
                    <User className="input-icon" size={15} strokeWidth={2.2} />
                    <input
                      className={`form-input${editErrors.full_name ? ' is-error' : ''}`}
                      type="text"
                      value={editData.full_name}
                      onChange={e => {
                        setEditData(p => ({ ...p, full_name: e.target.value }));
                        setEditErrors(p => ({ ...p, full_name: '' }));
                      }}
                      placeholder="Full name"
                    />
                  </div>
                  {editErrors.full_name && (
                    <p className="field-error">
                      <AlertCircle size={12} /> {editErrors.full_name}
                    </p>
                  )}
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    Email Address <span className="label-required">*</span>
                  </label>
                  <div className="input-wrapper">
                    <Mail className="input-icon" size={15} strokeWidth={2.2} />
                    <input
                      className={`form-input${editErrors.email ? ' is-error' : ''}`}
                      type="text"
                      value={editData.email}
                      onChange={e => {
                        setEditData(p => ({ ...p, email: e.target.value }));
                        setEditErrors(p => ({ ...p, email: '' }));
                      }}
                      placeholder="email@example.com"
                    />
                  </div>
                  {editErrors.email && (
                    <p className="field-error">
                      <AlertCircle size={12} /> {editErrors.email}
                    </p>
                  )}
                </div>
              </form>
            </div>

            <div className="modal-divider" />
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setEditPerson(null)}>
                Cancel
              </button>
              <button
                type="submit"
                form="edit-form"
                className="btn btn-save"
                disabled={editLoading}
              >
                {editLoading
                  ? <><Loader2 size={14} className="spin" /> Saving…</>
                  : <><Save size={14} strokeWidth={2.5} /> Save Changes</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Modal ────────────────────────── */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-body" style={{ paddingTop: '1.5rem' }}>
              <div className="delete-dialog-icon">
                <ShieldAlert size={22} strokeWidth={2} />
              </div>
              <p className="delete-dialog-title">Delete Contact</p>
              <p className="delete-dialog-desc">
                Are you sure you want to permanently remove{' '}
                <strong>{deleteTarget.full_name}</strong>?{' '}
                This action cannot be undone.
              </p>
            </div>

            <div className="modal-divider" />
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button className="btn btn-danger-solid" onClick={handleDelete}>
                <Trash2 size={14} strokeWidth={2.5} />
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
