// c:\Users\hp\Desktop\S2creation\frontend\src\pages\admin\Files.jsx
import React, { useState, useEffect } from 'react';
import { Search, FolderOpen } from 'lucide-react';
import api from '../../services/api';
import Table from '../../components/shared/Table';
import { formatDate } from '../../utils/formatters';

const Files = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjectsAndFiles = async () => {
      try {
        const res = await api.get('/projects');
        if (res.data.success) {
          // Fetch files count for each project
          const projData = res.data.data;
          const projectsWithFiles = await Promise.all(projData.map(async (p) => {
            const fRes = await api.get(`/files/${p._id}`);
            return { ...p, fileCount: fRes.data.success ? fRes.data.data.length : 0 };
          }));
          setProjects(projectsWithFiles);
        }
      } catch (error) {
        console.error('Error fetching data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjectsAndFiles();
  }, []);

  const columns = [
    {
      header: 'Project Name',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-primary/20 text-primary flex items-center justify-center">
            <FolderOpen size={16} />
          </div>
          <span className="font-medium text-white">{row.title}</span>
        </div>
      )
    },
    { header: 'Client', render: (row) => row.clientId?.name || 'Unknown' },
    { header: 'Total Files', render: (row) => <span className="px-2 py-1 bg-dark-bg rounded text-sm">{row.fileCount}</span> },
    { header: 'Status', render: (row) => row.status.toUpperCase() },
    {
      header: 'Actions',
      render: (row) => (
        <a href={`/admin/projects/${row._id}`} className="text-primary hover:underline text-sm font-medium">View Files</a>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">File Management</h1>
      </div>

      <div className="glass-card rounded-xl border border-border p-4">
        {loading ? (
          <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
        ) : (
          <Table columns={columns} data={projects} emptyMessage="No projects found." />
        )}
      </div>
    </div>
  );
};

export default Files;
