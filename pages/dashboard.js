import { useEffect, useState } from 'react';
import PasswordGenerator from '../components/PasswordGenerator';
import VaultList from '../components/VaultList';
import { getKeyFromPassword, encryptString, decryptString } from '../utils/cryptoClient';

export default function Dashboard(){
  const [user,setUser]=useState(null);
  const [items,setItems]=useState([]);
  const [masterPwd,setMasterPwd]=useState('');
  const [keyObj,setKeyObj]=useState(null);
  const [newItem,setNewItem]=useState({title:'',username:'',password:'',url:'',notes:''});
  const [copiedMsg,setCopiedMsg]=useState('');

  useEffect(()=>{ fetchMe(); fetchItems(); }, []);

  // async function fetchMe(){
  //   const r = await fetch('/api/auth/me');
  //   if (r.ok) {
  //     const data = await r.json();
  //     setUser(data);
  //   }
  // }
  async function fetchMe() {
    const r = await fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'include' // 🔥 crucial
    });
    if (r.ok) {
      const data = await r.json();
      setUser(data);
    } else {
      console.log("auth/me failed", r.status);
    }
  }

  async function fetchItems(){
    const r = await fetch('/api/vault');
    if (r.ok) {
      const data = await r.json();
      setItems(data.items || []);
    }
  }

  async function setupKey(){
    if (!masterPwd) return alert('enter master password (same as login password)');
    const key = await getKeyFromPassword(masterPwd, user.salt);
    setKeyObj(key);
    alert('derived key — you can now decrypt/add items');
  }

  async function addItem(e){
    e.preventDefault();
    if (!keyObj) return alert('derive key first');
    // encrypt individual fields
    const encTitle = await encryptString(keyObj, newItem.title);
    const encUsername = await encryptString(keyObj, newItem.username);
    const encPassword = await encryptString(keyObj, newItem.password);
    const encUrl = await encryptString(keyObj, newItem.url || '');
    const encNotes = await encryptString(keyObj, newItem.notes || '');
    const body = {
      title_ciphertext: encTitle.ciphertext, title_iv: encTitle.iv,
      username_ciphertext: encUsername.ciphertext, username_iv: encUsername.iv,
      password_ciphertext: encPassword.ciphertext, password_iv: encPassword.iv,
      url_ciphertext: encUrl.ciphertext, url_iv: encUrl.iv,
      notes_ciphertext: encNotes.ciphertext, notes_iv: encNotes.iv
    };
    await fetch('/api/vault', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
    setNewItem({title:'',username:'',password:'',url:'',notes:''});
    fetchItems();
  }

  async function onDecrypt(it){
    if (!keyObj) return alert('derive key first');
    try {
      const title = await decryptString(keyObj, it.title_ciphertext, it.title_iv);
      const username = await decryptString(keyObj, it.username_ciphertext, it.username_iv);
      const password = await decryptString(keyObj, it.password_ciphertext, it.password_iv);
      const url = await decryptString(keyObj, it.url_ciphertext, it.url_iv);
      const notes = await decryptString(keyObj, it.notes_ciphertext, it.notes_iv);
      const blob = { title, username, password, url, notes };
      // show modal simple
      alert(JSON.stringify(blob,null,2));
    } catch (e) {
      alert('Decryption failed — wrong key?');
    }
  }

  async function onDelete(id){
    if (!confirm('delete?')) return;
    await fetch('/api/vault/' + id, { method:'DELETE' });
    fetchItems();
  }

  async function onEdit(it) {
    if (!keyObj) return alert('derive key first');
    try {
      // Decrypt existing fields
      const title = await decryptString(keyObj, it.title_ciphertext, it.title_iv);
      const username = await decryptString(keyObj, it.username_ciphertext, it.username_iv);
      const password = await decryptString(keyObj, it.password_ciphertext, it.password_iv);
      const url = await decryptString(keyObj, it.url_ciphertext, it.url_iv);
      const notes = await decryptString(keyObj, it.notes_ciphertext, it.notes_iv);

      // Prompt user for edits
      const newTitle = prompt('Edit Title:', title);
      const newUsername = prompt('Edit Username:', username);
      const newPassword = prompt('Edit Password:', password);
      const newUrl = prompt('Edit URL:', url);
      const newNotes = prompt('Edit Notes:', notes);

      // If user cancels, stop
      if (newTitle === null) return;

      // Encrypt updated fields
      const titleEnc = await encryptString(keyObj, newTitle);
      const usernameEnc = await encryptString(keyObj, newUsername);
      const passwordEnc = await encryptString(keyObj, newPassword);
      const urlEnc = await encryptString(keyObj, newUrl);
      const notesEnc = await encryptString(keyObj, newNotes);

      // Send update request
      await fetch('/api/vault/' + it._id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title_ciphertext: titleEnc.ciphertext,
          title_iv: titleEnc.iv,
          username_ciphertext: usernameEnc.ciphertext,
          username_iv: usernameEnc.iv,
          password_ciphertext: passwordEnc.ciphertext,
          password_iv: passwordEnc.iv,
          url_ciphertext: urlEnc.ciphertext,
          url_iv: urlEnc.iv,
          notes_ciphertext: notesEnc.ciphertext,
          notes_iv: notesEnc.iv,
        }),
      });

      fetchItems(); // refresh list
    } catch (err) {
      console.error(err);
      alert('Edit failed — please retry.');
    }
  }

  return (
    <div className="container">
      <h1>Vault dashboard</h1>
      <div className="card">
        <label>Master password (derive key)</label>
        <input type="password" value={masterPwd} onChange={e=>setMasterPwd(e.target.value)} />
        <div style={{marginTop:8}} className="flex">
          <button className="btn" onClick={setupKey}>Derive key</button>
        </div>
        <p style={{opacity:0.8}}>Use the same password you signed up with. Client-side key derivation with PBKDF2.</p>
      </div>

      <PasswordGenerator onGenerated={(p)=>setNewItem({...newItem,password:p})} />

      <form onSubmit={addItem} className="card">
        <h3>Add item</h3>
        <input placeholder="Title" value={newItem.title} onChange={e=>setNewItem({...newItem,title:e.target.value})} />
        <input placeholder="Username" value={newItem.username} onChange={e=>setNewItem({...newItem,username:e.target.value})} />
        <input placeholder="Password" value={newItem.password} onChange={e=>setNewItem({...newItem,password:e.target.value})} />
        <input placeholder="URL" value={newItem.url} onChange={e=>setNewItem({...newItem,url:e.target.value})} />
        <textarea placeholder="Notes" value={newItem.notes} onChange={e=>setNewItem({...newItem,notes:e.target.value})} />
        <div style={{marginTop:8}} className="flex">
          <button className="btn" type="submit">Save (encrypted)</button>
        </div>
      </form>

      {/* <VaultList items={items} onDecrypt={onDecrypt} onDelete={onDelete} onEdit={()=>alert('edit not implemented in MVP')} /> */}
      <VaultList items={items} onDecrypt={onDecrypt} onDelete={onDelete} onEdit={onEdit} />

    </div>
  );
}
