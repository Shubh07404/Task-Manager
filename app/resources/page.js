'use client';
import { useState, useEffect } from 'react';
import { Loader2, Clock, Users, Briefcase, Activity } from 'lucide-react';

export default function ResourcesPage() {
  const [resources, setResources] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/tasks')
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          processResourceData(data);
        }
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  const processResourceData = (tasks) => {
    // Group all tasks by Team Member and sum up their hours
    const resourceMap = tasks.reduce((acc, task) => {
      const member = task.team_member || 'Unassigned';
      
      if (!acc[member]) {
        acc[member] = { 
          name: member, 
          taskCount: 0, 
          activeTaskCount: 0,
          timeSpent: 0, 
          totalTime: 0 
        };
      }
      
      acc[member].taskCount += 1;
      if (task.status !== 'Completed') {
        acc[member].activeTaskCount += 1;
      }
      
      // Ensure we treat the database strings as numbers for accurate math
      acc[member].timeSpent += Number(task.time_spent) || 0;
      acc[member].totalTime += Number(task.total_time) || 0;
      
      return acc;
    }, {});

    // Convert to array and sort by most hours logged
    const sortedResources = Object.values(resourceMap).sort((a, b) => b.timeSpent - a.timeSpent);
    setResources(sortedResources);
  };

  return (
    <div className="flex-1 overflow-auto p-8 lg:p-12 bg-slate-50 custom-scrollbar">
      
      <header className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg shadow-sm">
            <Clock size={24} />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Timesheets & Resources</h1>
        </div>
        <p className="text-slate-500 font-medium text-sm mt-2 flex items-center gap-2">
          <Users size={16} className="text-slate-400"/>
          Track team workload, logged hours, and bandwidth allocation.
        </p>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <Loader2 className="w-10 h-10 text-emerald-600 animate-spin" />
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest animate-pulse">Calculating Timesheets...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-12">
          {resources.map((person, index) => {
            // Calculate progress bar percentage safely
            const progress = person.totalTime > 0 
              ? Math.min(Math.round((person.timeSpent / person.totalTime) * 100), 100) 
              : 0;
            
            // Determine color based on workload (Red if over 90%, Emerald if normal)
            const isOverworked = progress >= 90;

            return (
              <div key={index} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col">
                
                {/* Card Header */}
                <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-sm border border-emerald-200 shadow-sm">
                      {person.name !== 'Unassigned' ? person.name.charAt(0).toUpperCase() : '?'}
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 truncate max-w-[120px]">{person.name}</h3>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{person.activeTaskCount} Active Tasks</p>
                    </div>
                  </div>
                </div>

                {/* Hours Display */}
                <div className="p-6 flex-1 flex flex-col justify-center">
                  <div className="flex justify-between items-end mb-1">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <Activity size={14} /> Logged Hours
                    </p>
                  </div>
                  <div className="flex items-baseline gap-2 mb-6">
                    <span className="text-4xl font-black text-slate-900 tracking-tighter">{person.timeSpent}</span>
                    <span className="text-sm font-bold text-slate-400">/ {person.totalTime || '∞'} hrs</span>
                  </div>

                  {/* Visual Progress Bar */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-wider">
                      <span className={isOverworked ? "text-red-500" : "text-slate-500"}>Capacity</span>
                      <span className={isOverworked ? "text-red-600" : "text-emerald-600"}>{progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden shadow-inner">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${isOverworked ? 'bg-red-500' : 'bg-emerald-500'}`}
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-500">
                  <span className="flex items-center gap-1.5"><Briefcase size={14} className="text-slate-400"/> Total Assignments: {person.taskCount}</span>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}