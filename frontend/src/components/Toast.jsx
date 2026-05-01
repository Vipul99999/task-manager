export default function Toast({ message, type = 'info' }) {
  if (!message) return null;
  return <div className="card" style={{ borderLeft: `4px solid ${type === 'error' ? '#d33' : '#2b7'}` }}>{message}</div>;
}
