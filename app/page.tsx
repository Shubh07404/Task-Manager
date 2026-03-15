'use client';
import { useState, useEffect } from 'react';
import { Layers, Clock, CheckCircle2, ArrowRight, Activity, Loader2, ListTodo, BarChart3 } from 'lucide-react';

export default function DashboardHome() {
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/tasks')
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          setStats({
            total: data.length,
            pending: data.filter((t: any) => t.status !== 'Completed').length,
            completed: data.filter((t: any) => t.status === 'Completed').length
          });
        }
        setIsLoading(false); // Stop loading when data arrives
      })
      .catch(() => {
        setIsLoading(false); // Stop loading even if there is an error
      });
  }, []);

  return (
    <div className="flex-1 overflow-auto p-8 lg:p-12 bg-slate-50">
      
      <header className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
            <Activity size={24} />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Command Center</h1>
        </div>
        <p className="text-slate-500 font-medium text-sm flex items-center gap-2 mt-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Real-time database synchronization active
        </p>
      </header>

      {/* LOADER COMPONENT */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest animate-pulse">Fetching ERP Data...</p>
        </div>
      ) : (
        <>
          {/* PREMIUM STAT CARDS WITH ICONS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            
            {/* Card 1 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
              <div className="flex justify-between items-start mb-4">
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Tasks</p>
                <div className="p-2 bg-slate-100 text-slate-600 rounded-lg"><Layers size={18} /></div>
              </div>
              <p className="text-4xl font-black text-slate-900">{stats.total}</p>
            </div>

            {/* Card 2 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
              <div className="flex justify-between items-start mb-4">
                <p className="text-blue-600 text-xs font-bold uppercase tracking-wider">Active / Pending</p>
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Clock size={18} /></div>
              </div>
              <p className="text-4xl font-black text-slate-900">{stats.pending}</p>
            </div>

            {/* Card 3 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
              <div className="flex justify-between items-start mb-4">
                <p className="text-emerald-600 text-xs font-bold uppercase tracking-wider">Completed</p>
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><CheckCircle2 size={18} /></div>
              </div>
              <p className="text-4xl font-black text-slate-900">{stats.completed}</p>
            </div>
          </div>

          {/* INTERACTIVE NAVIGATION CARDS */}
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Quick Navigation</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <a href="/tasks" className="group bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-blue-400 hover:shadow-md transition-all flex items-start gap-5">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <ListTodo size={24} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-900 flex items-center justify-between">
                  Task Ledger 
                  <ArrowRight size={18} className="text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                </h3>
                <p className="text-slate-500 text-sm mt-1">Manage project technicals, log new database entries, and export reports to Excel.</p>
              </div>
            </a>
            
            <a href="/analytics" className="group bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-400 hover:shadow-md transition-all flex items-start gap-5">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <BarChart3 size={24} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-900 flex items-center justify-between">
                  MIS & Analytics 
                  <ArrowRight size={18} className="text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                </h3>
                <p className="text-slate-500 text-sm mt-1">View visual charts, workload distribution, and top performer metrics.</p>
              </div>
            </a>

          </div>
        </>
      )}
    </div>
  );
}