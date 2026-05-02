import { useEffect, useRef, useState } from 'react';

const columns = ['To Do', 'In Progress', 'Done'];

export default function TasksBoardPage({ tasksData, onLoad, onCreate, onUpdate, onDelete, onStatus, members, projectId }) {
  const [q, setQ] = useState(''); const [status, setStatus] = useState('');
  const [form, setForm] = useState({ title:'', description:'', dueDate:'', priority:'Medium', assignedTo:'' });
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const modalInputRef = useRef(null);

  useEffect(() => { if (editing && modalInputRef.current) modalInputRef.current.focus(); }, [editing]);
  useEffect(() => { const onKey = (e) => e.key === 'Escape' && setEditing(null); window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, []);

  if (!projectId) return <div className="card">Select a project to view tasks</div>;
  const tasks = tasksData?.items || [];
  const byStatus = Object.fromEntries(columns.map((c) => [c, tasks.filter((t) => t.status === c)]));
  const validate = () => { const e = {}; if (!form.title.trim()) e.title = 'Title is required'; if (!form.assignedTo) e.assignedTo = 'Assignee is required'; setErrors(e); return !Object.keys(e).length; };

  return <div className="card"><h3>Tasks Board (Kanban)</h3>
    <div><input aria-label="Search tasks" placeholder="Search tasks" value={q} onChange={(e)=>setQ(e.target.value)} /><select aria-label="Status filter" value={status} onChange={(e)=>setStatus(e.target.value)}><option value="">All</option><option>To Do</option><option>In Progress</option><option>Done</option></select><button onClick={()=>onLoad({search:q,status,page:1})}>Apply</button></div>
    <div><input aria-label="Task title" placeholder="Title" value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})}/>{errors.title && <div className="error">{errors.title}</div>}<input aria-label="Task description" placeholder="Description" value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})}/><input aria-label="Due date" type="date" value={form.dueDate} onChange={(e)=>setForm({...form,dueDate:e.target.value})}/><select aria-label="Priority" value={form.priority} onChange={(e)=>setForm({...form,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select><select aria-label="Assign user" value={form.assignedTo} onChange={(e)=>setForm({...form,assignedTo:e.target.value})}><option value="">Assign</option>{members?.map((m)=><option key={m.user._id} value={m.user._id}>{m.user.name}</option>)}</select>{errors.assignedTo && <div className="error">{errors.assignedTo}</div>}<button onClick={()=>validate()&&onCreate(form)}>Create</button></div>

    <div className="kanban">{columns.map((col)=><div key={col} className="kanban-col"><h4>{col}</h4>{byStatus[col].map((t)=><div key={t._id} className="kanban-card"><b>{t.title}</b><div>{t.priority}</div><select value={t.status} onChange={(e)=>onStatus(t._id,e.target.value)}>{columns.map((s)=><option key={s}>{s}</option>)}</select><button onClick={()=>setEditing(t)}>Edit</button><button onClick={()=>onDelete(t._id)}>Delete</button></div>)}</div>)}</div>

    {editing && <div className="modal" role="dialog" aria-modal="true" aria-label="Edit task dialog"><h4>Edit Task</h4><input ref={modalInputRef} value={editing.title} onChange={(e)=>setEditing({...editing,title:e.target.value})}/><input value={editing.description||''} onChange={(e)=>setEditing({...editing,description:e.target.value})}/><button onClick={()=>{onUpdate(editing._id,{title:editing.title,description:editing.description,priority:editing.priority});setEditing(null);}}>Save</button><button onClick={()=>setEditing(null)}>Cancel</button></div>}
    <div>Page {tasksData?.pagination?.page || 1} / Total {tasksData?.pagination?.total || 0}</div>
  </div>;
}
