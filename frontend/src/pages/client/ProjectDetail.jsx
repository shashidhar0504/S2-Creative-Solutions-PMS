// c:\Users\hp\Desktop\S2creation\frontend\src\pages\client\ProjectDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, CheckCircle, Clock, CheckSquare, Download } from 'lucide-react';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';

const ProjectDetail = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [modules, setModules] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('modules'); // modules, files, timeline

  useEffect(() => {
    const fetchProjectData = async () => {
      try {
        const [projRes, modRes, fileRes] = await Promise.all([
          api.get(`/projects/${id}`),
          api.get(`/projects/${id}/modules`),
          api.get(`/files/${id}`)
        ]);
        
        if (projRes.data.success) setProject(projRes.data.data);
        if (modRes.data.success) {
          const modulesData = modRes.data.data;
          const modulesWithTasks = await Promise.all(modulesData.map(async (mod) => {
            const taskRes = await api.get(`/modules/${mod._id}/tasks`);
            return { ...mod, tasks: taskRes.data.success ? taskRes.data.data : [] };
          }));
          setModules(modulesWithTasks);
        }
        if (fileRes.data.success) setFiles(fileRes.data.data);
      } catch (error) {
        console.error('Failed to load project details');
      } finally {
        setLoading(false);
      }
    };
    fetchProjectData();
  }, [id]);

  if (loading) return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div></div>;
  if (!project) return <div className="text-white">Project not found.</div>;

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <div className="flex items-center text-sm text-text-muted">
        <Link to="/client/projects" className="hover:text-white transition-colors">My Projects</Link>
        <ChevronRight size={14} className="mx-2" />
        <span className="text-primary">{project.title}</span>
      </div>

      {/* Header */}
      <div className="glass-card p-6 rounded-xl border border-border">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-white">{project.title}</h1>
              <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${project.status === 'active' ? 'bg-primary/20 text-primary border-primary/30' : 'bg-border text-text-light'}`}>
                {project.status.toUpperCase()}
              </span>
            </div>
            <p className="text-text-muted max-w-3xl">{project.description}</p>
          </div>
          <div className="text-right">
            <p className="text-text-muted mb-1 text-sm">Deadline</p>
            <p className="text-white font-medium">{project.deadline ? formatDate(project.deadline) : 'Not set'}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        <button onClick={() => setActiveTab('modules')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'modules' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-white'}`}>
          Progress Tracking
        </button>
        <button onClick={() => setActiveTab('files')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'files' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-white'}`}>
          Project Files ({files.length})
        </button>
        <button onClick={() => setActiveTab('requirements')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'requirements' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-white'}`}>
          Requirements Update
        </button>
      </div>

      {/* Content */}
      <div className="py-4">
        {activeTab === 'modules' && (
          <div className="space-y-6">
            {modules.length === 0 ? (
              <div className="text-center py-12 glass-card rounded-xl border border-border border-dashed text-text-muted">
                Our team is currently setting up the roadmap for this project. Check back soon!
              </div>
            ) : (
              modules.map(mod => (
                <div key={mod._id} className="glass-card rounded-xl border border-border overflow-hidden">
                  <div className="p-4 bg-card-bg/80 border-b border-border flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        {mod.title}
                        {mod.status === 'completed' && <CheckCircle size={16} className="text-green-500" />}
                      </h3>
                      {mod.description && <p className="text-sm text-text-muted mt-1">{mod.description}</p>}
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-32">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-text-muted">Progress</span>
                          <span className="text-white font-medium">{mod.progressPercent}%</span>
                        </div>
                        <div className="w-full h-2 bg-dark-bg rounded-full overflow-hidden">
                          <div className="h-full bg-primary transition-all duration-500" style={{ width: `${mod.progressPercent}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-0">
                    {mod.tasks.length > 0 && (
                      <ul className="divide-y divide-border">
                        {mod.tasks.map(task => (
                          <li key={task._id} className="p-4 flex items-start gap-3">
                            <div className={`mt-0.5 flex-shrink-0 ${task.status === 'done' ? 'text-primary' : 'text-text-muted'}`}>
                              {task.status === 'done' ? <CheckSquare size={18} /> : <div className="w-[18px] h-[18px] border-2 border-current rounded-[3px]"></div>}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-medium ${task.status === 'done' ? 'text-text-muted line-through' : 'text-text-light'}`}>
                                {task.title}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'files' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {files.length === 0 ? (
              <div className="col-span-full text-center py-12 text-text-muted glass-card border border-border border-dashed rounded-xl">
                No files have been shared for this project yet.
              </div>
            ) : (
              files.map(file => (
                <div key={file._id} className="glass-card rounded-xl p-4 border border-border group relative flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 text-primary flex items-center justify-center mb-3">
                    <span className="text-xs font-bold uppercase">{file.fileType.split('/')[1] || 'FILE'}</span>
                  </div>
                  <p className="text-sm font-medium text-white line-clamp-1 w-full" title={file.originalName}>{file.originalName}</p>
                  <p className="text-xs text-text-muted mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                  
                  <a href={file.cloudinaryUrl} target="_blank" rel="noopener noreferrer" className="mt-4 px-3 py-1.5 bg-primary/10 text-primary border border-primary/20 rounded hover:bg-primary hover:text-white transition-colors text-xs font-medium flex items-center gap-1 w-full justify-center">
                    <Download size={14} /> Download
                  </a>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'requirements' && (
          <div className="glass-card p-6 rounded-xl border border-border">
            <h3 className="text-lg font-semibold text-white mb-4">Submit New Requirements or Changes</h3>
            <p className="text-sm text-text-muted mb-6">Need to add a feature or change a requirement? Describe it below and our team will review it.</p>
            
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); alert('Requirements submitted! Our team will review this shortly.'); e.target.reset(); }}>
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Subject</label>
                <input type="text" required className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Description</label>
                <textarea required rows="4" className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none"></textarea>
              </div>
              <button type="submit" className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-hover transition-colors font-medium">Submit Request</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectDetail;
