import { useEffect, useState, useCallback } from 'react';
import { queueAPI, tokenAPI } from '../../api';
import { useWebSocket } from '../../hooks/useWebSocket';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [queues, setQueues] = useState([]);
  const [selectedQueue, setSelectedQueue] = useState(null);
  const [tokens, setTokens] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name:'', description:'', maxSize:50, avgServiceTimeMinutes:5 });

  const fetchQueues = useCallback(async () => {
    const { data } = await queueAPI.getAll();
    setQueues(data);
  }, []);

  const fetchTokens = useCallback(async (queueId) => {
    const { data } = await tokenAPI.getQueueTokens(queueId);
    setTokens(data);
  }, []);

  useEffect(() => { fetchQueues(); }, [fetchQueues]);

  useEffect(() => {
    if (selectedQueue) fetchTokens(selectedQueue.id);
  }, [selectedQueue, fetchTokens]);

  // Live updates for selected queue
  const topics = selectedQueue ? [`/topic/queue/${selectedQueue.id}`] : [];
  useWebSocket(topics, useCallback(() => {
    if (selectedQueue) {
      fetchQueues();
      fetchTokens(selectedQueue.id);
    }
  }, [selectedQueue, fetchQueues, fetchTokens]));

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await queueAPI.create(form);
      toast.success('Queue created!');
      setShowCreate(false);
      setForm({ name:'', description:'', maxSize:50, avgServiceTimeMinutes:5 });
      fetchQueues();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create queue');
    }
  };

  const handleCallNext = async () => {
    try {
      const { data } = await tokenAPI.callNext(selectedQueue.id);
      toast.success(`Called Token #${data.tokenNumber} — ${data.userName}`);
      fetchTokens(selectedQueue.id);
      fetchQueues();
    } catch (err) {
      toast.error(err.response?.data?.message || 'No waiting tokens');
    }
  };

  const handleStatusChange = async (queueId, status) => {
    try {
      await queueAPI.updateStatus(queueId, status);
      toast.success(`Queue ${status.toLowerCase()}`);
      fetchQueues();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (queueId) => {
    if (!window.confirm('Delete this queue?')) return;
    try {
      await queueAPI.delete(queueId);
      toast.success('Queue deleted');
      if (selectedQueue?.id === queueId) setSelectedQueue(null);
      fetchQueues();
    } catch {
      toast.error('Failed to delete queue');
    }
  };

  const handleCancelToken = async (tokenId) => {
    try {
      await tokenAPI.cancel(tokenId);
      toast.success('Token cancelled');
      fetchTokens(selectedQueue.id);
      fetchQueues();
    } catch {
      toast.error('Failed to cancel token');
    }
  };

  return (
    <div style={styles.page}>
      {/* Left Panel — Queue List */}
      <div style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <h3 style={styles.sidebarTitle}>Queues</h3>
          <button onClick={() => setShowCreate(!showCreate)} style={styles.createBtn}>+ New</button>
        </div>

        {showCreate && (
          <form onSubmit={handleCreate} style={styles.createForm}>
            <input style={styles.input} placeholder="Queue Name" value={form.name}
              onChange={e => setForm({...form, name: e.target.value})} required />
            <input style={styles.input} placeholder="Description" value={form.description}
              onChange={e => setForm({...form, description: e.target.value})} />
            <input style={styles.input} type="number" placeholder="Max Size" value={form.maxSize}
              onChange={e => setForm({...form, maxSize: +e.target.value})} min={1} required />
            <input style={styles.input} type="number" placeholder="Avg Service Time (min)"
              value={form.avgServiceTimeMinutes}
              onChange={e => setForm({...form, avgServiceTimeMinutes: +e.target.value})} min={1} />
            <button type="submit" style={styles.submitBtn}>Create</button>
          </form>
        )}

        {queues.map(q => (
          <div key={q.id}
            style={{ ...styles.queueItem, ...(selectedQueue?.id === q.id ? styles.queueItemActive : {}) }}
            onClick={() => setSelectedQueue(q)}>
            <div style={styles.queueItemName}>{q.name}</div>
            <div style={styles.queueItemMeta}>
              <span style={{ color: q.status === 'ACTIVE' ? '#10b981' : '#f59e0b' }}>{q.status}</span>
              <span> · {q.waitingCount} waiting</span>
            </div>
          </div>
        ))}
      </div>

      {/* Right Panel — Queue Detail */}
      <div style={styles.main}>
        {!selectedQueue ? (
          <div style={styles.placeholder}>← Select a queue to manage</div>
        ) : (
          <>
            <div style={styles.mainHeader}>
              <div>
                <h2 style={styles.mainTitle}>{selectedQueue.name}</h2>
                <p style={styles.mainSub}>{selectedQueue.description}</p>
              </div>
              <div style={styles.mainActions}>
                <button onClick={handleCallNext} style={styles.callBtn}>📢 Call Next</button>
                <select style={styles.statusSelect}
                  value={selectedQueue.status}
                  onChange={e => handleStatusChange(selectedQueue.id, e.target.value)}>
                  <option value="ACTIVE">Active</option>
                  <option value="PAUSED">Paused</option>
                  <option value="CLOSED">Closed</option>
                </select>
                <button onClick={() => handleDelete(selectedQueue.id)} style={styles.deleteBtn}>🗑</button>
              </div>
            </div>

            {/* Stats */}
            <div style={styles.statsRow}>
              {[
                { label:'Waiting', value: tokens.filter(t=>t.status==='WAITING').length },
                { label:'Max Size', value: selectedQueue.maxSize },
                { label:'Avg Wait', value: `${selectedQueue.avgServiceTimeMinutes}m` },
              ].map(s => (
                <div key={s.label} style={styles.statBox}>
                  <div style={styles.statVal}>{s.value}</div>
                  <div style={styles.statLabel}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Token List */}
            <h3 style={{ color:'#374151', marginBottom:12 }}>Waiting Tokens</h3>
            {tokens.length === 0 ? (
              <div style={styles.empty}>No waiting tokens</div>
            ) : (
              <div style={styles.tokenTable}>
                <div style={styles.tableHeader}>
                  <span>#</span><span>Token</span><span>Customer</span>
                  <span>Position</span><span>Est. Wait</span><span>Action</span>
                </div>
                {tokens.map((t, i) => (
                  <div key={t.id} style={styles.tableRow}>
                    <span>{i + 1}</span>
                    <span style={{ fontWeight:700, color:'#1e40af' }}>#{t.tokenNumber}</span>
                    <span>{t.userName}</span>
                    <span>{t.position}</span>
                    <span>~{t.estimatedWaitMinutes}m</span>
                    <button onClick={() => handleCancelToken(t.id)} style={styles.cancelBtn}>Cancel</button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { display:'flex', height:'calc(100vh - 56px)', overflow:'hidden' },
  sidebar: { width:260, borderRight:'1px solid #e5e7eb', overflowY:'auto',
             background:'#f9fafb', padding:16 },
  sidebarHeader: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 },
  sidebarTitle: { margin:0, fontSize:16, color:'#111827' },
  createBtn: { background:'#1e40af', color:'#fff', border:'none', padding:'4px 10px',
               borderRadius:6, cursor:'pointer', fontSize:13 },
  createForm: { background:'#fff', border:'1px solid #e5e7eb', borderRadius:8,
                padding:12, marginBottom:12, display:'flex', flexDirection:'column', gap:8 },
  input: { padding:'7px 10px', border:'1px solid #d1d5db', borderRadius:6, fontSize:13 },
  submitBtn: { background:'#10b981', color:'#fff', border:'none', padding:'7px',
               borderRadius:6, cursor:'pointer', fontWeight:600 },
  queueItem: { padding:'10px 12px', borderRadius:8, cursor:'pointer', marginBottom:4,
               border:'1px solid transparent' },
  queueItemActive: { background:'#eff6ff', border:'1px solid #bfdbfe' },
  queueItemName: { fontWeight:600, fontSize:14, color:'#111827' },
  queueItemMeta: { fontSize:12, color:'#6b7280', marginTop:2 },
  main: { flex:1, overflowY:'auto', padding:24 },
  placeholder: { display:'flex', alignItems:'center', justifyContent:'center',
                 height:'100%', color:'#9ca3af', fontSize:16 },
  mainHeader: { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20 },
  mainTitle: { margin:0, color:'#111827' },
  mainSub: { color:'#6b7280', fontSize:13, margin:'4px 0 0' },
  mainActions: { display:'flex', gap:8, alignItems:'center' },
  callBtn: { background:'#1e40af', color:'#fff', border:'none', padding:'8px 16px',
             borderRadius:8, cursor:'pointer', fontWeight:600 },
  statusSelect: { padding:'7px 10px', border:'1px solid #d1d5db', borderRadius:8, fontSize:13 },
  deleteBtn: { background:'#fee2e2', color:'#ef4444', border:'none', padding:'8px 12px',
               borderRadius:8, cursor:'pointer' },
  statsRow: { display:'flex', gap:16, marginBottom:24 },
  statBox: { flex:1, background:'#eff6ff', borderRadius:10, padding:'14px 0', textAlign:'center' },
  statVal: { fontSize:28, fontWeight:700, color:'#1e40af' },
  statLabel: { fontSize:12, color:'#6b7280', marginTop:2 },
  empty: { color:'#9ca3af', padding:'20px 0' },
  tokenTable: { border:'1px solid #e5e7eb', borderRadius:10, overflow:'hidden' },
  tableHeader: { display:'grid', gridTemplateColumns:'40px 80px 1fr 80px 80px 80px',
                 background:'#f3f4f6', padding:'10px 16px', fontSize:12,
                 fontWeight:600, color:'#6b7280', gap:8 },
  tableRow: { display:'grid', gridTemplateColumns:'40px 80px 1fr 80px 80px 80px',
              padding:'12px 16px', borderTop:'1px solid #f3f4f6', fontSize:14,
              alignItems:'center', gap:8 },
  cancelBtn: { background:'#fee2e2', color:'#ef4444', border:'none', padding:'4px 8px',
               borderRadius:6, cursor:'pointer', fontSize:12 },
};
