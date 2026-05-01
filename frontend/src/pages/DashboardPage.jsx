import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';
import ProjectsPage from './ProjectsPage';
import ProjectDetailsPage from './ProjectDetailsPage';
import TasksBoardPage from './TasksBoardPage';
import MetricsCards from '../components/MetricsCards';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { projectId } = useParams();
  const [projects, setProjects] = useState([]); const [selectedProject, setSelectedProject] = useState(projectId || '');
  const [tasksData, setTasksData] = useState({ items: [], pagination: {} });
  const [metrics, setMetrics] = useState(null); const [loading, setLoading] = useState(false); const [toast, setToast] = useState('');
  const [memberUserId, setMemberUserId] = useState('');
  const active = projects.find((p) => p._id === selectedProject);

  const act = async (cb, msg='Done') => { try { setLoading(true); await cb(); setToast(msg);} catch(e){ setToast(e.response?.data?.message||'Action failed'); } finally { setLoading(false);} };
  const load = async () => { const [p,d] = await Promise.all([api.get('/projects'), api.get('/dashboard')]); setProjects(p.data.data); setMetrics(d.data); };
  const loadTasks = async (opts={}) => { const pid=opts.projectId||selectedProject; if(!pid) return; const {data}=await api.get(`/tasks/project/${pid}`,{params:{page:Math.max(1,opts.page||1),search:opts.search||'',status:opts.status||''}}); setTasksData(data.data); if(opts.projectId){setSelectedProject(pid); navigate(`/projects/${pid}`);} };

  useEffect(()=>{ act(load,'Loaded'); },[]);

  return <div className="container"><h2>Team Task Manager</h2><p>Welcome {user.name}</p><button onClick={logout}>Logout</button>
    <Toast message={toast} type={toast.includes('failed')?'error':'info'} />
    {loading && <div className="card">Loading...</div>}
    <MetricsCards metrics={metrics?.data || metrics} />
    <ProjectsPage projects={projects} loading={loading} onCreate={(form)=>act(async()=>{await api.post('/projects',form); await load();},'Project created')} onSelect={(id)=>act(async()=>{await loadTasks({projectId:id,page:1});},'Project selected')} />
    <ProjectDetailsPage project={active} memberUserId={memberUserId} setMemberUserId={setMemberUserId} onAddMember={()=>act(async()=>{await api.post(`/projects/${selectedProject}/members`,{userId:memberUserId,role:'Member'});setMemberUserId('');await load();},'Member added')} onRemoveMember={(uid)=>act(async()=>{await api.delete(`/projects/${selectedProject}/members/${uid}`);await load();},'Member removed')} />
    <TasksBoardPage projectId={selectedProject} members={active?.members} tasksData={tasksData} onLoad={(opts)=>act(async()=>loadTasks(opts),'Tasks loaded')} onCreate={(form)=>act(async()=>{await api.post('/tasks',{...form,projectId:selectedProject});await loadTasks({page:1});},'Task created')} onUpdate={(id,payload)=>act(async()=>{await api.put(`/tasks/${id}`,payload);await loadTasks();},'Task updated')} onDelete={(id)=>act(async()=>{await api.delete(`/tasks/${id}`);await loadTasks();},'Task deleted')} onStatus={(id,status)=>act(async()=>{await api.patch(`/tasks/${id}/status`,{status});await loadTasks();},'Status updated')} />
  </div>;
}
