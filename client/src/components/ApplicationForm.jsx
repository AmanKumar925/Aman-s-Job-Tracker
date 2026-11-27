import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';

const statuses = ['Applied', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];
const today = new Date().toISOString().slice(0, 10);

export default function ApplicationForm({ initial, edit = false }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    company: initial?.company || '',
    role: initial?.role || '',
    status: initial?.status || 'Applied',
    appliedDate: initial?.appliedDate || today,
    notes: initial?.notes || ''
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function update(e) { setForm(current => ({ ...current, [e.target.name]: e.target.value })); }

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!form.company.trim() || !form.role.trim() || !form.appliedDate) {
      setError('Please complete company, role and applied date.');
      return;
    }
    setSaving(true);
    try {
      if (edit) await api.put(`/applications/${initial.id}`, form);
      else await api.post('/applications', form);
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally { setSaving(false); }
  }

  return (
    <section className="form-page">
      <button className="back-link" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back to dashboard</button>
      <div className="form-heading">
        <div className="eyebrow">{edit ? 'KEEP IT UP TO DATE' : 'A NEW OPPORTUNITY'}</div>
        <h1>{edit ? 'Edit application' : 'Add an application'}</h1>
        <p>{edit ? 'Update the details as your hiring process moves forward.' : 'Capture the details now. You can update the status at any time.'}</p>
      </div>
      <form className="form-card" onSubmit={submit}>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <div className="field-grid">
          <label className="field"><span>Company <b>*</b></span><input name="company" value={form.company} onChange={update} maxLength="150" placeholder="e.g. Acme Inc." required /></label>
          <label className="field"><span>Job title <b>*</b></span><input name="role" value={form.role} onChange={update} maxLength="150" placeholder="e.g. Frontend Developer" required /></label>
          <label className="field"><span>Application status</span><select name="status" value={form.status} onChange={update}>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
          <label className="field"><span>Date applied <b>*</b></span><input type="date" name="appliedDate" value={form.appliedDate} onChange={update} max={today} required /></label>
        </div>
        <label className="field notes-field"><span>Notes <small>OPTIONAL</small></span><textarea name="notes" value={form.notes} onChange={update} maxLength="5000" rows="5" placeholder="Add a contact name, interview notes, follow-up date, or anything you want to remember…" /></label>
        <div className="form-actions"><button type="button" className="button button-ghost" onClick={() => navigate('/')}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : <><Save size={16} /> {edit ? 'Save changes' : 'Save application'}</>}</button></div>
      </form>
    </section>
  );
}
