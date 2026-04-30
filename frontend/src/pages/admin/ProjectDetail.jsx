// frontend/src/pages/admin/ProjectDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, Plus, CheckCircle, Clock, CheckSquare, Trash2, X, Loader } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/formatters';
import FileUpload from '../../components/shared/FileUpload';

// ── Modal Component ──────────────────────────────────────────────────────────
const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
    <div className="glass-card rounded-2xl border border-border w-full max-w-md p-6 shadow-2xl relative">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-white">{title}</h2>
        <button onClick={onClose} className="text-text-muted hover:text-white transition-colors"><X size={20} /></button>
      </div>
      {children}
    </div>
  </div>
);

// ── Priority Badge ───────────────────────────────────────────────────────────
const priorityColors = { low: 'text-green-400', medium: 'text-yellow-400', high: 'text-red-400' };

const ProjectDetail = () => {
  const { id } = useParams();
  const [project, setProject]   = useState(null);
  const [modules, setModules]   = useState([]);
  const [files, setFiles]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [activeTab, setActiveTab] = useState('modules');

  // Module modal state
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [moduleForm, setModuleForm] = useState({ title: '', description: '' });
  const [savingModule, setSavingModule] = useState(false);

  // Task modal state
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [activeModuleId, setActiveModuleId] = useState(null);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', priority: 'medium', dueDate: '' });
  const [savingTask, setSavingTask] = useState(false);

  const fetchProjectData = async () => {
    try {
      const [projRes, modRes, fileRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/projects/${id}/modules`),
        api.get(`/files/${id}`)
      ]);
      if (projRes.data.success) setProject(projRes.data.data);
      if (modRes.data.success) {
        const modulesWithTasks = await Promise.all(modRes.data.data.map(async (mod) => {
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

  useEffect(() => { fetchProjectData(); }, [id]);

  // ── Module Handlers ────────────────────────────────────────────────────────
  const openModuleModal = () => {
    setModuleForm({ title: '', description: '' });
    setShowModuleModal(true);
  };

  const handleCreateModule = async (e) => {
    e.preventDefault();
    if (!moduleForm.title.trim()) { toast.error('Module title is required'); return; }
    setSavingModule(true);
    try {
      const res = await api.post(`/projects/${id}/modules`, moduleForm);
      if (res.data.success) {
        toast.success('Module created!');
        setShowModuleModal(false);
        fetchProjectData();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create module');
    } finally {
      setSavingModule(false);
    }
  };

  const handleDeleteModule = async (moduleId) => {
    if (!window.confirm('Delete this module and all its tasks?')) return;
    try {
      await api.delete(`/modules/${moduleId}`);
      toast.success('Module deleted');
      fetchProjectData();
    } catch (error) {
      toast.error('Failed to delete module');
    }
  };

  // ── Task Handlers ──────────────────────────────────────────────────────────
  const openTaskModal = (moduleId) => {
    setActiveModuleId(moduleId);
    setTaskForm({ title: '', description: '', priority: 'medium', dueDate: '' });
    setShowTaskModal(true);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) { toast.error('Task title is required'); return; }
    setSavingTask(true);
    try {
      const res = await api.post(`/modules/${activeModuleId}/tasks`, taskForm);
      if (res.data.success) {
        toast.success('Task added!');
        setShowTaskModal(false);
        fetchProjectData();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create task');
    } finally {
      setSavingTask(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      toast.success('Task deleted');
      fetchProjectData();
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const toggleTaskStatus = async (task) => {
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    try {
      await api.put(`/tasks/${task._id}`, { status: newStatus });
      fetchProjectData();
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  // ── File Handlers ──────────────────────────────────────────────────────────
  const handleFileUpload = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('projectId', id);
    try {
      const res = await api.post('/files/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (res.data.success) { toast.success('File uploaded!'); setFiles([res.data.data, ...files]); }
    } catch (error) { toast.error('File upload failed'); }
  };

  const handleDeleteFile = async (fileId) => {
    if (!window.confirm('Delete this file?')) return;
    try {
      await api.delete(`/files/${fileId}`);
      toast.success('File deleted');
      setFiles(files.filter(f => f._id !== fileId));
    } catch (error) { toast.error('Failed to delete file'); }
  };

  if (loading) return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div></div>;
  if (!project)  return <div className="text-white">Project not found.</div>;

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
              <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${project.status === 'active' ? 'bg-primary/20 text-primary border-primary/30' : 'bg-border text-text-light border-border'}`}>
                {project.status?.toUpperCase()}
              </span>
            </div>
            <p className="text-text-muted max-w-3xl">{project.description}</p>
          </div>
          <div className="flex items-center gap-6 text-sm flex-shrink-0">
            <div>
              <p className="text-text-muted mb-1">Client</p>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-primary/30 text-primary flex items-center justify-center text-xs font-bold">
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
        {['modules', 'files'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 text-sm font-medium border-b-2 capitalize transition-colors ${activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-white'}`}>
            {tab === 'modules' ? 'Modules & Tasks' : `Files (${files.length})`}
          </button>
        ))}
      </div>

      {/* MODULES TAB */}
      {activeTab === 'modules' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={openModuleModal}
              className="flex items-center gap-2 text-sm bg-primary hover:bg-primary/80 text-white px-4 py-2 rounded-lg font-medium transition-colors">
              <Plus size={16} /> Add Module
            </button>
          </div>

          {modules.length === 0 ? (
            <div className="text-center py-16 glass-card rounded-xl border border-dashed border-border text-text-muted">
              <Plus size={32} className="mx-auto mb-3 opacity-40" />
              No modules yet. Click <strong className="text-white"> Add Module </strong> to get started.
            </div>
          ) : (
            modules.map(mod => (
              <div key={mod._id} className="glass-card rounded-xl border border-border overflow-hidden">
                {/* Module Header */}
                <div className="p-4 bg-card-bg/80 border-b border-border flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      {mod.title}
                      {mod.status === 'completed' && <CheckCircle size={16} className="text-green-500" />}
                    </h3>
                    {mod.description && <p className="text-sm text-text-muted mt-0.5 truncate">{mod.description}</p>}
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="w-32 hidden sm:block">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-text-muted">Progress</span>
                        <span className="text-white font-medium">{mod.progressPercent}%</span>
                      </div>
                      <div className="w-full h-2 bg-dark-bg rounded-full overflow-hidden">
                        <div className="h-full bg-primary transition-all duration-500" style={{ width: `${mod.progressPercent}%` }} />
                      </div>
                    </div>
                    <button onClick={() => handleDeleteModule(mod._id)}
                      className="p-1.5 text-text-muted hover:text-red-400 hover:bg-red-500/10 rounded transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Tasks */}
                <div>
                  {mod.tasks.length === 0 ? (
                    <p className="p-4 text-sm text-text-muted text-center">No tasks yet.</p>
                  ) : (
                    <ul className="divide-y divide-border">
                      {mod.tasks.map(task => (
                        <li key={task._id} className="p-4 flex items-start gap-3 hover:bg-white/5 transition-colors group">
                          <button onClick={() => toggleTaskStatus(task)}
                            className={`mt-0.5 flex-shrink-0 transition-colors ${task.status === 'done' ? 'text-primary' : 'text-text-muted hover:text-white'}`}>
                            {task.status === 'done'
                              ? <CheckSquare size={18} />
                              : <div className="w-[18px] h-[18px] border-2 border-current rounded-[3px]" />}
                          </button>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium ${task.status === 'done' ? 'text-text-muted line-through' : 'text-text-light'}`}>{task.title}</p>
                            {task.description && <p className="text-xs text-text-muted mt-0.5">{task.description}</p>}
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {task.priority && <span className={`text-xs font-medium ${priorityColors[task.priority]}`}>{task.priority}</span>}
                            {task.dueDate && (
                              <div className="flex items-center gap-1 text-xs text-text-muted">
                                <Clock size={12} /><span>{formatDate(task.dueDate)}</span>
                              </div>
                            )}
                            <button onClick={() => handleDeleteTask(task._id)}
                              className="opacity-0 group-hover:opacity-100 p-1 text-text-muted hover:text-red-400 transition-all">
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="p-3 bg-dark-bg/30 border-t border-border">
                    <button onClick={() => openTaskModal(mod._id)}
                      className="text-xs font-medium text-text-muted hover:text-primary flex items-center gap-1 transition-colors pl-7">
                      <Plus size={14} /> Add Task
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* FILES TAB */}
      {activeTab === 'files' && (
        <div className="space-y-6">
          <FileUpload onUpload={handleFileUpload} />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {files.map(file => (
              <div key={file._id} className="glass-card rounded-xl p-4 border border-border group relative flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-lg bg-primary/20 text-primary flex items-center justify-center mb-3">
                  <span className="text-xs font-bold uppercase">{file.fileType?.split('/')[1] || 'FILE'}</span>
                </div>
                <p className="text-sm font-medium text-white line-clamp-1 w-full" title={file.originalName}>{file.originalName}</p>
                <p className="text-xs text-text-muted mt-1">{(file.size / 1048576).toFixed(2)} MB • {formatDate(file.createdAt)}</p>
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

      {/* ── ADD MODULE MODAL ── */}
      {showModuleModal && (
        <Modal title="Add New Module" onClose={() => setShowModuleModal(false)}>
          <form onSubmit={handleCreateModule} className="space-y-4">
            <div>
              <label className="block text-sm text-text-muted mb-1.5">Module Title *</label>
              <input
                type="text"
                value={moduleForm.title}
                onChange={e => setModuleForm({ ...moduleForm, title: e.target.value })}
                placeholder="e.g. UI Design, Backend API..."
                className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2.5 text-white text-sm placeholder-text-muted focus:outline-none focus:border-primary transition-colors"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-sm text-text-muted mb-1.5">Description (optional)</label>
              <textarea
                value={moduleForm.description}
                onChange={e => setModuleForm({ ...moduleForm, description: e.target.value })}
                placeholder="Brief description of this module..."
                rows={3}
                className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2.5 text-white text-sm placeholder-text-muted focus:outline-none focus:border-primary transition-colors resize-none"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setShowModuleModal(false)}
                className="flex-1 py-2.5 rounded-lg border border-border text-text-muted hover:text-white hover:border-text-muted transition-colors text-sm">
                Cancel
              </button>
              <button type="submit" disabled={savingModule}
                className="flex-1 py-2.5 rounded-lg bg-primary hover:bg-primary/80 text-white font-medium text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
                {savingModule ? <><Loader size={15} className="animate-spin" /> Saving...</> : 'Create Module'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ── ADD TASK MODAL ── */}
      {showTaskModal && (
        <Modal title="Add New Task" onClose={() => setShowTaskModal(false)}>
          <form onSubmit={handleCreateTask} className="space-y-4">
            <div>
              <label className="block text-sm text-text-muted mb-1.5">Task Title *</label>
              <input
                type="text"
                value={taskForm.title}
                onChange={e => setTaskForm({ ...taskForm, title: e.target.value })}
                placeholder="e.g. Create wireframes..."
                className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2.5 text-white text-sm placeholder-text-muted focus:outline-none focus:border-primary transition-colors"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-sm text-text-muted mb-1.5">Description (optional)</label>
              <textarea
                value={taskForm.description}
                onChange={e => setTaskForm({ ...taskForm, description: e.target.value })}
                placeholder="Task details..."
                rows={2}
                className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2.5 text-white text-sm placeholder-text-muted focus:outline-none focus:border-primary transition-colors resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-text-muted mb-1.5">Priority</label>
                <select
                  value={taskForm.priority}
                  onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}
                  className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-primary transition-colors">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-text-muted mb-1.5">Due Date</label>
                <input
                  type="date"
                  value={taskForm.dueDate}
                  onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                  className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setShowTaskModal(false)}
                className="flex-1 py-2.5 rounded-lg border border-border text-text-muted hover:text-white hover:border-text-muted transition-colors text-sm">
                Cancel
              </button>
              <button type="submit" disabled={savingTask}
                className="flex-1 py-2.5 rounded-lg bg-primary hover:bg-primary/80 text-white font-medium text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
                {savingTask ? <><Loader size={15} className="animate-spin" /> Saving...</> : 'Add Task'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default ProjectDetail;
