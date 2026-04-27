// c:\Users\hp\Desktop\S2creation\frontend\src\pages\admin\ProjectDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, Plus, CheckCircle, Clock, CheckSquare, ListTodo, MoreVertical, Edit2, Trash2 } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/formatters';
import FileUpload from '../../components/shared/FileUpload';

const ProjectDetail = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [modules, setModules] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('modules'); // modules, files, settings

  const fetchProjectData = async () => {
    try {
      const [projRes, modRes, fileRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/projects/${id}/modules`),
        api.get(`/files/${id}`)
      ]);
      
      if (projRes.data.success) setProject(projRes.data.data);
      if (modRes.data.success) {
        // Fetch tasks for each module
        const modulesData = modRes.data.data;
        const modulesWithTasks = await Promise.all(modulesData.map(async (mod) => {
          const taskRes = await api.get(`/modules/${mod._id}/tasks`);
          return { ...mod, tasks: taskRes.data.success ? taskRes.data.data : [] };
        }));
        setModules(modulesWithTasks);
      }
      if (fileRes.data.success) setFiles(fileRes.data.data);
    } catch (error) {
      toast.error('Failed to load project details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectData();
  }, [id]);

  const handleFileUpload = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('projectId', id);

    try {
      const res = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        toast.success('File uploaded successfully');
        setFiles([res.data.data, ...files]);
      }
    } catch (error) {
      toast.error('File upload failed');
    }
  };

  const handleDeleteFile = async (fileId) => {
    if (!window.confirm('Delete this file?')) return;
    try {
      await api.delete(`/files/${fileId}`);
      toast.success('File deleted');
      setFiles(files.filter(f => f._id !== fileId));
    } catch (error) {
      toast.error('Failed to delete file');
    }
  };

  const toggleTaskStatus = async (task) => {
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    try {
      await api.put(`/tasks/${task._id}`, { status: newStatus });
      // Re-fetch to update module progress
      fetchProjectData();
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  if (loading) {
    return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div></div>;
  }

  if (!project) return <div className="text-white">Project not found.</div>;

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <div className="flex items-center text-sm text-text-muted">
        <Link to="/admin/projects" className="hover:text-white transition-colors">Projects</Link>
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
          <div className="flex items-center gap-6 text-sm">
            <div>
              <p className="text-text-muted mb-1">Client</p>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-border flex items-center justify-center text-xs font-bold">
                  {project.clientId?.name?.charAt(0)}
                </div>
                <span className="text-white font-medium">{project.clientId?.name}</span>
              </div>
            </div>
            <div>
              <p className="text-text-muted mb-1">Deadline</p>
              <p className="text-white font-medium">{project.deadline ? formatDate(project.deadline) : 'Not set'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        <button onClick={() => setActiveTab('modules')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'modules' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-white'}`}>
          Modules & Tasks
        </button>
        <button onClick={() => setActiveTab('files')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'files' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-white'}`}>
          Files ({files.length})
        </button>
      </div>

      {/* Content */}
      <div className="py-4">
        {activeTab === 'modules' && (
          <div className="space-y-6">
            <div className="flex justify-end">
              <button className="flex items-center gap-2 text-sm text-primary hover:text-primary-hover transition-colors font-medium">
                <Plus size={16} /> Add Module
              </button>
            </div>

            {modules.length === 0 ? (
              <div className="text-center py-12 glass-card rounded-xl border border-border border-dashed text-text-muted">
                No modules created yet. Start by creating a module to break down the project.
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
                    {mod.tasks.length === 0 ? (
                      <p className="p-4 text-sm text-text-muted text-center">No tasks in this module. Add a task to start tracking progress.</p>
                    ) : (
                      <ul className="divide-y divide-border">
                        {mod.tasks.map(task => (
                          <li key={task._id} className="p-4 flex items-start gap-3 hover:bg-white/5 transition-colors">
                            <button 
                              onClick={() => toggleTaskStatus(task)}
                              className={`mt-0.5 flex-shrink-0 transition-colors ${task.status === 'done' ? 'text-primary' : 'text-text-muted hover:text-white'}`}
                            >
                              {task.status === 'done' ? <CheckSquare size={18} /> : <div className="w-[18px] h-[18px] border-2 border-current rounded-[3px]"></div>}
                            </button>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-medium transition-all ${task.status === 'done' ? 'text-text-muted line-through' : 'text-text-light'}`}>
                                {task.title}
                              </p>
                              {task.description && <p className="text-xs text-text-muted mt-1">{task.description}</p>}
                            </div>
                            {task.dueDate && (
                              <div className="flex items-center gap-1 text-xs text-text-muted flex-shrink-0">
                                <Clock size={12} />
                                <span>{formatDate(task.dueDate)}</span>
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="p-3 bg-dark-bg/30 border-t border-border">
                      <button className="text-xs font-medium text-text-muted hover:text-white flex items-center gap-1 transition-colors pl-8">
                        <Plus size={14} /> Add Task
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'files' && (
          <div className="space-y-6">
            <FileUpload onUpload={handleFileUpload} />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {files.map(file => (
                <div key={file._id} className="glass-card rounded-xl p-4 border border-border group relative flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 text-primary flex items-center justify-center mb-3">
                    <span className="text-xs font-bold uppercase">{file.fileType.split('/')[1] || 'FILE'}</span>
                  </div>
                  <p className="text-sm font-medium text-white line-clamp-1 w-full" title={file.originalName}>{file.originalName}</p>
                  <p className="text-xs text-text-muted mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB • {formatDate(file.createdAt)}</p>
                  
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleDeleteFile(file._id)} className="p-1.5 bg-red-500/20 text-red-400 rounded hover:bg-red-500 hover:text-white transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <a href={file.cloudinaryUrl} target="_blank" rel="noopener noreferrer" className="mt-3 text-xs text-primary hover:underline">Download</a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectDetail;
