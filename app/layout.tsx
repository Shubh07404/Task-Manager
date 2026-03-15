import './globals.css';
import { LayoutDashboard, ListTodo, BarChart3, Hexagon, User, Settings, KanbanSquare, Clock, LogOut } from 'lucide-react';
import { cookies } from 'next/headers';

export const metadata = { title: 'Project ERP Suite Pro', description: 'Enterprise Resource Planning' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const token = cookieStore.get('erp_auth_token')?.value;
  const isLoggedIn = !!token;
  
  let userName = "System Admin";
  if (token) {
    try { userName = JSON.parse(token).name || "System Admin"; } catch(e) {}
  }

  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 font-sans antialiased">
        <div className="flex h-screen overflow-hidden">
          
          {isLoggedIn && (
            <aside className="w-64 bg-white border-r border-slate-200 flex flex-col z-30 shadow-sm shrink-0">
              <div className="p-6 border-b border-slate-100 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-md"><Hexagon size={20} fill="currentColor" /></div>
                <span className="text-xl font-black tracking-tight text-slate-900">ERP <span className="text-blue-600">PRO</span></span>
              </div>
              <nav className="flex-1 p-4 flex flex-col mt-2">
                <div className="space-y-2">
                  <a href="/" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all"><LayoutDashboard size={18} /> Dashboard Overview</a>
                  <a href="/tasks" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all"><ListTodo size={18} /> Live Task Ledger</a>
                  <a href="/kanban" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all"><KanbanSquare size={18} /> Kanban Board</a>
                  <a href="/resources" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all"><Clock size={18} /> Timesheets & Resources</a>
                  <a href="/analytics" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all"><BarChart3 size={18} /> MIS & Analytics</a>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <a href="/admin" className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 text-slate-700 font-bold text-sm transition-all border border-slate-200 shadow-sm hover:bg-slate-100 hover:border-slate-300"><Settings size={18} className="text-slate-500" /> Master Data / Admin</a>
                </div>
              </nav>
              
              {/* User Profile Footer WITH LOGOUT */}
              <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 shadow-inner">
                    <User size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 truncate max-w-[100px]">{userName}</p>
                    <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider flex items-center gap-1.5 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> 
                      Online
                    </p>
                  </div>
                </div>
                
                {/* NEW LOGOUT BUTTON */}
                <a href="/api/auth/logout" className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shadow-sm border border-transparent hover:border-red-100" title="Secure Logout">
                  <LogOut size={18} />
                </a>
              </div>
            </aside>
          )}

          <main className={`${isLoggedIn ? 'flex-1' : 'w-full'} flex flex-col overflow-hidden relative bg-slate-50`}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
