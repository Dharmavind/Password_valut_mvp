import { useState, useEffect } from 'react';

const LOOK_ALIKES = 'Il1O0';

function randomFrom(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

export default function PasswordGenerator({onGenerated}) {
  const [length,setLength]=useState(16);
  const [useLower,setUseLower]=useState(true);
  const [useUpper,setUseUpper]=useState(true);
  const [useNumbers,setUseNumbers]=useState(true);
  const [useSymbols,setUseSymbols]=useState(true);
  const [excludeLook,setExcludeLook]=useState(true);
  const [password,setPassword]=useState('');

  useEffect(()=>{ generate(); }, [length,useLower,useUpper,useNumbers,useSymbols,excludeLook]);

  function pool(){
    let p='';
    if (useLower) p += 'abcdefghijklmnopqrstuvwxyz';
    if (useUpper) p += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (useNumbers) p += '0123456789';
    if (useSymbols) p += '!@#$%^&*()-_=+[]{};:,<.>/?';
    if (excludeLook) p = p.split('').filter(c=>!LOOK_ALIKES.includes(c)).join('');
    return p;
  }

  function generate(){
    const p = pool();
    if (!p.length) { setPassword(''); return; }
    let out='';
    for (let i=0;i<length;i++) out += randomFrom(p);
    setPassword(out);
    if (onGenerated) onGenerated(out);
  }

  return (
    <div className="card">
      <h3>Password generator</h3>
      <div style={{display:'flex',gap:12,alignItems:'center'}}>
        <input className="slide" type="range" min="8" max="64" value={length} onChange={e=>setLength(Number(e.target.value))} />
        <div style={{minWidth:80}}>{length}</div>
      </div>
      <div className="flex" style={{marginTop:8}}>
        <label><input type="checkbox" checked={useLower} onChange={e=>setUseLower(e.target.checked)} /> lower</label>
        <label><input type="checkbox" checked={useUpper} onChange={e=>setUseUpper(e.target.checked)} /> upper</label>
        <label><input type="checkbox" checked={useNumbers} onChange={e=>setUseNumbers(e.target.checked)} /> numbers</label>
        <label><input type="checkbox" checked={useSymbols} onChange={e=>setUseSymbols(e.target.checked)} /> symbols</label>
        <label><input type="checkbox" checked={excludeLook} onChange={e=>setExcludeLook(e.target.checked)} /> exclude look-alikes</label>
      </div>
      <div style={{marginTop:12}} className="card">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div style={{wordBreak:'break-all'}}>{password}</div>
          <div style={{display:'flex',gap:8}}>
            <button className="btn" onClick={()=>{navigator.clipboard.writeText(password); if(typeof onGenerated==='function') onGenerated(password); setTimeout(()=>navigator.clipboard.writeText(''),15000);}}>Copy</button>
            <button className="btn" onClick={generate}>Regenerate</button>
          </div>
        </div>
      </div>
    </div>
  );
}
