import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Message, Conversation } from '../types';
import { io, Socket } from 'socket.io-client';
import { Send, Image, MoreVertical, ChevronLeft, Loader2, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const Chat: React.FC = () => {
  const { user, token } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeChat, setActiveChat] = useState<{ adId: number, userId: number } | null>(null);
  
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const adIdParam = searchParams.get('adId');
  const userIdParam = searchParams.get('userId');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    // Initialize Socket
    socketRef.current = io();
    socketRef.current.emit('join', user.id);

    socketRef.current.on('newMessage', (msg: Message) => {
      if (activeChat && msg.ad_id === activeChat.adId && (msg.sender_id === activeChat.userId || msg.receiver_id === activeChat.userId)) {
        setMessages(prev => [...prev, msg]);
      }
      // Refresh conversations list
      fetchConversations();
    });

    fetchConversations();

    return () => {
      socketRef.current?.disconnect();
    };
  }, [user]);

  useEffect(() => {
    if (adIdParam && userIdParam) {
      const adId = parseInt(adIdParam);
      const userId = parseInt(userIdParam);
      setActiveChat({ adId, userId });
      fetchMessages(adId, userId);
    }
  }, [adIdParam, userIdParam]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/chat/conversations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setConversations(data);
    } catch (err) {
      console.error('Error fetching conversations:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (adId: number, otherUserId: number) => {
    try {
      const res = await fetch(`/api/chat/messages/${adId}/${otherUserId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setMessages(data);
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat || !user) return;

    const messageData = {
      sender_id: user.id,
      receiver_id: activeChat.userId,
      ad_id: activeChat.adId,
      content: newMessage,
      created_at: new Date().toISOString()
    };

    socketRef.current?.emit('sendMessage', messageData);
    setNewMessage('');
  };

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 h-[calc(100vh-128px)]">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 h-full flex overflow-hidden">
        
        {/* Sidebar: Conversations */}
        <div className={`w-full md:w-80 border-r border-gray-100 flex flex-col ${activeChat ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-[#001F3F]">Mensagens</h2>
          </div>
          <div className="flex-grow overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-gray-300" /></div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">Nenhuma conversa ainda.</div>
            ) : (
              conversations.map((conv, idx) => (
                <button
                  key={idx}
                  onClick={() => navigate(`/chat?adId=${conv.ad_id}&userId=${conv.other_user_id}`)}
                  className={`w-full p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors border-b border-gray-50 ${activeChat?.adId === conv.ad_id && activeChat?.userId === conv.other_user_id ? 'bg-orange-50' : ''}`}
                >
                  <div className="w-12 h-12 bg-[#001F3F] text-white rounded-2xl flex items-center justify-center font-bold">
                    {conv.other_user_name[0]}
                  </div>
                  <div className="text-left overflow-hidden">
                    <p className="font-bold text-gray-900 truncate">{conv.other_user_name}</p>
                    <p className="text-xs text-gray-500 truncate">{conv.ad_title}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`flex-grow flex flex-col ${!activeChat ? 'hidden md:flex' : 'flex'}`}>
          {activeChat ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button onClick={() => navigate('/chat')} className="md:hidden text-gray-500">
                    <ChevronLeft />
                  </button>
                  <div className="w-10 h-10 bg-orange-100 text-[#FF851B] rounded-xl flex items-center justify-center font-bold">
                    {conversations.find(c => c.other_user_id === activeChat.userId)?.other_user_name[0] || '?'}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">
                      {conversations.find(c => c.other_user_id === activeChat.userId)?.other_user_name || 'Vendedor'}
                    </p>
                    <p className="text-xs text-[#FF851B] font-medium">Online</p>
                  </div>
                </div>
                <button className="text-gray-400 hover:text-gray-600">
                  <MoreVertical />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-grow overflow-y-auto p-6 space-y-4 bg-gray-50/50">
                {messages.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`flex ${msg.sender_id === user.id ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[80%] p-4 rounded-2xl shadow-sm ${msg.sender_id === user.id ? 'bg-[#001F3F] text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none'}`}>
                      <p className="text-sm">{msg.content}</p>
                      <p className={`text-[10px] mt-1 ${msg.sender_id === user.id ? 'text-white/60' : 'text-gray-400'}`}>
                        {format(new Date(msg.created_at), 'HH:mm', { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-100 flex items-center gap-4">
                <button type="button" className="text-gray-400 hover:text-[#FF851B]">
                  <Image className="w-6 h-6" />
                </button>
                <input 
                  type="text" 
                  placeholder="Escreva sua mensagem..."
                  className="flex-grow bg-gray-100 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-[#FF851B] outline-none"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button 
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="bg-[#FF851B] text-white p-3 rounded-xl hover:bg-[#e67616] transition-all disabled:opacity-50"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center text-gray-400 p-8 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <MessageSquare className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-gray-600 mb-2">Suas Conversas</h3>
              <p className="max-w-xs">Selecione uma conversa ao lado para começar a negociar.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;
