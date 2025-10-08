import { useState } from 'react';
import { generateSalt } from '../utils/cryptoClient';
import Router from 'next/router';

export default function Signup(){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [loading,setLoading]=useState(false);
  async function onSignup(e){
    e.preventDefault();
    setLoading(true);
    const salt = await generateSalt();
    const res = await fetch('/api/auth/signup', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ email, password, salt })
    });
    const data = await res.json();
    setLoading(false);
    if (data.ok) Router.push('/');
    else alert(data.error || 'error');
  }
  return (
    <div className="container">
      <h1>Sign up</h1>
      <form className="card" onSubmit={onSignup}>
        <label>Email</label>
        <input value={email} onChange={e=>setEmail(e.target.value)} />
        <label>Password (this will derive your encryption key)</label>
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <div style={{marginTop:12}} className="flex">
          <button className="btn" type="submit" disabled={loading}>{loading?'Creating...':'Create account'}</button>
        </div>
      </form>
    </div>
  );
}
