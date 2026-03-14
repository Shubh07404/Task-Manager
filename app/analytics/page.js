'use client';
import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { BarChart3, PieChart as PieIcon, Building2, Loader2, Users } from 'lucide-react'; // Added Users icon

export default function AnalyticsPage() {
  const [taskData, setTaskData] = useState([]);
  const [statusChart, setStatusChart] = useState([]);
  const [insurerChart, setInsurerChart] = useState([]);
  const [teamLeadChart, setTeamLeadChart] = useState([]); // New State for Team Leads
  const [isLoading, setIsLoading] = useState(true);

  // Clean, professional SaaS color palette
  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  useEffect(() => {
    fetch('/api/tasks')
      .then(res => res.json())
      .then(data => {
        setTaskData(data);
        processChartData(data);
        setIsLoading(false);
      });
  }, []);

  const processChartData = (data) => {
    // 1. Group by Status (Pie Chart)
    const statusMap = data.reduce((acc, task) => {
      const s = task.status || 'Unassigned';
      acc[s] = (acc[s] || 0) + 1;
      return acc;
    }, {});
    setStatusChart(Object.keys(statusMap).map(key => ({ name: key, value: statusMap[key] })));

    // 2. Group by Insurer (Bar Chart)
    const insurerMap = data.reduce((acc, task) => {
      const i = task.insurer || 'Unassigned';
      acc[i] = (acc[i] || 0) + 1;
      return acc;
    }, {});
    
    const sortedInsurers = Object.keys(insurerMap)
      .map(key => ({ name: key, tasks: insurerMap[key] }))
      .sort((a, b) => b.tasks - a.tasks)
      .slice(0, 5); // Top 5
      
    setInsurerChart(sortedInsurers);

    // 3. Group by Team Lead (New Bar Chart)
    const leadMap = data.reduce((acc, task) => {
      const l = task.team_lead || 'Unassigned';
      acc[l] = (acc[l] || 0) + 1;
      return acc;
    }, {});

    const sortedLeads = Object.keys(leadMap)
      .map(key => ({ name: key, tasks: leadMap[key] }))
      .sort((a, b) => b.tasks - a.tasks)
      .slice(0, 5); // Top 5 Leads
      
    setTeamLeadChart(sortedLeads);
  };

  return (
    <div className="flex-1 overflow-auto p-8 lg:p-12 bg-slate-50 custom-scrollbar">
      
      <header className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
            <BarChart3 size={24} />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">MIS & Intelligence</h1>
        </div>
        <p className="text-slate-500 font-medium text-sm mt-2">Visual project metrics and distribution analysis.</p>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest animate-pulse">Calculating Metrics...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-12">
          
          {/* CHART 1: STATUS DISTRIBUTION */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
              <PieIcon size={18} className="text-slate-400" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Workflow Distribution</h3>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusChart} innerRadius={70} outerRadius={100} paddingAngle={5} dataKey="value">
                    {statusChart.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}} 
                    contentStyle={{borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontWeight: 'bold'}} 
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{fontSize: '12px', fontWeight: '600'}}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* CHART 2: INSURER WORKLOAD */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
             <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
              <Building2 size={18} className="text-slate-400" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Top 5 Insurers by Volume</h3>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={insurerChart}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: '600', fill: '#64748b'}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: '600', fill: '#64748b'}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}} 
                    contentStyle={{borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontWeight: 'bold'}} 
                  />
                  <Bar dataKey="tasks" fill="#2563eb" radius={[6, 6, 0, 0]} barSize={45} /> {/* Blue Bars */}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* CHART 3: TEAM LEAD WORKLOAD (NEW) */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 lg:col-span-2">
             <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
              <Users size={18} className="text-slate-400" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Top 5 Team Leads by Active Tasks</h3>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={teamLeadChart}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: '600', fill: '#64748b'}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: '600', fill: '#64748b'}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}} 
                    contentStyle={{borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontWeight: 'bold'}} 
                  />
                  <Bar dataKey="tasks" fill="#10b981" radius={[6, 6, 0, 0]} barSize={45} /> {/* Emerald Green Bars */}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}