// c:\Users\hp\Desktop\S2creation\frontend\src\pages\client\Projects.jsx
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { formatDate } from '../../utils/formatters';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/projects');
        if (res.data.success) {
          setProjects(res.data.data);
        }
      } catch (error) {
        console.error('Failed to fetch projects', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const getStatusColor = (status) => {
    switch(status) {
      case 'active': return 'bg-primary/20 text-primary border-primary/30';
      case 'completed': return 'bg-green-500/20 text-green-500 border-green-500/30';
      case 'on-hold': return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
      default: return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white mb-6">My Projects</h1>

      {loading ? (
        <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div></div>
      ) : projects.length === 0 ? (
        <div className="glass-card rounded-xl border border-border p-12 text-center text-text-muted">
          You don't have any projects assigned yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map(project => (
            <div 
              key={project._id} 
              className="glass-card rounded-xl border border-border overflow-hidden flex flex-col glass-card-hover cursor-pointer"
              onClick={() => navigate(`/client/projects/${project._id}`)}
            >
              <div className="p-6 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getStatusColor(project.status)} uppercase tracking-wider`}>
                    {project.status.replace('-', ' ')}
                  </span>
                  {project.deadline && (
                    <span className="text-xs text-text-muted bg-dark-bg/50 px-2 py-1 rounded">
                      Due: {formatDate(project.deadline)}
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">{project.title}</h3>
                <p className="text-sm text-text-muted line-clamp-3 mb-4">{project.description}</p>
                
                <div className="mt-auto pt-4 border-t border-border flex justify-between items-center">
                  <span className="text-xs text-text-muted">Started: {formatDate(project.startDate || project.createdAt)}</span>
                  <span className="text-sm font-medium text-primary hover:underline">View Details</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Projects;
