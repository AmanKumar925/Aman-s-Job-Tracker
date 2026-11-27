import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BriefcaseBusiness, Plus, Search, SlidersHorizontal, CalendarDays, Pencil, Trash2, ArrowUpRight, Inbox, RefreshCw } from 'lucide-react';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import api, { getErrorMessage } from '../services/api';

const statuses = ['All', 'Applied', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];

export default function Dashboard() {
  const [applications, setApplications] = useState([]);
  const [status, setStatus] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadApplications = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.get('/applications');
      setApplications(data.applications);
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadApplications(); }, [loadApplications]);

  const counts = useMemo(() => ({
    total: applications.length,
    Applied: applications.filter(a => a.status === 'Applied').length,
    Interview: applications.filter(a => a.status === 'Interview').length,
    Offer: applications.filter(a => a.status === 'Offer').length,
    Rejected: applications.filter(a => a.status === 'Rejected').length,
    Withdrawn: applications.filter(a => a.status === 'Withdrawn').length
  }), [applications]);

  const filtered = useMemo(() => applications.filter(a => {
    const matchesStatus = status === 'All' || a.status === status;
    const matchesSearch = `${a.company} ${a.role}`.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  }), [applications, status, search]);

  async function removeApplication() {
    if (!deleteId) return;
    setDeleting(true); setError('');
    try {
      await api.delete(`/applications/${deleteId}`);
      setApplications(list => list.filter(a => a.id !== deleteId));
      setDeleteId(null);
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setDeleting(false); }
  }

  const stats = [
    { label: 'Total applications', value: counts.total, className: 'stat-total', icon: BriefcaseBusiness },
    { label: 'In progress', value: counts.Applied + counts.Interview, className: 'stat-progress', icon: RefreshCw },
    { label: 'Interviews', value: counts.Interview, className: 'stat-interview', icon: CalendarDays },
    { label: 'Offers', value: counts.Offer, className: 'stat-offer', icon: ArrowUpRight }
  ];

  return (
    <Layout>
      <div className="dashboard-heading">
        <div><div className="eyebrow">YOUR JOB SEARCH</div><h1>Application tracker<span className="heading-period">.</span></h1><p>Keep every opportunity organized, all in one place.</p></div>
        <Link to="/applications/new" className="button button-primary"><Plus size={18} /> Add application</Link>
      </div>

      <section className="stats-grid" aria-label="Application summary">
        {stats.map(({ label, value, className, icon: Icon }) => <div className={`stat-card ${className}`} key={label}><div className="stat-top"><span>{label}</span><Icon size={17} /></div><strong>{value}</strong><span className="stat-caption">{label === 'Total applications' ? 'Across all statuses' : 'Applications right now'}</span></div>)}
      </section>

      <section className="applications-section">
        <div className="section-heading"><div><h2>Your applications</h2><span>{filtered.length} {filtered.length === 1 ? 'application' : 'applications'} shown</span></div></div>
        <div className="toolbar">
          <div className="search-box"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search company or role…" aria-label="Search company or role" /></div>
          <div className="filter-box"><SlidersHorizontal size={16} /><select value={status} onChange={e => setStatus(e.target.value)} aria-label="Filter by status">{statuses.map(s => <option key={s} value={s}>{s === 'All' ? 'All statuses' : s}</option>)}</select></div>
        </div>

        {error && <div className="alert alert-error"><span>{error}</span><button onClick={loadApplications}>Try again</button></div>}
        {loading ? <div className="loading-panel"><span className="spinner" />Loading your applications…</div> :
          filtered.length === 0 ? <div className="empty-state"><div className="empty-icon"><Inbox size={25} /></div><h3>{applications.length === 0 ? 'Your tracker is ready' : 'No matching applications'}</h3><p>{applications.length === 0 ? 'Add your first application and keep your job search moving.' : 'Try another search term or status filter.'}</p>{applications.length === 0 && <Link to="/applications/new" className="button button-primary"><Plus size={17} /> Add first application</Link>}</div> :
          <div className="table-wrap"><table><thead><tr><th>COMPANY & ROLE</th><th>STATUS</th><th>DATE APPLIED</th><th>NOTES</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
            {filtered.map(app => <tr key={app.id}><td><div className="company-cell"><div className="company-avatar">{app.company.trim().charAt(0).toUpperCase()}</div><div><strong>{app.company}</strong><span>{app.role}</span></div></div></td><td><StatusBadge status={app.status} /></td><td><span className="date-cell"><CalendarDays size={14} />{new Date(`${app.appliedDate}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span></td><td><span className="notes-preview" title={app.notes || ''}>{app.notes || '—'}</span></td><td><div className="row-actions"><Link to={`/applications/${app.id}/edit`} className="icon-button" aria-label={`Edit ${app.company}`} title="Edit"><Pencil size={16} /></Link><button className="icon-button danger-hover" onClick={() => setDeleteId(app.id)} aria-label={`Delete ${app.company}`} title="Delete"><Trash2 size={16} /></button></div></td></tr>)}
          </tbody></table></div>
        }
      </section>

      <section className="status-breakdown"><div className="breakdown-title"><h3>Status breakdown</h3><span>All your applications</span></div><div className="breakdown-list">{statuses.slice(1).map(s => <div className="breakdown-item" key={s}><span>{s}</span><div className="breakdown-track"><i style={{ width: `${counts.total ? counts[s] / counts.total * 100 : 0}%` }} /></div><strong>{counts[s]}</strong></div>)}</div></section>

      {deleteId && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setDeleteId(null); }}><div className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-title"><div className="modal-icon"><Trash2 size={20} /></div><h3 id="delete-title">Delete this application?</h3><p>This action can't be undone. The application will be permanently removed from your tracker.</p><div className="modal-actions"><button className="button button-ghost" onClick={() => setDeleteId(null)} disabled={deleting}>Cancel</button><button className="button button-danger" onClick={removeApplication} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete application'}</button></div></div></div>}
    </Layout>
  );
}
