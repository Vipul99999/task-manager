import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { authAction } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!isLogin && !form.name.trim()) e.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Valid email required';
    if (form.password.length < 8) e.password = 'Minimum 8 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    try { setLoading(true); await authAction(isLogin ? 'login' : 'signup', form); }
    finally { setLoading(false); }
  };

  return (
    <div className="container"><div className="card">
      <h2>{isLogin ? 'Login' : 'Signup'}</h2>
      <form onSubmit={submit} noValidate>
        {!isLogin && <><input aria-label="Name" placeholder="Name" onChange={(e) => setForm({ ...form, name: e.target.value })} />{errors.name && <div className="error">{errors.name}</div>}</>}
        <input aria-label="Email" placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
        {errors.email && <div className="error">{errors.email}</div>}
        <input aria-label="Password" placeholder="Password" type="password" onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {errors.password && <div className="error">{errors.password}</div>}
        <button disabled={loading} type="submit">{loading ? 'Please wait...' : isLogin ? 'Login' : 'Create Account'}</button>
      </form>
      <button onClick={() => setIsLogin(!isLogin)}>Switch to {isLogin ? 'Signup' : 'Login'}</button>
    </div></div>
  );
}
