import { useState } from 'react';

export default function ProjectsPage({ projects, onSelect, onCreate, loading }) {
  const [form, setForm] = useState({ name: '', description: '' });
  const disabled = loading || !form.name.trim();

  return <div className="card"><h3>Projects</h3>
    <input placeholder="Project name" value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} />
    <input placeholder="Description" value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} />
    <button disabled={disabled} onClick={() => { onCreate(form); setForm({name:'',description:''}); }}>Create</button>
    <div className="table">{projects.map((p)=><div key={p._id}><button onClick={()=>onSelect(p._id)}>{p.name}</button></div>)}</div>
  </div>;
}
