'use client';
import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { Search, Download, Plus, Loader2, ListTodo, Clock } from 'lucide-react';

const dropdownConfig = [
  { label: 'Team', name: 'team', category: 'Team' },
  { label: 'Team Lead', name: 'team_lead', category: 'Team Lead' },
  { label: 'Team Member', name: 'team_member', category: 'Team Member' },
  { label: 'Project', name: 'project', category: 'Project' },
  { label: 'Insurer', name: 'insurer', category: 'Insurer' },
  { label: 'Plan', name: 'plan', category: 'Plan' },
  { label: 'Product', name: 'product', category: 'Product' },
  { label: 'Platform', name: 'platform', category: 'Platform' },
  { label: 'Environment', name: 'environment', category: 'Environment' },
  { label: 'Stage', name: 'stage', category: 'Stage' },
  { label: 'Phase', name: 'phase', category: 'Phase' },
  { label: 'Priority', name: 'priority', category: 'Priority' },
  { label: 'Status', name: 'status', category: 'Status' }
];

export default function TasksPage() {
  const [options, setOptions] = useState({});
  const [tasks, setTasks] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    task_subject: '', team: '', team_lead: '', team_member: '', project: '', 
    insurer: '', plan: '', product: '', platform: '', environment: '', 
    stage: '', phase: '', priority: '', status: '', remarks: '', 
    time_spent: '', total_time: ''
  });

  useEffect(() => {
    fetch('/api/options').then(res => res.json()).then(setOptions);
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setIsLoading(true);
    const res = await fetch('/api/tasks');
    const data = await res.json();
    if (!data.error) setTasks(data);
    setIsLoading(false);
  };

  const handleExportExcel = () => {
    const excelData = tasks.map(task => ({
      "Task ID": task.task_id, "Subject": task.task_subject, "Team": task.team,
      "Lead": task.team_lead, "Member": task.team_member, "Project": task.project,
      "Insurer": task.insurer, "Plan": task.plan, "Product": task.product,
      "Platform": task.platform, "Environment": task.environment, "Stage": task.stage,
      "Phase": task.phase, "Priority": task.priority, "Status": task.status,
      "Time Spent": task.time_spent, "Total Time": task.total_time, "Remarks": task.remarks, 
      "Created At": new Date(task.created_at).toLocaleString()
    }));
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Tasks Report");
    XLSX.writeFile(workbook, `ERP_Tasks_${new Date().toLocaleDateString()}.xlsx`);
  };

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmitTask = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    if (res.ok) {
      setIsDrawerOpen(false);
      setFormData({
        task_subject: '', team: '', team_lead: '', team_member: '', project: '', 
        insurer: '', plan: '', product: '', platform: '', environment: '', 
        stage: '', phase: '', priority: '', status: '', remarks: '', time_spent: '', total_time: ''
      });
      fetchTasks();
    }
  };

  const filteredTasks = Array.isArray(tasks) ? tasks.filter(t => 
    t.task_subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.team_member?.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  return (
    <div className="flex flex-col h-full bg-slate-50">
      
      {/* PREMIUM HEADER */}
      <header className="h-24 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-20 shadow-sm shrink-0">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <ListTodo size={24} />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight">Task Ledger</h1>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-0.5">{tasks.length} Records Synced</p>
            </div>
          </div>
          
          {/* Search Bar with Icon */}
          <div className="hidden lg:flex items-center relative">
            <Search className="absolute left-3 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search by Subject or Member..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border border-slate-200 bg-slate-50 rounded-lg pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white w-80 font-medium transition-all shadow-sm"
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={handleExportExcel} className="bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 px-5 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all shadow-sm flex items-center gap-2">
            <Download size={16} /> Export
          </button>
          <button onClick={() => setIsDrawerOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center gap-2">
            <Plus size={16} /> Create Task
          </button>
        </div>
      </header>

      {/* DATA GRID AREA */}
      <div className="flex-1 overflow-auto p-4 lg:p-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden">
          
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full space-y-4">
              <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest animate-pulse">Loading Ledger...</p>
            </div>
          ) : (
            <div className="overflow-x-auto flex-1 custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[2000px]">
                <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200">
                  <tr className="text-slate-500 uppercase text-[10px] font-black tracking-widest">
                    <th className="p-4 bg-slate-50 sticky left-0 z-20 w-64 shadow-[1px_0_0_#e2e8f0]">Task Subject</th>
                    <th className="p-4 w-32">Team</th>
                    <th className="p-4 w-40">Lead</th>
                    <th className="p-4 w-40">Member</th>
                    <th className="p-4 w-32">Project</th>
                    <th className="p-4 w-40">Insurer</th>
                    <th className="p-4 w-40">Plan</th>
                    <th className="p-4 w-32">Product</th>
                    <th className="p-4 w-32">Platform</th>
                    <th className="p-4 w-24 text-center">Est. Hrs</th>
                    <th className="p-4 w-24 text-center">Logged Hrs</th>
                    <th className="p-4 w-32 text-center">Status</th>
                    <th className="p-4 w-48">Logged At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTasks.map((task) => (
                    <tr key={task.task_id} className="hover:bg-slate-50 transition-colors text-sm">
                      <td className="p-4 bg-white sticky left-0 z-10 font-bold text-slate-900 shadow-[1px_0_0_#e2e8f0] group-hover:bg-slate-50">{task.task_subject}</td>
                      <td className="p-4 text-slate-600 font-medium">{task.team}</td>
                      <td className="p-4 text-slate-600 font-medium">{task.team_lead}</td>
                      <td className="p-4 text-slate-600 font-medium">{task.team_member}</td>
                      <td className="p-4 text-blue-600 font-bold">{task.project}</td>
                      <td className="p-4 text-slate-600 font-medium">{task.insurer}</td>
                      <td className="p-4 text-slate-600 font-medium">{task.plan}</td>
                      <td className="p-4 text-slate-600 font-medium">{task.product}</td>
                      <td className="p-4 text-slate-600 font-medium">{task.platform}</td>
                      
                      {/* NEW: TIME COLUMNS */}
                      <td className="p-4 text-center font-bold text-slate-500 bg-slate-50/50">{task.total_time || '-'}</td>
                      <td className="p-4 text-center font-black text-indigo-600 bg-indigo-50/30">{task.time_spent || '-'}</td>
                      
                      <td className="p-4 text-center">
                        <span className="px-3 py-1 rounded-md text-[10px] font-black bg-slate-100 text-slate-700 uppercase tracking-wider">{task.status || 'NEW'}</span>
                      </td>
                      <td className="p-4 text-slate-400 text-xs font-medium">{new Date(task.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* SLIDE-OUT DRAWER */}
      {isDrawerOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex justify-end z-50">
          <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900 uppercase">Log New Entry</h2>
              <button onClick={() => setIsDrawerOpen(false)} className="text-slate-400 hover:text-slate-900 transition-colors text-2xl">&times;</button>
            </div>
            <form onSubmit={handleSubmitTask} className="flex-1 overflow-auto p-8 space-y-6">
              
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Task Subject</label>
                <input type="text" name="task_subject" value={formData.task_subject} onChange={handleInputChange} className="w-full border border-slate-200 rounded-lg p-3 font-bold text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm" required />
              </div>
              
              {/* Dynamic Dropdowns */}
              <div className="grid grid-cols-2 gap-5">
                {dropdownConfig.map((d) => (
                  <div key={d.name} className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">{d.label}</label>
                    <select name={d.name} value={formData[d.name]} onChange={handleInputChange} className="w-full border border-slate-200 rounded-lg p-3 bg-white font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm">
                      <option value="">-- Select --</option>
                      {options[d.category]?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>
                ))}
              </div>

              {/* TIME TRACKING FIELDS */}
              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Est. Total Time (Hrs)</label>
                  <input type="number" step="0.5" min="0" name="total_time" value={formData.total_time} onChange={handleInputChange} placeholder="e.g. 40" className="w-full border border-slate-200 rounded-lg p-3 font-medium text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Time Spent (Hrs)</label>
                  <input type="number" step="0.5" min="0" name="time_spent" value={formData.time_spent} onChange={handleInputChange} placeholder="e.g. 8.5" className="w-full border border-slate-200 rounded-lg p-3 font-medium text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Remarks</label>
                <input type="text" name="remarks" value={formData.remarks} onChange={handleInputChange} className="w-full border border-slate-200 rounded-lg p-3 font-medium text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm" />
              </div>
              
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl uppercase tracking-widest mt-8 shadow-md transition-all">
                Commit to Database
              </button>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}