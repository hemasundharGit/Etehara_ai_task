import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext.jsx';

const Signup = () => {
  const { signup, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'member' });
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await signup(form);
      toast.success('Account created.');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 px-4 py-10">
      <section className="w-full max-w-md rounded-lg border border-stone-200 bg-white p-6 shadow-soft">
        <div className="mb-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-md bg-teal-700 text-lg font-bold text-white">TT</div>
          <h1 className="text-2xl font-bold text-stone-950">Create account</h1>
          <p className="mt-1 text-sm text-stone-600">Choose the role this user should have.</p>
        </div>
        <form className="space-y-4" onSubmit={submit}>
          <div className="space-y-1.5">
            <label className="label" htmlFor="name">Name</label>
            <input id="name" className="input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </div>
          <div className="space-y-1.5">
            <label className="label" htmlFor="email">Email</label>
            <input id="email" className="input" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </div>
          <div className="space-y-1.5">
            <label className="label" htmlFor="password">Password</label>
            <input id="password" className="input" type="password" minLength={6} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
          </div>
          <div className="space-y-1.5">
            <label className="label" htmlFor="role">Role</label>
            <select id="role" className="input" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button className="btn-primary w-full" disabled={loading}>
            <UserPlus size={16} />
            {loading ? 'Creating...' : 'Create account'}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-stone-600">
          Already have an account? <Link className="font-semibold text-teal-700 hover:text-teal-800" to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
};

export default Signup;
