// c:\Users\hp\Desktop\S2creation\frontend\src\pages\admin\Messages.jsx
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import ChatWindow from '../../components/shared/ChatWindow';

const Messages = () => {
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await api.get('/admin/clients');
        if (res.data.success) {
          setClients(res.data.data);
        }
      } catch (error) {
        console.error('Failed to fetch clients for messages', error);
      } finally {
        setLoading(false);
      }
    };
    fetchClients();
  }, []);

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6">
      {/* Sidebar with clients */}
      <div className="w-80 glass-card rounded-xl border border-border flex flex-col hidden md:flex">
        <div className="p-4 border-b border-border bg-card-bg/80 backdrop-blur-md">
          <h3 className="font-semibold text-white">Conversations</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {loading ? (
            <div className="flex justify-center p-4"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div></div>
          ) : clients.length === 0 ? (
            <p className="text-center text-text-muted text-sm p-4">No clients available.</p>
          ) : (
            <ul className="space-y-1">
              {clients.map(client => (
                <li key={client._id}>
                  <button
                    onClick={() => setSelectedClient(client)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left ${
                      selectedClient?._id === client._id ? 'bg-primary/20 border border-primary/30' : 'hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-border flex items-center justify-center font-bold text-white flex-shrink-0">
                      {client.avatar ? <img src={client.avatar} alt="" className="w-full h-full rounded-full object-cover" /> : client.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{client.name}</p>
                      <p className="text-xs text-text-muted truncate">{client.profile?.company || 'No Company'}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      {selectedClient ? (
        <ChatWindow 
          conversationId={`chat-${selectedClient._id}`} // Admin chats with client using client's ID as room base
          receiverId={selectedClient._id}
          contactName={`${selectedClient.name} (${selectedClient.profile?.company || 'Client'})`}
        />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-text-muted glass-card rounded-xl border border-border">
          <p>Select a client to start messaging</p>
        </div>
      )}
    </div>
  );
};

export default Messages;
