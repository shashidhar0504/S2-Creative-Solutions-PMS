// c:\Users\hp\Desktop\S2creation\frontend\src\pages\client\Messages.jsx
import React, { useContext } from 'react';
import ChatWindow from '../../components/shared/ChatWindow';
import { AuthContext } from '../../context/AuthContext';

const Messages = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6">
      {/* Sidebar with Team Members */}
      <div className="w-80 glass-card rounded-xl border border-border flex flex-col hidden md:flex">
        <div className="p-4 border-b border-border bg-card-bg/80 backdrop-blur-md">
          <h3 className="font-semibold text-white">Your Team</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">
              S
            </div>
            <div>
              <p className="text-sm font-semibold text-white">S2 Support Team</p>
              <p className="text-xs text-text-muted">Available</p>
            </div>
          </div>
          <p className="text-xs text-text-muted px-2 italic">
            Any message sent here will be received by our admin team (Shashidhar & Samruddhi). They will reply to you as soon as possible.
          </p>
        </div>
      </div>

      {/* Main Chat Area */}
      <ChatWindow 
        conversationId={`chat-${user._id}`} // Client chats with admin using their own ID as room base
        receiverId={null} // Backend can broadcast to admins if receiver is null, or it just goes to the room
        contactName="S2 Creative Solutions Support"
      />
    </div>
  );
};

export default Messages;
