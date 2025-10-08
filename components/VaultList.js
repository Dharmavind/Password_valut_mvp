import { useState } from 'react';

export default function VaultList({items, onDecrypt, onDelete, onEdit}) {
  const [q, setQ] = useState('');
  const filtered = items.filter(it=>{
    const title = it.title_ciphertext || '';
    // basic filter by title ciphertext (not perfect). In real app store searchable plaintext tags encrypted differently.
    return q.trim()==='' || title.toLowerCase().includes(q.toLowerCase());
  });
  return (
    <div className="card">
      <h3>Your vault</h3>
      <input placeholder="Search (client-side)" value={q} onChange={e=>setQ(e.target.value)} />
      <div style={{marginTop:12}}>
        {filtered.map(it=>(
          <div key={it._id} className="list-item">
            <div style={{flex:1}}>
              <div style={{fontSize:13}}>Title (ciphertext)</div>
              <div style={{fontSize:12,opacity:0.8,wordBreak:'break-all'}}>{it.title_ciphertext}</div>
            </div>
            <div style={{display:'flex',gap:6}}>
              <button onClick={()=>onDecrypt(it)} className="btn">Open</button>
              <button onClick={()=>onEdit(it)} className="btn">Edit</button>
              <button onClick={()=>onDelete(it._id)} className="btn">Delete</button>
            </div>
          </div>
        ))}
        {!filtered.length && <div style={{padding:8,opacity:0.7}}>No items</div>}
      </div>
    </div>
  );
}
