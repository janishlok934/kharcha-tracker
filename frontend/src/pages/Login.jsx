// src/pages/Login.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail]   = useState('arjun@demo.com');
  const [pass, setPass]     = useState('password123');
  const [show, setShow]     = useState(false);
  const [loading, setLoad]  = useState(false);
  const { login }           = useAuth();
  const navigate            = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoad(true);
    try {
      await login(email, pass);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoad(false);
    }
  };

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <motion.div initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }} style={{ width:'100%', maxWidth:400 }}>
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{ width:52, height:52, background:'var(--accent)', borderRadius:14, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 12px', fontSize:22, fontWeight:800, color:'white' }}>₹</div>
          <h1 style={{ fontFamily:'Syne,sans-serif', fontSize:26, fontWeight:700 }}>Khar<span style={{ color:'var(--accent2)' }}>cha</span></h1>
          <p style={{ color:'var(--text3)', fontSize:13, marginTop:4 }}>Your personal finance companion</p>
        </div>

        <div className="chart-card">
          <h2 style={{ fontFamily:'Syne,sans-serif', fontSize:20, fontWeight:700, marginBottom:20 }}>Sign In</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-field" style={{ marginBottom:14 }}>
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@email.com" required />
            </div>
            <div className="form-field" style={{ marginBottom:22 }}>
              <label className="form-label">Password</label>
              <div style={{ position:'relative' }}>
                <input className="form-input" type={show?'text':'password'} value={pass} onChange={e=>setPass(e.target.value)} placeholder="Your password" required style={{ paddingRight:40 }} />
                <button type="button" onClick={()=>setShow(!show)} style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:'var(--text3)', cursor:'pointer', display:'flex' }}>
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width:'100%', justifyContent:'center', padding:11, fontSize:15 }} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <div style={{ fontSize:13, color:'var(--text3)', textAlign:'center', marginTop:16 }}>
            Don't have an account? <Link to="/signup" style={{ color:'var(--accent2)' }}>Sign Up</Link>
          </div>
          <div style={{ marginTop:12, padding:10, background:'var(--bg3)', borderRadius:'var(--radius-sm)', fontSize:12, color:'var(--text3)', textAlign:'center' }}>
            Demo: arjun@demo.com / password123
          </div>
        </div>
      </motion.div>
    </div>
  );
}
