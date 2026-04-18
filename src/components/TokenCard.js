export default function TokenCard({ token }) {
  const statusColor = {
    WAITING: '#f59e0b',
    CALLED: '#10b981',
    SERVED: '#6b7280',
    CANCELLED: '#ef4444',
  };

  return (
    <div style={styles.card}>
      <div style={styles.tokenNum}>#{token.tokenNumber}</div>
      <div style={{ ...styles.badge, background: statusColor[token.status] }}>
        {token.status}
      </div>
      <div style={styles.info}>
        <p><strong>Queue:</strong> {token.queueName}</p>
        {token.status === 'WAITING' && (
          <>
            <p><strong>Position:</strong> {token.position}</p>
            <p><strong>Est. Wait:</strong> ~{token.estimatedWaitMinutes} min</p>
          </>
        )}
        {token.status === 'CALLED' && (
          <p style={{ color: '#10b981', fontWeight: 600 }}>🔔 Your turn is now!</p>
        )}
        <p style={styles.time}>Joined: {new Date(token.joinTime).toLocaleTimeString()}</p>
      </div>
    </div>
  );
}

const styles = {
  card: { border:'1px solid #E2E8F0', borderRadius:16, padding:24,
          backgroundColor:'#FFFFFF', boxShadow:'0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          display:'flex', flexDirection:'column', alignItems:'center' },
  tokenNum: { fontSize:48, fontWeight:700, color:'#2563EB', textAlign:'center', letterSpacing:'-1px', lineHeight:1 },
  badge: { display:'inline-block', color:'#FFFFFF', padding:'4px 12px',
           borderRadius:24, fontSize:12, fontWeight:700, margin:'16px 0', letterSpacing:'0.5px', textTransform:'uppercase' },
  info: { fontSize:15, color:'#334155', lineHeight:1.8, width:'100%' },
  time: { color:'#94A3B8', fontSize:13, marginTop:8, fontWeight:500 },
};
