import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { queueAPI, tokenAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import QueueCard from '../../components/QueueCard';
import toast from 'react-hot-toast';

export default function QueueList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const fetchQueues = useCallback(async () => {
    try {
      const { data } = await queueAPI.getAll();
      setQueues(data);
    } catch {
      toast.error('Failed to load queues');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchQueues(); }, [fetchQueues]);

  const handleJoin = async (queue) => {
    try {
      const { data } = await tokenAPI.join({ queueId: queue.id, userId: user.id });
      toast.success(`Joined! Your token: #${data.tokenNumber}`);
      navigate(`/token/${data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to join queue');
    }
  };

  if (loading) return <div style={styles.center}><div className="pulse">Loading queues...</div></div>;

  const filteredQueues = queues.filter(q => {
    const matchesSearch = q.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (q.description && q.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'ALL' || q.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Available Queues</h2>
          <p style={styles.subtitle}>Find and join a virtual queue instantly</p>
        </div>
        <button onClick={fetchQueues} className="interactive-btn" style={styles.refreshBtn}>
          ↻ Refresh
        </button>
      </div>

      <div style={styles.controls}>
        <input 
          type="text" 
          placeholder="Search queues..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.searchInput}
          className="search-input"
        />
        <select 
          value={filterStatus} 
          onChange={(e) => setFilterStatus(e.target.value)}
          style={styles.filterSelect}
          className="search-input"
        >
          <option value="ALL">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="PAUSED">Paused</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      {filteredQueues.length === 0 ? (
        <div style={styles.empty}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
          No queues found matching your criteria.
        </div>
      ) : (
        <div style={styles.grid}>
          {filteredQueues.map((q, index) => (
            <div key={q.id} className="animate-slide-up" style={{ animationDelay: `${index * 0.05}s` }}>
              <QueueCard queue={q} onJoin={handleJoin} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { maxWidth:1000, margin:'0 auto', padding:32 },
  header: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 },
  title: { margin:0, color:'#0F172A', fontSize:32, fontWeight:800, letterSpacing:'-0.5px' },
  subtitle: { margin:'8px 0 0', color:'#64748B', fontSize:16 },
  controls: { display:'flex', gap:16, marginBottom:32 },
  searchInput: { flex:1, padding:'14px 20px', borderRadius:12, border:'1px solid #E2E8F0', fontSize:16, outline:'none', transition:'all 0.2s', backgroundColor:'#FFFFFF' },
  filterSelect: { padding:'14px 20px', borderRadius:12, border:'1px solid #E2E8F0', fontSize:16, outline:'none', backgroundColor:'#FFFFFF', color:'#334155', cursor:'pointer', transition:'all 0.2s' },
  refreshBtn: { backgroundColor:'#FFFFFF', border:'1px solid #E2E8F0', padding:'12px 20px',
                borderRadius:10, cursor:'pointer', fontSize:15, fontWeight:600, color:'#334155', boxShadow:'0 2px 4px -1px rgba(0, 0, 0, 0.06)' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:24 },
  center: { textAlign:'center', padding:80, color:'#64748B', fontSize:18 },
  empty: { textAlign:'center', padding:100, color:'#94A3B8', fontSize:18, fontWeight:500, border:'2px dashed #CBD5E1', borderRadius:20, backgroundColor:'#F8FAFC' },
};
