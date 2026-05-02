export default function ProjectDetailsPage({ project, memberUserId, setMemberUserId, onAddMember, onRemoveMember }) {
  if (!project) return <div className="card">Select a project to see details</div>;
  return <div className="card"><h3>{project.name} - Members</h3>
    <input placeholder="Member user id" value={memberUserId} onChange={(e)=>setMemberUserId(e.target.value)} />
    <button disabled={!memberUserId} onClick={onAddMember}>Add Member</button>
    {project.members.map((m)=><div key={m.user._id}>{m.user.name} ({m.role}) <button onClick={()=>onRemoveMember(m.user._id)}>Remove</button></div>)}
  </div>;
}
