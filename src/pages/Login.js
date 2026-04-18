import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(user.role === 'ADMIN' ? '/admin' : '/queues');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>🎫 Sign In</h2>
        <p style={styles.sub}>Virtual Queue Management System</p>
        <form onSubmit={handleSubmit} style={styles.form}>
          <input style={styles.input} type="email" placeholder="Email"
            value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          <input style={styles.input} type="password" placeholder="Password"
            value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p style={styles.footer}>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
          backgroundColor:'#F8FAFC' },
  card: { backgroundColor:'#FFFFFF', padding:40, borderRadius:16, width:380,
          boxShadow:'0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' },
  title: { margin:'0 0 8px', textAlign:'center', color:'#0F172A', fontSize:28, fontWeight:700, letterSpacing:'-0.5px' },
  sub: { textAlign:'center', color:'#64748B', fontSize:14, marginBottom:28 },
  form: { display:'flex', flexDirection:'column', gap:16 },
  input: { padding:'12px 16px', border:'1px solid #E2E8F0', borderRadius:8,
           fontSize:15, outline:'none', color:'#0F172A', backgroundColor:'#F8FAFC', transition:'border-color 0.2s' },
  btn: { padding:'12px', backgroundColor:'#2563EB', color:'#FFFFFF', border:'none',
         borderRadius:8, fontSize:15, fontWeight:600, cursor:'pointer', boxShadow:'0 4px 6px -1px rgba(37, 99, 235, 0.2)' },
  footer: { textAlign:'center', marginTop:24, fontSize:14, color:'#64748B' },
};
