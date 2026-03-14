'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Hexagon, Lock, Mail, Loader2, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true); setError('');

    const res = await fetch('/api/auth', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData)
    });
    if (res.ok) {
      router.push('/'); router.refresh();
    } else {
      const data = await res.json();
      setError(data.error || 'Login failed'); setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 w-full">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 p-8 text-center flex flex-col items-center">
          <div className="w-14 h-14 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg mb-4">
            <Hexagon size={32} fill="currentColor" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">ERP <span className="text-blue-500">PRO</span></h1>
          <p className="text-slate-400 text-sm font-medium mt-1">Enterprise Project Management</p>
        </div>
        <div className="p-8">
          <h2 className="text-lg font-black text-slate-900 mb-6 text-center">Sign in to your account</h2>
          {error && <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 text-sm font-bold"><AlertCircle size={18} />{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full border border-slate-200 rounded-xl py-3 pl-10 pr-4 font-medium text-slate-900 outline-none focus:ring-2 focus:ring-blue-500" placeholder="admin@erp.com" required />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full border border-slate-200 rounded-xl py-3 pl-10 pr-4 font-medium text-slate-900 outline-none focus:ring-2 focus:ring-blue-500" placeholder="••••••••" required />
              </div>
            </div>
            <button type="submit" disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 mt-4 disabled:opacity-70">
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : 'Secure Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}