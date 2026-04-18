export default function QueueCard({ queue, onJoin, onViewStatus }) {
  const statusColor = { ACTIVE:'#10b981', PAUSED:'#f59e0b', CLOSED:'#ef4444' };

  return (
    <div style={styles.card} className="interactive-card">
      <div style={styles.header}>
        <h3 style={styles.name}>{queue.name}</h3>
        <span style={{ ...styles.badge, background: statusColor[queue.status] }}>
          {queue.status}
        </span>
      </div>
      {queue.description && <p style={styles.desc}>{queue.description}</p>}
      <div style={styles.stats}>
        <Stat label="Waiting" value={queue.waitingCount} />
        <Stat label="Max Size" value={queue.maxSize} />
        <Stat label="Avg Wait" value={`${queue.avgServiceTimeMinutes}m`} />
      </div>
      <div style={styles.actions}>
        {onJoin && queue.status === 'ACTIVE' && (
          <button onClick={() => onJoin(queue)} style={styles.joinBtn} className="interactive-btn">Join Queue</button>
        )}
        {onViewStatus && (
          <button onClick={() => onViewStatus(queue)} style={styles.viewBtn} className="interactive-btn">View Status</button>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div style={{ textAlign:'center' }}>
      <div style={{ fontSize:24, fontWeight:700, color:'#2563EB', letterSpacing:'-0.5px' }}>{value}</div>
      <div style={{ fontSize:12, color:'#64748B', fontWeight:500, marginTop:4, textTransform:'uppercase', letterSpacing:'0.5px' }}>{label}</div>
    </div>
  );
}

const styles = {
  card: { border:'1px solid #E2E8F0', borderRadius:16, padding:24,
          backgroundColor:'#FFFFFF', boxShadow:'0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' },
  header: { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 },
  name: { margin:0, fontSize:20, color:'#0F172A', fontWeight:700, letterSpacing:'-0.3px' },
  badge: { color:'#FFFFFF', padding:'4px 12px', borderRadius:24, fontSize:12, fontWeight:700, letterSpacing:'0.5px', textTransform:'uppercase' },
  desc: { color:'#64748B', fontSize:14, margin:'0 0 20px', lineHeight:1.5 },
  stats: { display:'flex', justifyContent:'space-around', padding:'16px 0',
           borderTop:'1px solid #F1F5F9', borderBottom:'1px solid #F1F5F9', margin:'0 0 20px' },
  actions: { display:'flex', gap:12 },
  joinBtn: { flex:1, backgroundColor:'#2563EB', color:'#FFFFFF', border:'none', padding:'12px 0',
             borderRadius:10, cursor:'pointer', fontWeight:600, fontSize:15, boxShadow:'0 4px 6px -1px rgba(37, 99, 235, 0.2)' },
  viewBtn: { flex:1, backgroundColor:'#F1F5F9', color:'#334155', border:'none', padding:'12px 0',
             borderRadius:10, cursor:'pointer', fontWeight:600, fontSize:15 },
};
