import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import ApplicationForm from '../components/ApplicationForm';
import api, { getErrorMessage } from '../services/api';

export default function ApplicationEditor() {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    api.get(`/applications/${id}`)
      .then(({ data }) => setApplication(data.application))
      .catch(err => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  return <Layout>{loading ? <div className="loading-panel"><span className="spinner" />Loading application…</div> :
    error ? <div className="form-page"><div className="alert alert-error">{error}</div><button className="button button-ghost" onClick={() => navigate('/')}>Return to dashboard</button></div> :
    <ApplicationForm initial={application} edit={Boolean(id)} />}</Layout>;
}
