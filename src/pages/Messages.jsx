import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, Send, Image, Smile, MoreHorizontal, Phone, Video,
  Check, CheckCheck, ArrowLeft, Paperclip, Gift, MapPin
} from "lucide-react";
import axiosInstance from "../axios.js";

export default function Messages() {
  const navigate = useNavigate();
  const { userId } = useParams();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef(null);

  const bgColors = { primary: 'var(--bg-primary)', secondary: 'var(--bg-secondary)', card: 'var(--bg-card)', text: 'var(--text-primary)', muted: 'var(--text-secondary)', border: 'var(--border)', accent: 'var(--accent-primary)', accentBlue: 'var(--accent-secondary)' };

  // Fetch conversations from backend or localStorage
  useEffect(() => {
    const fetchConversations = async () => {
      // First, always load from localStorage for immediate display
      const stored = localStorage.getItem('conversations');
      const localConversations = stored ? JSON.parse(stored) : [];
      
      try {
        const response = await axiosInstance.get('/api/conversations', {
          withCredentials: true
        });
        // Merge backend data with localStorage data
        const backendConversations = response.data || [];
        const merged = [...backendConversations];
        // Add any local conversations that don't exist in backend
        localConversations.forEach(local => {
          if (!merged.find(c => c._id === local._id)) {
            merged.push(local);
          }
        });
        setConversations(merged);
        // Update localStorage with merged data
        localStorage.setItem('conversations', JSON.stringify(merged));
      } catch (error) {
        console.log('Backend not available, using localStorage');
        // Fallback to localStorage
        setConversations(localConversations);
      } finally {
        setLoading(false);
      }
    };
    
    fetchConversations();
  }, [userId]);

  // Fetch messages when conversation is selected
  useEffect(() => {
    const fetchMessages = async () => {
      if (selectedConversation?._id) {
        // Try to fetch from backend
        try {
          const response = await axiosInstance.get(`/api/conversations/${selectedConversation._id}/messages`, {
            withCredentials: true
          });
          setMessages(response.data.messages || response.data || []);
        } catch (error) {
          console.log('Backend not available, using localStorage');
          // Fallback to localStorage
          const stored = localStorage.getItem(`messages_${selectedConversation._id}`);
          setMessages(stored ? JSON.parse(stored) : []);
        }
      }
    };
    
    fetchMessages();
    
    // Scroll to bottom
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }, [selectedConversation]);

  // Handle userId parameter - open conversation with that user
  useEffect(() => {
    const fetchUserAndCreateConversation = async () => {
      if (userId) {
        try {
          // Fetch user profile
          const userResponse = await axiosInstance.get(`/api/users/${userId}/profile`, {
            withCredentials: true
          });
          const userData = userResponse.data.user || userResponse.data;
          
          // Create conversation with actual user data
          const mockConv = {
            _id: userId,
            user: {
              _id: userData._id || userId,
              username: userData.username || 'User',
              displayName: userData.displayName || userData.username || 'User',
              avatar: userData.avatar || null,
              online: false
            },
            lastMessage: null,
            updatedAt: new Date().toISOString()
          };
          setSelectedConversation(mockConv);
          
          // Save conversation to localStorage
          const stored = localStorage.getItem('conversations');
          const conversations = stored ? JSON.parse(stored) : [];
          const exists = conversations.find(c => c._id === userId);
          if (!exists) {
            const updated = [mockConv, ...conversations];
            localStorage.setItem('conversations', JSON.stringify(updated));
            // Also update state immediately
            setConversations(prev => [mockConv, ...prev.filter(c => c._id !== userId)]);
          } else {
            // Update existing conversation with fresh data
            const updated = conversations.map(c => c._id === userId ? mockConv : c);
            localStorage.setItem('conversations', JSON.stringify(updated));
            setConversations(updated);
          }
        } catch (error) {
          console.error('Failed to fetch user:', error);
          // Fallback to mock data
          const mockConv = {
            _id: userId,
            user: { _id: userId, username: 'User', displayName: 'User', avatar: null, online: false },
            lastMessage: null,
            updatedAt: new Date().toISOString()
          };
          setSelectedConversation(mockConv);
          // Also add/update in conversations list
          const stored = localStorage.getItem('conversations');
          const conversations = stored ? JSON.parse(stored) : [];
          const exists = conversations.find(c => c._id === userId);
          if (!exists) {
            const updated = [mockConv, ...conversations];
            localStorage.setItem('conversations', JSON.stringify(updated));
            setConversations(prev => [mockConv, ...prev.filter(c => c._id !== userId)]);
          }
        }
      }
    };
    
    fetchUserAndCreateConversation();
  }, [userId]);

  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "now";
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    const messageContent = newMessage;
    setNewMessage("");

    // Create message object
    const newMsg = {
      id: Date.now(),
      senderId: "me",
      content: messageContent,
      timestamp: new Date().toISOString(),
      status: "sent"
    };

    // Try to send to backend
    try {
      await axiosInstance.post(
        `/api/conversations/${selectedConversation._id}/messages`,
        { content: messageContent },
        { withCredentials: true }
      );
    } catch (error) {
      console.log('Backend not available, using localStorage only');
    }

    // Add message to state and localStorage
    setMessages((prev) => {
      const updated = [...prev, newMsg];
      localStorage.setItem(`messages_${selectedConversation._id}`, JSON.stringify(updated));
      return updated;
    });

    // Update conversation's lastMessage in state and localStorage
    setConversations(prev => {
      const updated = prev.map(conv => 
        conv._id === selectedConversation._id 
          ? { ...conv, lastMessage: messageContent, timestamp: newMsg.timestamp }
          : conv
      );
      localStorage.setItem('conversations', JSON.stringify(updated));
      return updated;
    });

    // Scroll to bottom
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "sent":
        return <Check className="w-3 h-3" style={{ color: bgColors.muted }} />;
      case "delivered":
        return <CheckCheck className="w-3 h-3" style={{ color: bgColors.muted }} />;
      case "read":
        return <CheckCheck className="w-3 h-3" style={{ color: bgColors.accent }} />;
      default:
        return null;
    }
  };

  const filteredConversations = (Array.isArray(conversations) ? conversations : [])
    .sort((a, b) => {
      const dateA = new Date(a.timestamp || a.updatedAt || 0);
      const dateB = new Date(b.timestamp || b.updatedAt || 0);
      return dateB - dateA;
    })
    .filter(c => 
      // Show all conversations in the list
      (
        (c.user?.displayName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.user?.username || '').toLowerCase().includes(searchQuery.toLowerCase())
      )
    );

  return (
    <div 
      className="min-h-screen flex"
      style={{ backgroundColor: bgColors.primary }}
    >
      {/* Conversations List */}
      <div 
        className={`w-80 border-r flex flex-col ${!selectedConversation ? 'hidden md:flex' : ''}`}
        style={{ 
          borderColor: bgColors.border,
          backgroundColor: bgColors.secondary
        }}
      >
        {/* Header */}
        <div 
          className="p-4 border-b"
          style={{ borderColor: bgColors.border }}
        >
          <h1 className="text-xl font-display font-bold" style={{ color: bgColors.text }}>Messages</h1>
          
          {/* Search */}
          <div className="relative mt-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: bgColors.muted }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-9 pr-3 py-2 rounded-xl text-sm"
              style={{ 
                backgroundColor: bgColors.secondary,
                color: bgColors.text,
                border: `1px solid ${bgColors.border}`
              }}
            />
          </div>
        </div>

        {/* Conversations */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.length > 0 ? filteredConversations.map((conversation, index) => (
            <motion.div
              key={conversation._id || conversation.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => setSelectedConversation(conversation)}
              className={`p-3 cursor-pointer transition-colors ${
                selectedConversation?.id === conversation.id || selectedConversation?._id === conversation._id ? 'bg-[var(--bg-secondary)]' : 'hover:bg-[var(--bg-secondary)]'
              }`}
              style={{ borderColor: bgColors.border }}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={conversation.user?.avatar || '/placeholder-avatar.svg'}
                    alt={conversation.user?.displayName || 'User'}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  {conversation.user?.online && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2" style={{ borderColor: 'var(--bg-secondary)' }} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold truncate" style={{ color: bgColors.text }}>{conversation.user?.displayName || 'Unknown User'}</p>
                    <span className="text-xs" style={{ color: bgColors.muted }}>{formatTime(conversation.timestamp || conversation.updatedAt)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm truncate" style={{ color: bgColors.muted }}>{conversation.lastMessage || 'No messages yet'}</p>
                    {conversation.unread > 0 && (
                      <span className="bg-[var(--accent-primary)] text-[var(--accent-foreground)] text-xs font-bold px-2 py-0.5 rounded-full">
                        {conversation.unread}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )) : (
            <div className="flex flex-col items-center justify-center h-full py-12">
              <Send className="w-12 h-12 mb-4" style={{ color: bgColors.muted }} />
              <p style={{ color: bgColors.muted }}>No messages for now</p>
            </div>
          )}
        </div>
      </div>

      {/* Chat Window */}
      {selectedConversation ? (
        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div 
            className="p-4 border-b flex items-center justify-between"
            style={{ 
              borderColor: bgColors.border,
              backgroundColor: bgColors.primary
            }}
          >
            <div className="flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setSelectedConversation(null)}
                className="md:hidden p-2 rounded-full hover:bg-[var(--bg-secondary)]"
              >
                <ArrowLeft className="w-5 h-5" style={{ color: bgColors.text }} />
              </motion.button>
              <img
                src={selectedConversation?.user?.avatar || '/placeholder-avatar.svg'}
                alt={selectedConversation?.user?.displayName || 'User'}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <p className="font-semibold" style={{ color: bgColors.text }}>{selectedConversation?.user?.displayName || 'User'}</p>
                <p className="text-xs" style={{ color: bgColors.muted }}>
                  {selectedConversation?.user?.online ? 'Online' : 'Offline'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-2 rounded-full hover:bg-[var(--bg-secondary)]">
                <Phone className="w-5 h-5" style={{ color: bgColors.text }} />
              </motion.button>
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-2 rounded-full hover:bg-[var(--bg-secondary)]">
                <Video className="w-5 h-5" style={{ color: bgColors.text }} />
              </motion.button>
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-2 rounded-full hover:bg-[var(--bg-secondary)]">
                <MoreHorizontal className="w-5 h-5" style={{ color: bgColors.text }} />
              </motion.button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message, index) => {
              const isMe = message.senderId === "me";
              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[70%] ${isMe ? 'order-2' : 'order-1'}`}>
                    <div 
                      className={`px-4 py-2 rounded-2xl ${
                        isMe 
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-foreground)] rounded-br-md'
                          : 'bg-[var(--bg-secondary)] text-[var(--text-primary)] rounded-bl-md'
                      }`}
                    >
                      <p>{message.content}</p>
                    </div>
                    <div className={`flex items-center gap-1 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <span className="text-xs" style={{ color: bgColors.muted }}>
                        {formatTime(message.timestamp)}
                      </span>
                      {isMe && getStatusIcon(message.status)}
                    </div>
                  </div>
                </motion.div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div 
            className="p-4 border-t"
            style={{ borderColor: bgColors.border }}
          >
            <div className="flex items-center gap-2">
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-2 rounded-full hover:bg-[var(--bg-secondary)]">
                <Paperclip className="w-5 h-5" style={{ color: bgColors.muted }} />
              </motion.button>
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-2 rounded-full hover:bg-[var(--bg-secondary)]">
                <Image className="w-5 h-5" style={{ color: bgColors.muted }} />
              </motion.button>
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-2 rounded-full hover:bg-[var(--bg-secondary)]">
                <Gift className="w-5 h-5" style={{ color: bgColors.muted }} />
              </motion.button>
              
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2 rounded-full"
                style={{ 
                  backgroundColor: bgColors.secondary,
                  color: bgColors.text,
                  border: `1px solid ${bgColors.border}`
                }}
              />
              
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-2 rounded-full hover:bg-[var(--bg-secondary)]">
                <Smile className="w-5 h-5" style={{ color: bgColors.muted }} />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
                className={`p-3 rounded-full transition-colors ${
                  newMessage.trim() 
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-foreground)]'
                    : 'bg-[var(--bg-secondary)]'
                }`}
              >
                <Send className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="w-20 h-20 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center mx-auto mb-4">
              <Send className="w-10 h-10" style={{ color: bgColors.muted }} />
            </div>
            <h2 className="text-xl font-bold mb-2" style={{ color: bgColors.text }}>Select a conversation</h2>
            <p style={{ color: bgColors.muted }}>Choose a conversation from the list to start messaging</p>
          </div>
        </div>
      )}
    </div>
  );
}
