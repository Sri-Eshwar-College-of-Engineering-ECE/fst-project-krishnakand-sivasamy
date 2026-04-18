import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name:'', email:'', phone:'', password:'', role:'CUSTOMER' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register(form);
      toast.success('Account created!');
      navigate(user.role === 'ADMIN' ? '/admin' : '/queues');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>🎫 Create Account</h2>
        <form onSubmit={handleSubmit} style={styles.form}>
          <input style={styles.input} placeholder="Full Name" value={form.name} onChange={set('name')} required />
          <input style={styles.input} type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
          <input style={styles.input} placeholder="Phone (10-15 digits)" value={form.phone} onChange={set('phone')} required />
          <input style={styles.input} type="password" placeholder="Password" value={form.password} onChange={set('password')} required />
          <select style={styles.input} value={form.role} onChange={set('role')}>
            <option value="CUSTOMER">Customer</option>
            <option value="ADMIN">Admin</option>
          </select>
          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
        <p style={styles.footer}>
          Already have an account? <Link to="/login">Sign In</Link>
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
  title: { margin:'0 0 24px', textAlign:'center', color:'#0F172A', fontSize:28, fontWeight:700, letterSpacing:'-0.5px' },
  form: { display:'flex', flexDirection:'column', gap:16 },
  input: { padding:'12px 16px', border:'1px solid #E2E8F0', borderRadius:8, fontSize:15, 
           outline:'none', color:'#0F172A', backgroundColor:'#F8FAFC' },
  btn: { padding:'12px', backgroundColor:'#2563EB', color:'#FFFFFF', border:'none',
         borderRadius:8, fontSize:15, fontWeight:600, cursor:'pointer', boxShadow:'0 4px 6px -1px rgba(37, 99, 235, 0.2)' },
  footer: { textAlign:'center', marginTop:24, fontSize:14, color:'#64748B' },
};
