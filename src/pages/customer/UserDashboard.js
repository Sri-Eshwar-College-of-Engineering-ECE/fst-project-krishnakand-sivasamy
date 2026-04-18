import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { tokenAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import TokenCard from '../../components/TokenCard';
import toast from 'react-hot-toast';

export default function UserDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTokens = useCallback(async () => {
    try {
      const { data } = await tokenAPI.getUserTokens(user.id);
      setTokens(data);
    } catch {
      toast.error('Failed to load your tokens');
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => { fetchTokens(); }, [fetchTokens]);

  const active = tokens.filter(t => t.status === 'WAITING' || t.status === 'CALLED');
  const history = tokens.filter(t => t.status === 'SERVED' || t.status === 'CANCELLED');

  if (loading) return <div style={styles.center}>Loading...</div>;

  return (
    <div style={styles.page}>
      <h2 style={styles.title}>My Dashboard</h2>

      <section>
        <h3 style={styles.sectionTitle}>Active Tokens ({active.length})</h3>
        {active.length === 0 ? (
          <div style={styles.empty}>
            No active tokens.{' '}
            <span style={styles.link} onClick={() => navigate('/queues')}>Join a queue →</span>
          </div>
        ) : (
          <div style={styles.grid}>
            {active.map(t => (
              <div key={t.id} onClick={() => navigate(`/token/${t.id}`)} style={styles.clickable}>
                <TokenCard token={t} />
              </div>
            ))}
          </div>
        )}
      </section>

      {history.length > 0 && (
        <section style={{ marginTop:32 }}>
          <h3 style={styles.sectionTitle}>History</h3>
          <div style={styles.grid}>
            {history.map(t => <TokenCard key={t.id} token={t} />)}
          </div>
        </section>
      )}
    </div>
  );
}

const styles = {
  page: { maxWidth:900, margin:'0 auto', padding:24 },
  title: { color:'#111827', marginBottom:24 },
  sectionTitle: { color:'#374151', marginBottom:12 },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', gap:16 },
  empty: { color:'#9ca3af', padding:'20px 0' },
  link: { color:'#1e40af', cursor:'pointer', textDecoration:'underline' },
  clickable: { cursor:'pointer' },
  center: { textAlign:'center', padding:60, color:'#6b7280' },
};
