export default function MetricsCards({ metrics }) {
  if (!metrics) return null;
  const statuses = metrics.tasksByStatus || {};
  return <div className="grid">
    <div className="card"><h4>Total Tasks</h4><p>{metrics.totalTasks || 0}</p></div>
    <div className="card"><h4>Overdue</h4><p>{metrics.overdueTasks || 0}</p></div>
    <div className="card"><h4>Status Distribution</h4>{Object.entries(statuses).map(([k,v]) => <div key={k}><span>{k}</span><div className="bar"><span style={{width: `${(v/(metrics.totalTasks||1))*100}%`}} /></div></div>)}</div>
  </div>;
}
