import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { 
  MessageSquare, 
  Send, 
  Bot, 
  User as UserIcon, 
  Minimize2, 
  Maximize2,
  X,
  Loader2,
  Sparkles
} from 'lucide-react';
import { agentSDK } from '@/agents';
import { toast } from 'sonner';
import ConversationAvatar from '../flows/ConversationAvatar';

const GeneralChatbot = ({ 
  agentType = 'general_assistant',
  title = 'Church Assistant',
  description = 'Ask me anything about our church, services, and events',
  avatar = { type: 'preset', value: 'friendly-guide' },
  buttonText = 'Chat with Us',
  buttonVariant = 'default',
  minimized = false,
  embedded = false,
  className = '',
  onClose,
  style = {}
}) => {
  const [isOpen, setIsOpen] = useState(!minimized);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversation, setConversation] = useState(null);
  const messagesEndRef = useRef(null);

  // Initialize conversation when chat opens
  useEffect(() => {
    if (isOpen && !conversation) {
      const newConversation = agentSDK.createConversation({
        agent_name: agentType,
        client_id: 'demo_client_123' // In production, this would be passed as a prop from the church's configuration
      });
      setConversation(newConversation);
      
      // Add welcome message
      const welcomeMessage = {
        role: 'assistant',
        content: getWelcomeMessage(),
        timestamp: new Date().toISOString()
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, agentType, conversation]);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getWelcomeMessage = () => {
    switch (agentType) {
      case 'visitor_follow_up':
        return "Hi! I'm here to help answer any questions about your recent visit to our church. How can I assist you today?";
      case 'pastoral_care_assistant':
        return "Hello, I'm here to provide pastoral care guidance and support. How may I help you today?";
      case 'sermon_idea_and_outline':
        return "Welcome! I'm here to help you develop sermon ideas and create detailed outlines. What topic or scripture are you working with?";
      case 'prayer_request_manager':
        return "Hi there! I'm here to help you organize and manage prayer requests. How can I assist you today?";
      case 'event_promotion_copywriter':
        return "Hello! I'm here to help create compelling promotional content for your church events. What event are you promoting?";
      default:
        return `Hello! I'm your ${title.toLowerCase()}. I can help you with questions about our church services, events, ministries, and more. How can I assist you today?`;
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading || !conversation) return;

    const userMessage = {
      role: 'user',
      content: inputMessage.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      // Add message to conversation and get AI response
      const updatedConversation = await agentSDK.addMessage(conversation, userMessage);
      setConversation(updatedConversation);
      
      // Get the latest assistant message
      const latestMessage = updatedConversation.messages[updatedConversation.messages.length - 1];
      if (latestMessage && latestMessage.role === 'assistant') {
        setMessages(prev => [...prev, latestMessage]);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message. Please try again.');
      
      // Add error message
      const errorMessage = {
        role: 'assistant',
        content: 'I apologize, but I encountered an error processing your message. Please try again or contact our church office for assistance.',
        timestamp: new Date().toISOString(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleToggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  const handleClose = () => {
    setIsOpen(false);
    onClose && onClose();
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // If embedded, render without the floating button
  if (embedded) {
    return (
      <Card className={`w-full max-w-md mx-auto ${className}`} style={style}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ConversationAvatar 
                avatar={avatar}
                name={title}
                isUser={false}
              />
              <div>
                <CardTitle className="text-base">{title}</CardTitle>
                <p className="text-xs text-slate-600">{description}</p>
              </div>
            </div>
            <Badge variant="outline" className="text-xs">
              <Sparkles className="w-3 h-3 mr-1" />
              AI
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {/* Messages Area */}
          <ScrollArea className="h-80 px-4">
            <div className="space-y-3 py-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.role === 'assistant' && (
                    <ConversationAvatar 
                      avatar={avatar}
                      name={title}
                      isUser={false}
                      size="sm"
                    />
                  )}
                  <div className={`max-w-[70%] ${message.role === 'user' ? 'order-first' : ''}`}>
                    <div
                      className={`px-3 py-2 rounded-lg text-sm ${
                        message.role === 'user'
                          ? 'bg-blue-600 text-white ml-auto'
                          : message.isError
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {message.content}
                    </div>
                    <p className="text-xs text-slate-500 mt-1 px-1">
                      {formatTime(message.timestamp)}
                    </p>
                  </div>
                  {message.role === 'user' && (
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <UserIcon className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3 justify-start">
                  <ConversationAvatar 
                    avatar={avatar}
                    name={title}
                    isUser={false}
                    size="sm"
                  />
                  <div className="bg-slate-100 px-3 py-2 rounded-lg">
                    <Loader2 className="w-4 h-4 animate-spin text-slate-600" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Input Area */}
          <div className="border-t p-4">
            <div className="flex gap-2">
              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                disabled={isLoading}
                className="flex-1"
              />
              <Button 
                onClick={handleSendMessage} 
                disabled={isLoading || !inputMessage.trim()}
                size="sm"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Floating chatbot implementation
  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!isOpen ? (
        <Button
          onClick={() => setIsOpen(true)}
          className="rounded-full h-14 w-14 shadow-lg"
          variant={buttonVariant}
          style={style}
        >
          <MessageSquare className="w-6 h-6" />
        </Button>
      ) : (
        <Card className={`w-80 shadow-xl ${isMinimized ? 'h-14' : 'h-96'} transition-all duration-200`}>
          {/* Header */}
          <CardHeader className="pb-3 cursor-pointer" onClick={handleToggleMinimize}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ConversationAvatar 
                  avatar={avatar}
                  name={title}
                  isUser={false}
                  size="sm"
                />
                <div>
                  <CardTitle className="text-sm">{title}</CardTitle>
                  {!isMinimized && (
                    <p className="text-xs text-slate-600">{description}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Badge variant="outline" className="text-xs">
                  <Sparkles className="w-3 h-3 mr-1" />
                  AI
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleMinimize();
                  }}
                >
                  {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClose();
                  }}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>

          {!isMinimized && (
            <CardContent className="p-0 h-full flex flex-col">
              {/* Messages Area */}
              <ScrollArea className="flex-1 px-4">
                <div className="space-y-3 py-4">
                  {messages.map((message, index) => (
                    <div
                      key={index}
                      className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {message.role === 'assistant' && (
                        <ConversationAvatar 
                          avatar={avatar}
                          name={title}
                          isUser={false}
                          size="sm"
                        />
                      )}
                      <div className={`max-w-[70%] ${message.role === 'user' ? 'order-first' : ''}`}>
                        <div
                          className={`px-3 py-2 rounded-lg text-sm ${
                            message.role === 'user'
                              ? 'bg-blue-600 text-white ml-auto'
                              : message.isError
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : 'bg-slate-100 text-slate-800'
                          }`}
                        >
                          {message.content}
                        </div>
                        <p className="text-xs text-slate-500 mt-1 px-1">
                          {formatTime(message.timestamp)}
                        </p>
                      </div>
                      {message.role === 'user' && (
                        <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                          <UserIcon className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex gap-3 justify-start">
                      <ConversationAvatar 
                        avatar={avatar}
                        name={title}
                        isUser={false}
                        size="sm"
                      />
                      <div className="bg-slate-100 px-3 py-2 rounded-lg">
                        <Loader2 className="w-4 h-4 animate-spin text-slate-600" />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              {/* Input Area */}
              <div className="border-t p-4">
                <div className="flex gap-2">
                  <Input
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message..."
                    disabled={isLoading}
                    className="flex-1"
                    size="sm"
                  />
                  <Button 
                    onClick={handleSendMessage} 
                    disabled={isLoading || !inputMessage.trim()}
                    size="sm"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          )}
        </Card>
      )}
    </div>
  );
};

export default GeneralChatbot;