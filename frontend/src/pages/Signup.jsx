// src/pages/Signup.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const [name, setName]     = useState('');
  const [email, setEmail]   = useState('');
  const [pass, setPass]     = useState('');
  const [loading, setLoad]  = useState(false);
  const { signup }          = useAuth();
  const navigate            = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (pass.length < 6) { toast.error('Password must be 6+ characters'); return; }
    setLoad(true);
    try {
      await signup(name, email, pass);
      toast.success('Account created! Welcome 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoad(false);
    }
  };

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <motion.div initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }} style={{ width:'100%', maxWidth:400 }}>
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{ width:52, height:52, background:'var(--accent)', borderRadius:14, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 12px', fontSize:22, fontWeight:800, color:'white' }}>₹</div>
          <h1 style={{ fontFamily:'Syne,sans-serif', fontSize:26, fontWeight:700 }}>Khar<span style={{ color:'var(--accent2)' }}>cha</span></h1>
          <p style={{ color:'var(--text3)', fontSize:13, marginTop:4 }}>Start your financial journey today</p>
        </div>

        <div className="chart-card">
          <h2 style={{ fontFamily:'Syne,sans-serif', fontSize:20, fontWeight:700, marginBottom:20 }}>Create Account</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-field" style={{ marginBottom:14 }}>
              <label className="form-label">Full Name</label>
              <input className="form-input" value={name} onChange={e=>setName(e.target.value)} placeholder="Arjun Rao" required />
            </div>
            <div className="form-field" style={{ marginBottom:14 }}>
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@email.com" required />
            </div>
            <div className="form-field" style={{ marginBottom:22 }}>
              <label className="form-label">Password (min 6 chars)</label>
              <input className="form-input" type="password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="Choose a strong password" required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width:'100%', justifyContent:'center', padding:11, fontSize:15 }} disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <div style={{ fontSize:13, color:'var(--text3)', textAlign:'center', marginTop:16 }}>
            Already have an account? <Link to="/login" style={{ color:'var(--accent2)' }}>Sign In</Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
