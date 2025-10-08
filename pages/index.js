import { useState } from 'react';
import Router from 'next/router';

export default function Login(){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [loading,setLoading]=useState(false);
  async function onLogin(e){
    e.preventDefault(); setLoading(true);
    const res = await fetch('/api/auth/login', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    setLoading(false);
    if (data.ok) Router.push('/dashboard');
    else alert(data.error || 'login failed');
  }
  return (
    <div className="container">
      <h1>Login</h1>
      <form className="card" onSubmit={onLogin}>
        <label>Email</label>
        <input value={email} onChange={e=>setEmail(e.target.value)} />
        <label>Password</label>
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <div style={{marginTop:12}} className="flex">
          <button className="btn" type="submit" disabled={loading}>{loading?'Signing in...':'Sign in'}</button>
          <a href="/signup" className="btn">Create account</a>
        </div>
      </form>
    </div>
  );
}
