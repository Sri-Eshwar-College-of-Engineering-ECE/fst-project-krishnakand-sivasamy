import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.brand}>🎫 VirtualQueue</Link>
      <div style={styles.links}>
        {user ? (
          <>
            <span style={styles.greeting}>Hi, {user.name}</span>
            {user.role === 'ADMIN' && (
              <Link to="/admin" style={styles.link}>Admin Dashboard</Link>
            )}
            <Link to="/queues" style={styles.link}>Queues</Link>
            <Link to="/dashboard" style={styles.link}>My Tokens</Link>
            <button onClick={handleLogout} style={styles.btn}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.link}>Login</Link>
            <Link to="/register" style={styles.link}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: { display:'flex', justifyContent:'space-between', alignItems:'center',
         padding:'16px 32px', backgroundColor:'#0F172A', color:'#FFFFFF',
         boxShadow:'0 4px 6px -1px rgba(0, 0, 0, 0.1)' },
  brand: { color:'#FFFFFF', textDecoration:'none', fontWeight:700, fontSize:24, letterSpacing:'-0.5px' },
  links: { display:'flex', alignItems:'center', gap:24 },
  link: { color:'#CBD5E1', textDecoration:'none', fontSize:15, fontWeight:500, transition:'color 0.2s' },
  greeting: { fontSize:15, color:'#F8FAFC', fontWeight:500 },
  btn: { backgroundColor:'#EF4444', color:'#FFFFFF', border:'none', padding:'8px 16px',
         borderRadius:8, cursor:'pointer', fontSize:14, fontWeight:600, boxShadow:'0 2px 4px rgba(239, 68, 68, 0.2)' },
};
