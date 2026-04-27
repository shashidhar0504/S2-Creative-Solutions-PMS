// c:\Users\hp\Desktop\S2creation\frontend\src\components\shared\ChatWindow.jsx
import React, { useState, useEffect, useRef, useContext } from 'react';
import { Send, Loader2, Image as ImageIcon } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { SocketContext } from '../../context/SocketContext';
import api from '../../services/api';
import { formatRelativeTime } from '../../utils/formatters';

const ChatWindow = ({ conversationId, receiverId, contactName }) => {
  const { user } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (!conversationId) return;

    const fetchMessages = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/messages/${conversationId}`);
        if (res.data.success) {
          setMessages(res.data.data);
        }
      } catch (error) {
        console.error('Error fetching messages', error);
      } finally {
        setLoading(false);
        scrollToBottom();
      }
    };

    fetchMessages();

    if (socket) {
      socket.emit('join_room', conversationId);

      socket.on('message_received', (message) => {
        setMessages((prev) => [...prev, message]);
        scrollToBottom();
      });

      socket.on('user_typing', (data) => {
        if (data.userId !== user._id) {
          setOtherUserTyping(data.isTyping);
        }
      });
    }

    return () => {
      if (socket) {
        socket.off('message_received');
        socket.off('user_typing');
      }
    };
  }, [conversationId, socket, user._id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);

    if (socket) {
      if (!isTyping) {
        setIsTyping(true);
        socket.emit('typing', { roomId: conversationId, userId: user._id, isTyping: true });
      }

      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
        socket.emit('typing', { roomId: conversationId, userId: user._id, isTyping: false });
      }, 2000);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      const payload = {
        conversationId,
        receiverId,
        content: newMessage,
      };

      const res = await api.post('/messages', payload);
      if (res.data.success) {
        const sentMessage = res.data.data;
        setMessages((prev) => [...prev, sentMessage]);
        setNewMessage('');
        scrollToBottom();
        
        if (socket) {
          socket.emit('send_message', { 
            roomId: conversationId, 
            message: sentMessage,
            receiverId 
          });
          socket.emit('typing', { roomId: conversationId, userId: user._id, isTyping: false });
          setIsTyping(false);
          clearTimeout(typingTimeoutRef.current);
        }
      }
    } catch (error) {
      console.error('Error sending message', error);
    } finally {
      setSending(false);
    }
  };

  if (!conversationId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-text-muted glass-card rounded-xl border border-border">
        <MessageSquare size={48} className="mb-4 opacity-50" />
        <p>Select a conversation to start messaging</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col glass-card rounded-xl border border-border overflow-hidden h-full max-h-[80vh]">
      {/* Header */}
      <div className="p-4 border-b border-border bg-card-bg/80 backdrop-blur-md flex items-center justify-between z-10">
        <div>
          <h3 className="font-semibold text-white">{contactName || 'Chat'}</h3>
          {otherUserTyping && <p className="text-xs text-primary animate-pulse">Typing...</p>}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-text-muted">
            <p>No messages yet. Say hi!</p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isMe = msg.senderId._id === user._id;
            return (
              <div key={msg._id || index} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                  isMe ? 'bg-primary text-white rounded-br-none' : 'bg-border text-text-light rounded-bl-none'
                }`}>
                  <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                  <p className={`text-[10px] mt-1 ${isMe ? 'text-primary-200 opacity-70 text-right' : 'text-text-muted'}`}>
                    {formatRelativeTime(msg.createdAt)}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-card-bg border-t border-border">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          {/* Future implementation: Attachment button */}
          {/* <button type="button" className="p-2 text-text-muted hover:text-primary transition-colors">
            <ImageIcon size={20} />
          </button> */}
          
          <input
            type="text"
            value={newMessage}
            onChange={handleTyping}
            placeholder="Type your message..."
            className="flex-1 bg-dark-bg border border-border rounded-lg px-4 py-2 text-white placeholder-text-muted focus:outline-none focus:border-primary transition-colors"
          />
          
          <button
            type="submit"
            disabled={!newMessage.trim() || sending}
            className="p-2 bg-primary text-white rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {sending ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;
