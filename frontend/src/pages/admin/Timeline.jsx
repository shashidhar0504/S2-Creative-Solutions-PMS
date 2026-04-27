// c:\Users\hp\Desktop\S2creation\frontend\src\pages\admin\Timeline.jsx
import React, { useEffect, useState, useRef } from 'react';
import Gantt from 'frappe-gantt';
import api from '../../services/api';

const Timeline = () => {
  const [projects, setProjects] = useState([]);
  const ganttRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/projects');
        if (res.data.success) {
          setProjects(res.data.data);
        }
      } catch (error) {
        console.error('Failed to fetch projects for timeline');
      }
    };
    fetchProjects();
  }, []);

  useEffect(() => {
    if (projects.length > 0 && containerRef.current) {
      // Map projects to Frappe Gantt format
      const tasks = projects.map(p => {
        // Fallback dates if missing
        const start = p.startDate ? new Date(p.startDate) : new Date(p.createdAt);
        const end = p.deadline ? new Date(p.deadline) : new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000); // +30 days
        
        let customClass = 'bar-active';
        if (p.status === 'completed') customClass = 'bar-completed';
        if (p.status === 'on-hold') customClass = 'bar-hold';
        if (p.status === 'planning') customClass = 'bar-planning';

        return {
          id: p._id,
          name: p.title,
          start: start.toISOString().split('T')[0],
          end: end.toISOString().split('T')[0],
          progress: 50, // Ideally fetched from modules progress
          dependencies: '',
          custom_class: customClass
        };
      });

      // Clear container before rendering
      containerRef.current.innerHTML = '';
      
      // Initialize Frappe Gantt
      ganttRef.current = new Gantt(containerRef.current, tasks, {
        header_height: 50,
        column_width: 30,
        step: 24,
        view_modes: ['Quarter Day', 'Half Day', 'Day', 'Week', 'Month'],
        bar_height: 25,
        bar_corner_radius: 5,
        arrow_curve: 5,
        padding: 18,
        view_mode: 'Month',
        date_format: 'YYYY-MM-DD',
        custom_popup_html: function(task) {
          return `
            <div class="p-2 bg-[#13132A] border border-[#2A2A4A] rounded shadow-xl text-white text-xs z-50 relative">
              <p class="font-bold mb-1">${task.name}</p>
              <p class="text-[#94A3B8]">Start: ${task.start}</p>
              <p class="text-[#94A3B8]">End: ${task.end}</p>
            </div>
          `;
        }
      });
    }
  }, [projects]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">Project Timeline</h1>
        <div className="flex gap-2">
          <button onClick={() => ganttRef.current?.change_view_mode('Week')} className="px-3 py-1 bg-dark-bg border border-border text-xs rounded hover:bg-border text-white">Week</button>
          <button onClick={() => ganttRef.current?.change_view_mode('Month')} className="px-3 py-1 bg-primary text-white text-xs rounded">Month</button>
        </div>
      </div>

      <div className="glass-card rounded-xl border border-border p-4 overflow-x-auto">
        <style dangerouslySetInnerHTML={{__html: `
          .gantt .grid-header { fill: #13132A; }
          .gantt .grid-row { fill: #0D0D1A; }
          .gantt .grid-row:nth-child(even) { fill: #13132A; }
          .gantt .tick { stroke: #2A2A4A; }
          .gantt .bar { fill: #6C63FF; }
          .gantt .bar-completed .bar { fill: #10B981; }
          .gantt .bar-planning .bar { fill: #00D4FF; }
          .gantt .bar-hold .bar { fill: #FFB020; }
          .gantt .bar-progress { fill: rgba(255,255,255,0.3); }
          .gantt .bar-label { fill: #fff; font-size: 12px; font-weight: 500; }
          .gantt-container { overflow: visible !important; }
        `}} />
        <div ref={containerRef} className="w-full min-h-[400px]"></div>
      </div>
    </div>
  );
};

export default Timeline;
