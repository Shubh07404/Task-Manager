'use client';
import { useState, useEffect } from 'react';
import { Database, Plus, Trash2, Settings2, Loader2, AlertCircle, Users, Lock } from 'lucide-react';

const CATEGORIES = ['Team', 'Team Lead', 'Team Member', 'Project', 'Insurer', 'Plan', 'Product', 'Platform', 'Environment', 'Stage', 'Phase', 'Priority', 'Status'];

export default function MasterDataAdmin() {
  const [data, setData] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]); // 'User Accounts' triggers user view
  const [newValue, setNewValue] = useState('');
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'Team Member' });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchMasterData(); fetchUsers();
  }, []);

  const fetchMasterData = async () => {
    const res = await fetch('/api/master');
    const result = await res.json();
    if (!result.error) setData(result);
  };

  const fetchUsers = async () => {
    setIsLoading(true);
    const res = await fetch('/api/users');
    const result = await res.json();
    if (!result.error) setUsers(result);
    setIsLoading(false);
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    await fetch('/api/master', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ category: activeCategory, item_value: newValue }) });
    setNewValue(''); fetchMasterData();
  };

  const handleDeleteItem = async (id) => {
    if (window.confirm("Delete this option?")) { await fetch(`/api/master?id=${id}`, { method: 'DELETE' }); fetchMasterData(); }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    await fetch('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newUser) });
    setNewUser({ name: '', email: '', password: '', role: 'Team Member' }); fetchUsers();
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm("Delete this User Profile?")) { await fetch(`/api/users?id=${id}`, { method: 'DELETE' }); fetchUsers(); }
  };

  const activeItems = data.filter(item => item.category === activeCategory);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden">
      <header className="h-24 bg-white border-b border-slate-200 flex items-center px-8 z-20 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-100 text-slate-700 rounded-lg"><Settings2 size={24} /></div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">System Configuration</h1>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-0.5">Manage Data & Access</p>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden p-8 gap-8">
        
        {/* SIDEBAR */}
        <div className="w-64 flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden shrink-0">
          <div className="p-4 border-b border-slate-100 bg-slate-50">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Database size={14} /> System Records</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)} className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${activeCategory === cat ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'text-slate-600 hover:bg-slate-50'}`}>
                {cat}
              </button>
            ))}
            <div className="my-2 border-t border-slate-100 pt-2"></div>
            <button onClick={() => setActiveCategory('User Accounts')} className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${activeCategory === 'User Accounts' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'text-slate-600 hover:bg-slate-50'}`}>
              <Users size={16} /> Team Access (Users)
            </button>
          </div>
        </div>

        {/* MAIN PANEL */}
        <div className="flex-1 flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          
          {activeCategory === 'User Accounts' ? (
            <>
              {/* USER MANAGEMENT UI */}
              <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                <h2 className="text-lg font-black text-slate-900">User Access Management</h2>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Add or remove system accounts</p>
              </div>
              
              <div className="p-6 border-b border-slate-100 bg-white">
                <form onSubmit={handleAddUser} className="grid grid-cols-5 gap-3">
                  <input type="text" placeholder="Full Name" value={newUser.name} onChange={(e) => setNewUser({...newUser, name: e.target.value})} className="col-span-1 border border-slate-200 rounded-lg p-3 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500" required />
                  <input type="email" placeholder="Email Address" value={newUser.email} onChange={(e) => setNewUser({...newUser, email: e.target.value})} className="col-span-1 border border-slate-200 rounded-lg p-3 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500" required />
                  <input type="password" placeholder="Set Password" value={newUser.password} onChange={(e) => setNewUser({...newUser, password: e.target.value})} className="col-span-1 border border-slate-200 rounded-lg p-3 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500" required />
                  <select value={newUser.role} onChange={(e) => setNewUser({...newUser, role: e.target.value})} className="col-span-1 border border-slate-200 rounded-lg p-3 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500">
                    <option>Team Member</option><option>System Admin</option>
                  </select>
                  <button type="submit" className="col-span-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-sm"><Plus size={16} /> Create User</button>
                </form>
              </div>

              <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30">
                <div className="grid grid-cols-1 gap-3">
                  {users.map(user => (
                    <div key={user.id} className="flex items-center justify-between bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
                      <div>
                        <span className="font-black text-slate-900 block">{user.name}</span>
                        <span className="text-xs font-medium text-slate-500">{user.email}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-md ${user.role === 'System Admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>{user.role}</span>
                        <button onClick={() => handleDeleteUser(user.id)} className="text-slate-300 hover:text-red-500 p-1 transition-colors"><Trash2 size={16} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* EXISTING MASTER DATA UI */}
              <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                <h2 className="text-lg font-black text-slate-900">{activeCategory} Values</h2>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">{activeItems.length} Registered Options</p>
              </div>
              <div className="p-6 border-b border-slate-100 bg-white">
                <form onSubmit={handleAddItem} className="flex gap-3">
                  <input type="text" placeholder={`Type a new ${activeCategory} name...`} value={newValue} onChange={(e) => setNewValue(e.target.value)} className="flex-1 border border-slate-200 rounded-lg p-3 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500" required />
                  <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold text-sm transition-all shadow-md flex items-center gap-2"><Plus size={16} /> Add Option</button>
                </form>
              </div>
              <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {activeItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between bg-white border border-slate-200 p-3.5 rounded-xl shadow-sm group">
                      <span className="font-bold text-slate-700 text-sm truncate pr-2">{item.item_value}</span>
                      <button onClick={() => handleDeleteItem(item.id)} className="text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}