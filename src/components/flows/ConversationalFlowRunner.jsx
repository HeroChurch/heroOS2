import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { 
  Send, 
  Bot, 
  User, 
  CheckCircle, 
  Star, 
  Upload, 
  Calendar,
  Clock,
  Mail,
  Phone,
  Hash,
  Globe,
  Lock,
  MessageSquare,
  FileText,
  ChevronDown
} from 'lucide-react';
import { getBrandingStyles } from '@/utils/brandingUtils';

// Avatar component that supports custom images and presets
const ConversationAvatar = ({ avatar, avatarStyle = {}, name, isUser = false }) => {
  const size = avatarStyle.size === 'small' ? 32 : avatarStyle.size === 'large' ? 48 : avatarStyle.size === 'xl' ? 56 : 40;
  const className = `w-8 h-8 flex items-center justify-center flex-shrink-0 overflow-hidden ${
    avatarStyle.shape === 'square' ? 'rounded-none' : 
    avatarStyle.shape === 'rounded' ? 'rounded-lg' : 'rounded-full'
  }`;
  
  const style = {
    width: `${size}px`,
    height: `${size}px`,
    border: avatarStyle.borderWidth ? `${avatarStyle.borderWidth}px solid ${avatarStyle.borderColor || '#3B82F6'}` : undefined,
    backgroundColor: isUser ? (avatarStyle.fallbackColor || '#6B7280') : '#3B82F6'
  };

  // For user avatars, always show fallback
  if (isUser) {
    return (
      <div className={className} style={style}>
        <User className="w-4 h-4 text-white" />
      </div>
    );
  }

  // For assistant avatars, check for custom image or preset
  if (avatar?.type === 'custom' && avatar.customUrl) {
    return (
      <div className={className} style={style}>
        <img 
          src={avatar.customUrl} 
          alt={name || 'Assistant'}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }
  
  if (avatar?.type === 'preset' && avatar.value) {
    // Map preset values to avatar URLs - using DiceBear API for consistent avatars
    const presetUrls = {
      'friendly-guide': 'https://api.dicebear.com/7.x/personas/svg?seed=guide&backgroundColor=3B82F6',
      'pastor-guide': 'https://api.dicebear.com/7.x/personas/svg?seed=pastor&backgroundColor=059669',
      'volunteer-coordinator': 'https://api.dicebear.com/7.x/personas/svg?seed=volunteer&backgroundColor=D97706',
      'youth-leader': 'https://api.dicebear.com/7.x/personas/svg?seed=youth&backgroundColor=7C3AED',
      'family-minister': 'https://api.dicebear.com/7.x/personas/svg?seed=family&backgroundColor=16A34A',
      'senior-pastor': 'https://api.dicebear.com/7.x/personas/svg?seed=senior&backgroundColor=1E40AF',
      'welcome-team': 'https://api.dicebear.com/7.x/personas/svg?seed=welcome&backgroundColor=EA580C',
      'church-assistant': 'https://api.dicebear.com/7.x/personas/svg?seed=assistant&backgroundColor=A21CAF'
    };
    
    const avatarUrl = presetUrls[avatar.value] || presetUrls['friendly-guide'];
    
    return (
      <div className={className} style={style}>
        <img 
          src={avatarUrl} 
          alt={name || 'Assistant'}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }
  
  // Fallback to Bot icon
  return (
    <div className={className} style={style}>
      <Bot className="w-4 h-4 text-white" />
    </div>
  );
};

// Typing indicator component
const TypingIndicator = ({ branding }) => {
  const brandingStyles = getBrandingStyles(branding || {});
  
  return (
    <div className="flex items-center space-x-2 px-4 py-3 bg-gray-100 rounded-2xl max-w-xs animate-pulse">
      <Bot className="w-4 h-4 text-gray-500" />
      <div className="flex space-x-1">
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
      </div>
    </div>
  );
};

// Message bubble component
const MessageBubble = ({ message, isUser, isTyping, branding, conversationSettings, children }) => {
  const brandingStyles = getBrandingStyles(branding || {});
  
  if (isTyping) {
    return (
      <div className="flex justify-start items-end space-x-2 mb-4">
        <TypingIndicator branding={branding} />
      </div>
    );
  }

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} items-end space-x-2 mb-4 animate-fade-in-up`}>
      {!isUser && (
        <ConversationAvatar 
          avatar={conversationSettings?.avatar}
          avatarStyle={conversationSettings?.avatarStyle}
          name="Assistant"
          isUser={false}
        />
      )}
      
      <div 
        className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
          isUser 
            ? 'bg-blue-500 text-white rounded-br-md' 
            : 'bg-gray-100 text-gray-800 rounded-bl-md'
        }`}
        style={isUser ? {
          backgroundColor: branding?.buttonStyle?.backgroundColor || branding?.accentColor || '#3B82F6'
        } : {}}
      >
        {children || (
          <p className="text-sm leading-relaxed" style={{ fontFamily: brandingStyles.fontFamily }}>
            {message}
          </p>
        )}
      </div>

      {isUser && (
        <ConversationAvatar 
          avatar={null}
          avatarStyle={conversationSettings?.avatarStyle}
          name="User"
          isUser={true}
        />
      )}
    </div>
  );
};

// Conversational field renderer
const ConversationalFieldRenderer = ({ field, value, onChange, branding, onSubmit }) => {
  const [inputValue, setInputValue] = useState(value || '');
  const [selectedOptions, setSelectedOptions] = useState(
    Array.isArray(value) ? value : (value ? value.split(',') : [])
  );
  const brandingStyles = getBrandingStyles(branding || {});

  const getFieldIcon = (inputType) => {
    switch (inputType) {
      case 'email': return <Mail className="w-4 h-4" />;
      case 'phone': case 'tel': return <Phone className="w-4 h-4" />;
      case 'number': return <Hash className="w-4 h-4" />;
      case 'url': return <Globe className="w-4 h-4" />;
      case 'password': return <Lock className="w-4 h-4" />;
      case 'date': return <Calendar className="w-4 h-4" />;
      case 'time': case 'datetime-local': return <Clock className="w-4 h-4" />;
      case 'textarea': return <MessageSquare className="w-4 h-4" />;
      case 'file': return <Upload className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const handleSubmit = (submittedValue = inputValue) => {
    onChange(submittedValue);
    onSubmit();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && field.inputType !== 'textarea') {
      e.preventDefault();
      handleSubmit();
    }
  };

  const inputStyle = {
    fontFamily: brandingStyles.fontFamily,
    borderColor: branding?.accentColor || '#E2E8F0',
    borderRadius: brandingStyles.inputStyles?.borderRadius || '6px'
  };

  const buttonStyle = {
    backgroundColor: branding?.buttonStyle?.backgroundColor || branding?.accentColor || '#3B82F6',
    color: branding?.buttonStyle?.textColor || '#FFFFFF',
    borderRadius: brandingStyles.buttonRadius,
    fontFamily: brandingStyles.fontFamily
  };

  switch (field.inputType || field.type || 'text') {
    case 'textarea':
      return (
        <div className="space-y-3">
          <div className="relative">
            <div className="absolute left-3 top-3 text-gray-400">
              {getFieldIcon(field.inputType)}
            </div>
            <Textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                  handleSubmit();
                }
              }}
              placeholder={field.placeholder || `Enter your ${field.label.toLowerCase()}...`}
              className="pl-10 min-h-[100px] transition-all duration-200 focus:ring-2"
              style={inputStyle}
              rows={3}
            />
          </div>
          <div className="flex justify-between items-center text-xs text-gray-500">
            <span>Press Ctrl+Enter to submit</span>
            <span>{inputValue.length} characters</span>
          </div>
          <Button
            onClick={() => handleSubmit()}
            disabled={field.required && !inputValue.trim()}
            style={buttonStyle}
            size="sm"
            className="w-full transition-all duration-200 hover:opacity-90"
          >
            <Send className="w-4 h-4 mr-2" />
            Continue
          </Button>
        </div>
      );

    case 'choice':
    case 'select':
      const options = field.options || [];
      return (
        <div className="space-y-3">
          <div className="grid gap-2 max-h-60 overflow-y-auto">
            {options.map((option, index) => {
              const optValue = typeof option === 'string' ? option : option.value;
              const optLabel = typeof option === 'string' ? option : option.label;
              
              return (
                <button
                  key={index}
                  onClick={() => handleSubmit(optValue)}
                  className="p-3 text-left rounded-lg border border-gray-200 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={{
                    fontFamily: brandingStyles.fontFamily,
                    borderColor: inputValue === optValue ? (branding?.accentColor || '#3B82F6') : '#E2E8F0'
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{optLabel}</span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      );

    case 'multi-choice':
    case 'checkbox':
      const multiOptions = field.options || [];
      return (
        <div className="space-y-3">
          <div className="grid gap-2 max-h-60 overflow-y-auto">
            {multiOptions.map((option, index) => {
              const optValue = typeof option === 'string' ? option : option.value;
              const optLabel = typeof option === 'string' ? option : option.label;
              const isChecked = selectedOptions.includes(optValue);
              
              return (
                <button
                  key={index}
                  onClick={() => {
                    const newSelected = isChecked
                      ? selectedOptions.filter(v => v !== optValue)
                      : [...selectedOptions, optValue];
                    setSelectedOptions(newSelected);
                  }}
                  className={`p-3 text-left rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isChecked 
                      ? 'bg-blue-50 border-blue-300' 
                      : 'border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                  }`}
                  style={{
                    fontFamily: brandingStyles.fontFamily
                  }}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                      isChecked ? 'bg-blue-500 border-blue-500' : 'border-gray-300'
                    }`}>
                      {isChecked && <CheckCircle className="w-3 h-3 text-white" />}
                    </div>
                    <span className="text-sm font-medium">{optLabel}</span>
                  </div>
                </button>
              );
            })}
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">
              {selectedOptions.length} selected
            </span>
            <Button
              onClick={() => handleSubmit(selectedOptions.join(','))}
              disabled={field.required && selectedOptions.length === 0}
              style={buttonStyle}
              size="sm"
              className="transition-all duration-200 hover:opacity-90"
            >
              <Send className="w-4 h-4 mr-2" />
              Continue
            </Button>
          </div>
        </div>
      );

    case 'rating':
      const rating = parseInt(inputValue) || 0;
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-center space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => {
                  setInputValue(star.toString());
                  setTimeout(() => handleSubmit(star.toString()), 500);
                }}
                className={`text-3xl transition-all duration-200 hover:scale-110 ${
                  star <= rating ? 'text-yellow-400' : 'text-gray-300'
                } hover:text-yellow-400`}
              >
                <Star className="w-8 h-8 fill-current" />
              </button>
            ))}
          </div>
          <div className="text-center">
            <Badge variant="outline" className="text-sm">
              {rating > 0 ? `${rating}/5` : 'Tap to rate'}
            </Badge>
          </div>
        </div>
      );

    case 'file':
    case 'file_upload':
      return (
        <div className="space-y-3">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <Input
              type="file"
              onChange={(e) => {
                const file = e.target.files[0];
                const fileName = file ? file.name : '';
                setInputValue(fileName);
                if (fileName) {
                  setTimeout(() => handleSubmit(fileName), 500);
                }
              }}
              className="hidden"
              id={`file-${field.id}`}
            />
            <Label 
              htmlFor={`file-${field.id}`} 
              className="cursor-pointer text-sm text-gray-600 hover:text-gray-800"
              style={{ fontFamily: brandingStyles.fontFamily }}
            >
              {inputValue ? `Selected: ${inputValue}` : 'Click to upload file'}
            </Label>
          </div>
        </div>
      );

    // Standard input fields
    default:
      const inputType = field.inputType === 'phone' ? 'tel' : field.inputType || field.type || 'text';
      return (
        <div className="space-y-3">
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              {getFieldIcon(field.inputType)}
            </div>
            <Input
              type={inputType}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={field.placeholder || `Enter your ${field.label.toLowerCase()}...`}
              className="pl-10 transition-all duration-200 focus:ring-2"
              style={inputStyle}
              autoFocus
            />
          </div>
          <Button
            onClick={() => handleSubmit()}
            disabled={field.required && !inputValue.trim()}
            style={buttonStyle}
            size="sm"
            className="w-full transition-all duration-200 hover:opacity-90"
          >
            <Send className="w-4 h-4 mr-2" />
            Continue
          </Button>
        </div>
      );
  }
};

// Main conversational flow runner component
export default function ConversationalFlowRunner({ flow, client, conversationSettings, isPreview = false }) {
  const [conversation, setConversation] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [formData, setFormData] = useState({});
  const [isTyping, setIsTyping] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const messagesEndRef = useRef(null);

  const branding = flow.branding || {};
  const brandingStyles = getBrandingStyles(branding);

  // Flatten all fields from all steps
  const allFields = flow.steps.flatMap(step => step.fields || []);
  const totalQuestions = allFields.length;
  const progress = (currentQuestionIndex / totalQuestions) * 100;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    // Initialize with welcome message
    if (conversation.length === 0) {
      setTimeout(() => {
        setConversation([{
          id: 'welcome',
          type: 'assistant',
          message: `Hi! I'm here to help you with ${flow.name}. ${flow.description || 'Let\'s get started with a few questions.'} Ready?`,
          timestamp: new Date()
        }]);
        
        setTimeout(() => {
          askNextQuestion();
        }, 2000);
      }, 1000);
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [conversation]);

  const askNextQuestion = () => {
    if (currentQuestionIndex >= allFields.length) {
      handleCompletion();
      return;
    }

    setIsTyping(true);
    
    setTimeout(() => {
      const field = allFields[currentQuestionIndex];
      const questionText = getQuestionText(field);
      
      setConversation(prev => [
        ...prev,
        {
          id: `question-${currentQuestionIndex}`,
          type: 'assistant',
          message: questionText,
          field: field,
          timestamp: new Date()
        }
      ]);
      
      setIsTyping(false);
    }, 1000 + Math.random() * 1000); // Randomize typing delay
  };

  const getQuestionText = (field) => {
    const requiredText = field.required ? ' (required)' : ' (optional)';
    
    switch (field.inputType || field.type) {
      case 'textarea':
        return `${field.label}${requiredText}. Please provide as much detail as you'd like.`;
      case 'choice':
      case 'select':
        return `${field.label}${requiredText}. Please choose one of the following options:`;
      case 'multi-choice':
      case 'checkbox':
        return `${field.label}${requiredText}. You can select multiple options:`;
      case 'rating':
        return `${field.label}${requiredText}. Please rate from 1 to 5 stars:`;
      case 'file':
        return `${field.label}${requiredText}. Please upload a file:`;
      case 'email':
        return `${field.label}${requiredText}. Please enter your email address:`;
      case 'phone':
        return `${field.label}${requiredText}. Please enter your phone number:`;
      case 'date':
        return `${field.label}${requiredText}. Please select a date:`;
      case 'number':
        return `${field.label}${requiredText}. Please enter a number:`;
      default:
        return `${field.label}${requiredText}:`;
    }
  };

  const handleAnswer = (fieldId, value) => {
    const field = allFields[currentQuestionIndex];
    
    // Validate answer
    const error = validateField(field, value);
    if (error) {
      setFieldErrors({ [fieldId]: error });
      toast.error(error);
      return;
    }

    // Clear any previous errors
    setFieldErrors({});

    // Store answer in form data
    setFormData(prev => ({ ...prev, [fieldId]: value }));

    // Add user response to conversation
    const userResponse = formatUserResponse(field, value);
    setConversation(prev => [
      ...prev,
      {
        id: `answer-${currentQuestionIndex}`,
        type: 'user',
        message: userResponse,
        timestamp: new Date()
      }
    ]);

    // Move to next question
    setCurrentQuestionIndex(prev => prev + 1);
    
    setTimeout(() => {
      askNextQuestion();
    }, 1500);
  };

  const validateField = (field, value) => {
    if (field.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
      return `${field.label} is required`;
    }

    if (value && field.inputType === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        return 'Please enter a valid email address';
      }
    }

    if (value && field.inputType === 'phone') {
      const phoneRegex = /^[\d\s\-\(\)\+]+$/;
      if (!phoneRegex.test(value)) {
        return 'Please enter a valid phone number';
      }
    }

    return null;
  };

  const formatUserResponse = (field, value) => {
    if (!value) return 'No response';

    switch (field.inputType || field.type) {
      case 'multi-choice':
      case 'checkbox':
        const values = value.split(',').filter(Boolean);
        return values.length > 1 ? values.join(', ') : values[0] || 'None selected';
      case 'rating':
        return `${value}/5 stars`;
      case 'file':
        return `Uploaded: ${value}`;
      case 'choice':
      case 'select':
        return value;
      default:
        return value;
    }
  };

  const handleCompletion = () => {
    setIsTyping(true);
    
    setTimeout(() => {
      setConversation(prev => [
        ...prev,
        {
          id: 'completion',
          type: 'assistant',
          message: `Thank you for completing ${flow.name}! We've received all your information and will be in touch soon. Have a wonderful day! 🎉`,
          timestamp: new Date()
        }
      ]);
      
      setIsTyping(false);
      setIsCompleted(true);
      toast.success('Form completed successfully!');
    }, 1500);
  };

  const currentField = allFields[currentQuestionIndex];
  const showInput = currentField && !isCompleted;

  return (
    <div className="h-[600px] flex flex-col bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Progress bar */}
      <div className="p-4 bg-gray-50 border-b">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-600">Progress</span>
          <span className="text-sm text-gray-500">
            {Math.min(currentQuestionIndex, totalQuestions)} of {totalQuestions}
          </span>
        </div>
        <Progress 
          value={progress} 
          className="w-full h-2"
          style={{
            backgroundColor: '#E2E8F0'
          }}
        />
      </div>

      {/* Conversation area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {conversation.map((message) => (
          <MessageBubble
            key={message.id}
            message={message.message}
            isUser={message.type === 'user'}
            branding={branding}
            conversationSettings={conversationSettings}
          />
        ))}

        {isTyping && <MessageBubble isTyping branding={branding} conversationSettings={conversationSettings} />}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      {showInput && (
        <div className="p-4 bg-gray-50 border-t">
          <ConversationalFieldRenderer
            field={currentField}
            value={formData[currentField.id] || ''}
            onChange={(value) => handleAnswer(currentField.id, value)}
            branding={branding}
            onSubmit={() => {}}
          />
        </div>
      )}
    </div>
  );
}