'use client';
import { useState, useEffect } from 'react';
import { Loader2, KanbanSquare, Clock, User, AlertCircle } from 'lucide-react';

// The exact statuses from your master data
const COLUMNS = ['New', 'In Progress', 'Pending Review', 'Blocked', 'Completed'];

export default function KanbanPage() {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    const res = await fetch('/api/tasks');
    const data = await res.json();
    if (!data.error) setTasks(data);
    setIsLoading(false);
  };

  // --- HTML5 DRAG AND DROP LOGIC ---
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('taskId', taskId.toString());
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // Required to allow a drop
  };

  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    
    // 1. Instantly update the UI so it feels lightning fast
    setTasks(prevTasks => 
      prevTasks.map(task => 
        task.task_id.toString() === taskId ? { ...task, status: newStatus } : task
      )
    );

    // 2. Silently update the MySQL database in the background
    await fetch('/api/tasks', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task_id: taskId, status: newStatus })
    });
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      
      {/* HEADER */}
      <header className="h-24 bg-white border-b border-slate-200 flex items-center px-8 z-20 shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
            <KanbanSquare size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">Interactive Board</h1>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-0.5">Drag and Drop Workflow</p>
          </div>
        </div>
      </header>

      {/* BOARD AREA */}
      <div className="flex-1 overflow-x-auto p-8 custom-scrollbar">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest animate-pulse">Loading Board...</p>
          </div>
        ) : (
          <div className="flex gap-6 h-full min-w-max pb-4">
            {COLUMNS.map(status => (
              <div 
                key={status}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, status)}
                className="w-80 flex flex-col bg-slate-100/50 border border-slate-200 rounded-2xl shrink-0"
              >
                {/* Column Header */}
                <div className="p-4 border-b border-slate-200/60 bg-slate-100/50 rounded-t-2xl flex items-center justify-between">
                  <h3 className="font-bold text-slate-700 text-sm">{status}</h3>
                  <span className="bg-white border border-slate-200 text-slate-600 text-[10px] font-black px-2 py-0.5 rounded-full shadow-sm">
                    {tasks.filter(t => (t.status || 'New') === status).length}
                  </span>
                </div>

                {/* Task Cards Container */}
                <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
                  {tasks.filter(t => (t.status || 'New') === status).map(task => (
                    <div 
                      key={task.task_id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task.task_id)}
                      className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 cursor-grab active:cursor-grabbing transition-all group"
                    >
                      {/* Priority Tag */}
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                          task.priority === 'Critical' ? 'bg-red-100 text-red-700' :
                          task.priority === 'High' ? 'bg-orange-100 text-orange-700' :
                          'bg-slate-100 text-slate-500'
                        }`}>
                          {task.priority || 'Normal'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold">#{task.task_id}</span>
                      </div>
                      
                      {/* Task Subject */}
                      <h4 className="font-bold text-slate-800 text-sm leading-snug mb-3">
                        {task.task_subject}
                      </h4>

                      {/* Card Footer (Project & Member) */}
                      <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-50">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600">
                          <div className="w-5 h-5 rounded bg-indigo-50 flex items-center justify-center">
                            {task.project ? task.project.charAt(0) : 'P'}
                          </div>
                          <span className="truncate max-w-[100px]">{task.project || 'No Project'}</span>
                        </div>
                        
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                          <User size={12} />
                          <span className="truncate max-w-[80px]">{task.team_member || 'Unassigned'}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}