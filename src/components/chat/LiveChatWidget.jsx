import React, { useState, useEffect, useRef } from 'react';
import { LiveStreamChat } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Send, 
  Heart, 
  MessageCircle, 
  Users,
  Settings,
  Flag,
  Shield,
  Eye
} from 'lucide-react';
import { format } from 'date-fns';

export default function LiveChatWidget({ 
  session, 
  config, 
  isAdmin = false, 
  isPreview = false 
}) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [participantName, setParticipantName] = useState('');
  const [participantEmail, setParticipantEmail] = useState('');
  const [isJoined, setIsJoined] = useState(false);
  const [messageType, setMessageType] = useState('chat');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isPreview) {
      setMessages([
        {
          id: '1',
          participant_name: 'Sarah M.',
          message: 'Great message today! Thank you Pastor!',
          message_type: 'chat',
          is_staff: false,
          is_approved: true,
          created_date: new Date().toISOString()
        },
        {
          id: '2',
          participant_name: 'Church Staff',
          message: 'Welcome everyone to our Sunday service! 🙏',
          message_type: 'announcement',
          is_staff: true,
          is_approved: true,
          created_date: new Date().toISOString()
        },
        {
          id: '3',
          participant_name: 'John D.',
          message: 'Please pray for my family during this difficult time.',
          message_type: 'prayer_request',
          is_staff: false,
          is_approved: true,
          created_date: new Date().toISOString()
        },
        {
          id: '4',
          participant_name: 'Anonymous',
          message: 'This message is pending approval...',
          message_type: 'chat',
          is_staff: false,
          is_approved: false,
          created_date: new Date().toISOString()
        }
      ]);
      setIsJoined(true);
      return;
    }

    if (session) {
      loadMessages();
      // Set up real-time updates (would need WebSocket in production)
      const interval = setInterval(loadMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [session, isPreview]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadMessages = async () => {
    try {
      const chatMessages = await LiveStreamChat.filter({ 
        stream_id: session.id,
        is_approved: true
      });
      setMessages(chatMessages.sort((a, b) => new Date(a.created_date) - new Date(b.created_date)));
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleJoinChat = (e) => {
    e.preventDefault();
    if (!participantName.trim()) return;
    setIsJoined(true);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || isPreview || isSubmitting) return;

    setIsSubmitting(true);
    try {
      // First, moderate the message
      const moderationResponse = await fetch('/api/functions/moderateMessage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token') || 'public'}`
        },
        body: JSON.stringify({
          message: newMessage,
          clientId: session.client_id,
          streamId: session.id
        })
      });

      const moderation = await moderationResponse.json();
      
      if (moderation.action === 'reject') {
        alert('Your message was blocked due to inappropriate content. Please keep the chat respectful.');
        setIsSubmitting(false);
        return;
      }

      const messageData = {
        client_id: session.client_id,
        stream_id: session.id,
        participant_name: participantName,
        participant_email: participantEmail,
        message: moderation.filtered_message || newMessage,
        message_type: messageType,
        is_staff: isAdmin,
        is_approved: moderation.approved,
        timestamp: new Date().toISOString()
      };

      await LiveStreamChat.create(messageData);
      setNewMessage('');
      
      if (!moderation.approved) {
        alert('Your message has been submitted for review and will appear once approved.');
      }
      
      loadMessages();
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('Failed to send message. Please try again.');
    }
    setIsSubmitting(false);
  };

  const getMessageStyle = (msg) => {
    if (!msg.is_approved && isAdmin) return 'bg-yellow-50 border-yellow-200 opacity-75';
    if (msg.is_staff) return 'bg-purple-50 border-purple-200';
    if (msg.message_type === 'prayer_request') return 'bg-green-50 border-green-200';
    if (msg.message_type === 'announcement') return 'bg-blue-50 border-blue-200';
    return 'bg-slate-50 border-slate-200';
  };

  const getMessageIcon = (msg) => {
    if (!msg.is_approved && isAdmin) return <Shield className="w-4 h-4 text-yellow-600" />;
    if (msg.message_type === 'prayer_request') return <Heart className="w-4 h-4 text-green-600" />;
    if (msg.message_type === 'announcement') return <MessageCircle className="w-4 h-4 text-blue-600" />;
    return null;
  };

  const handleApproveMessage = async (messageId) => {
    try {
      await LiveStreamChat.update(messageId, { is_approved: true });
      loadMessages();
    } catch (error) {
      console.error('Failed to approve message:', error);
    }
  };

  if (!isJoined && !isPreview) {
    return (
      <div className="w-full max-w-md mx-auto p-6 bg-white rounded-lg border" style={{ borderColor: config.primary_color }}>
        <div className="text-center mb-4">
          <MessageCircle className="w-12 h-12 mx-auto mb-2" style={{ color: config.primary_color }} />
          <h3 className="text-lg font-semibold">Join the Chat</h3>
          <p className="text-sm text-slate-600 mt-1">{config.welcome_message}</p>
        </div>
        
        <form onSubmit={handleJoinChat} className="space-y-4">
          <div>
            <Input
              placeholder="Your name *"
              value={participantName}
              onChange={(e) => setParticipantName(e.target.value)}
              required
            />
          </div>
          {config.require_email && (
            <div>
              <Input
                type="email"
                placeholder="Email (optional)"
                value={participantEmail}
                onChange={(e) => setParticipantEmail(e.target.value)}
              />
            </div>
          )}
          <Button 
            type="submit" 
            className="w-full"
            style={{ backgroundColor: config.primary_color }}
          >
            Join Chat
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-lg border overflow-hidden" style={{ borderColor: config.primary_color }}>
      {/* Header */}
      <div className="p-3 border-b flex justify-between items-center" style={{ backgroundColor: config.primary_color }}>
        <div className="text-white">
          <div className="font-semibold">{session?.title || 'Live Chat'}</div>
          {config.show_participant_count && (
            <div className="text-xs opacity-90 flex items-center gap-1">
              <Users className="w-3 h-3" />
              {session?.participant_count || 0} participants
            </div>
          )}
        </div>
        {isAdmin && (
          <div className="flex items-center gap-2">
            {isPreview && (
              <Badge className="bg-white/20 text-white text-xs">
                <Eye className="w-3 h-3 mr-1" />
                Preview
              </Badge>
            )}
            <Button variant="ghost" size="sm" className="text-white">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="h-96 overflow-y-auto p-3 space-y-3" style={{ backgroundColor: config.background_color }}>
        {messages.map((msg) => (
          <div key={msg.id} className={`p-3 rounded-lg border ${getMessageStyle(msg)}`}>
            <div className="flex justify-between items-start mb-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm" style={{ color: msg.is_staff ? config.staff_color : config.text_color }}>
                  {msg.participant_name}
                  {msg.is_staff && <Badge className="ml-1 text-xs bg-purple-100 text-purple-800">Staff</Badge>}
                </span>
                {getMessageIcon(msg)}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">
                  {format(new Date(msg.created_date), 'h:mm a')}
                </span>
                {!msg.is_approved && isAdmin && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-green-600 hover:text-green-700 h-6 px-2"
                    onClick={() => handleApproveMessage(msg.id)}
                  >
                    Approve
                  </Button>
                )}
              </div>
            </div>
            <p className="text-sm" style={{ color: config.text_color }}>
              {msg.message}
            </p>
            {msg.message_type === 'prayer_request' && (
              <div className="mt-2">
                <Button variant="ghost" size="sm" className="text-green-600 hover:text-green-700 p-0">
                  <Heart className="w-3 h-3 mr-1" />
                  Pray for this
                </Button>
              </div>
            )}
            {!msg.is_approved && isAdmin && (
              <div className="mt-2 text-xs text-yellow-600 bg-yellow-100 px-2 py-1 rounded">
                Pending approval
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      {!isPreview && (
        <form onSubmit={handleSendMessage} className="p-3 border-t bg-white">
          <div className="flex gap-2 mb-2">
            <select 
              value={messageType}
              onChange={(e) => setMessageType(e.target.value)}
              className="text-xs border rounded px-2 py-1"
            >
              <option value="chat">💬 Chat</option>
              <option value="prayer_request">🙏 Prayer</option>
              {isAdmin && <option value="announcement">📢 Announcement</option>}
            </select>
          </div>
          <div className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={
                messageType === 'prayer_request' 
                  ? 'Share a prayer request...' 
                  : 'Type a message...'
              }
              maxLength={config.max_message_length}
              className="flex-1"
              disabled={isSubmitting}
            />
            <Button 
              type="submit" 
              size="sm"
              style={{ backgroundColor: config.primary_color }}
              disabled={isSubmitting}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <div className="text-xs text-slate-500 mt-1 flex justify-between">
            <span>{newMessage.length}/{config.max_message_length}</span>
            {isSubmitting && <span>Sending...</span>}
          </div>
        </form>
      )}
    </div>
  );
}