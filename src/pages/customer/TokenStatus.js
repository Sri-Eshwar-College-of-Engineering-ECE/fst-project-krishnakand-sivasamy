import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { tokenAPI } from '../../api';
import { useWebSocket } from '../../hooks/useWebSocket';
import TokenCard from '../../components/TokenCard';
import toast from 'react-hot-toast';

export default function TokenStatus() {
  const { tokenId } = useParams();
  const navigate = useNavigate();
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchToken = useCallback(async () => {
    try {
      const { data } = await tokenAPI.getStatus(tokenId);
      setToken(data);
    } catch {
      toast.error('Token not found');
      navigate('/queues');
    } finally {
      setLoading(false);
    }
  }, [tokenId, navigate]);

  useEffect(() => { fetchToken(); }, [fetchToken]);

  // Subscribe to queue-wide updates and personal turn notification
  const topics = token
    ? [`/topic/queue/${token.queueId}`, `/topic/token/${token.id}`]
    : [];

  useWebSocket(topics, useCallback((msg, topic) => {
    if (topic.includes('/topic/token/')) {
      toast.success(msg.message || "It's your turn!", { duration: 8000 });
    }
    fetchToken(); // refresh position on any update
  }, [fetchToken]));

  const handleCancel = async () => {
    if (!window.confirm('Cancel your token?')) return;
    try {
      await tokenAPI.cancel(tokenId);
      toast.success('Token cancelled');
      navigate('/queues');
    } catch {
      toast.error('Failed to cancel');
    }
  };

  if (loading) return <div style={styles.center}>Loading...</div>;
  if (!token) return null;

  return (
    <div style={styles.page}>
      <h2 style={styles.title}>Your Queue Status</h2>
      <TokenCard token={token} />

      {(token.status === 'WAITING' || token.status === 'CALLED') && (
        <div style={styles.liveBox}>
          <span style={styles.dot} /> Live updates active
        </div>
      )}

      {token.status === 'WAITING' && (
        <button onClick={handleCancel} style={styles.cancelBtn}>Cancel Token</button>
      )}

      <button onClick={() => navigate('/queues')} style={styles.backBtn}>← Back to Queues</button>
    </div>
  );
}

const styles = {
  page: { maxWidth:480, margin:'40px auto', padding:24 },
  title: { marginBottom:20, color:'#111827' },
  liveBox: { display:'flex', alignItems:'center', gap:8, marginTop:16,
             color:'#10b981', fontSize:13, fontWeight:500 },
  dot: { width:8, height:8, borderRadius:'50%', background:'#10b981',
         display:'inline-block', animation:'pulse 1.5s infinite' },
  cancelBtn: { width:'100%', marginTop:16, padding:10, background:'#fee2e2',
               color:'#ef4444', border:'1px solid #fca5a5', borderRadius:8,
               cursor:'pointer', fontWeight:600 },
  backBtn: { width:'100%', marginTop:8, padding:10, background:'#f3f4f6',
             color:'#374151', border:'none', borderRadius:8, cursor:'pointer' },
  center: { textAlign:'center', padding:60, color:'#6b7280' },
};
