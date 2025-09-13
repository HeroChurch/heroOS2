import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { 
  MessageSquare, 
  User, 
  Bot, 
  Heart, 
  Smile,
  Zap,
  Shield,
  Clock,
  ChevronRight,
  Eye,
  Sparkles,
  Settings,
  RefreshCw
} from 'lucide-react';

// Message tone presets with characteristics
const MESSAGE_TONES = {
  friendly: {
    id: 'friendly',
    name: 'Friendly',
    description: 'Warm and welcoming, like a church greeter',
    icon: <Heart className="w-4 h-4" />,
    color: 'bg-pink-100 text-pink-700',
    characteristics: ['Warm greetings', 'Encouraging language', 'Personal touch'],
    examples: {
      greeting: "Hi there! I'm so excited to help you plan your visit to our church family.",
      continuePrompt: "I'd love to learn more about you!",
      completion: "Thank you! We can't wait to welcome you with open arms."
    }
  },
  professional: {
    id: 'professional',
    name: 'Professional',
    description: 'Polished and respectful, suitable for all ages',
    icon: <Shield className="w-4 h-4" />,
    color: 'bg-blue-100 text-blue-700',
    characteristics: ['Clear communication', 'Respectful tone', 'Structured approach'],
    examples: {
      greeting: "Welcome. I'm here to assist you with planning your visit to our church.",
      continuePrompt: "Please continue when you're ready.",
      completion: "Thank you for your information. We look forward to welcoming you."
    }
  },
  casual: {
    id: 'casual',
    name: 'Casual',
    description: 'Relaxed and approachable, great for younger audiences',
    icon: <Smile className="w-4 h-4" />,
    color: 'bg-green-100 text-green-700',
    characteristics: ['Conversational style', 'Relaxed language', 'Approachable tone'],
    examples: {
      greeting: "Hey! Welcome to our church. I'm here to help you plan an awesome visit!",
      continuePrompt: "Let's keep going - this is fun!",
      completion: "Awesome! Thanks for sharing. We're going to love having you!"
    }
  },
  formal: {
    id: 'formal',
    name: 'Formal',
    description: 'Traditional and reverent, appropriate for formal settings',
    icon: <Bot className="w-4 h-4" />,
    color: 'bg-purple-100 text-purple-700',
    characteristics: ['Traditional language', 'Reverent tone', 'Structured responses'],
    examples: {
      greeting: "Good day. I am pleased to assist you in planning your visit to our congregation.",
      continuePrompt: "Please proceed at your convenience.",
      completion: "We are honored by your interest and look forward to your visit."
    }
  }
};

// Assistant role presets
const ASSISTANT_ROLES = [
  { id: 'greeter', name: 'Church Greeter', description: 'First point of contact, warm and welcoming' },
  { id: 'pastor', name: 'Pastor', description: 'Pastoral presence, caring and wise' },
  { id: 'coordinator', name: 'Visitor Coordinator', description: 'Organized and helpful with logistics' },
  { id: 'volunteer', name: 'Volunteer', description: 'Enthusiastic community member' },
  { id: 'assistant', name: 'Church Assistant', description: 'Professional administrative support' },
  { id: 'guide', name: 'Visitor Guide', description: 'Knowledgeable about church programs and services' },
  { id: 'minister', name: 'Ministry Leader', description: 'Leader in specific ministry area' },
  { id: 'custom', name: 'Custom Role', description: 'Define your own role' }
];

// Message Template Component
const MessageTemplate = ({ label, value, onChange, placeholder, tone, maxLength = 200 }) => {
  const toneExamples = MESSAGE_TONES[tone]?.examples || {};
  const exampleKey = label.toLowerCase().includes('greeting') ? 'greeting' : 
                    label.toLowerCase().includes('continue') ? 'continuePrompt' : 
                    label.toLowerCase().includes('completion') ? 'completion' : null;
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">{label}</Label>
        <span className="text-xs text-gray-500">{value?.length || 0}/{maxLength}</span>
      </div>
      <Textarea
        value={value || ''}
        onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
        placeholder={placeholder}
        className="min-h-[80px] resize-none"
        maxLength={maxLength}
      />
      {exampleKey && toneExamples[exampleKey] && (
        <div className="flex items-start gap-2 p-2 bg-gray-50 rounded text-xs">
          <Sparkles className="w-3 h-3 text-blue-500 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium text-gray-700">Example for {MESSAGE_TONES[tone]?.name} tone:</p>
            <p className="text-gray-600 mt-1">"{toneExamples[exampleKey]}"</p>
          </div>
        </div>
      )}
    </div>
  );
};

// Tone Selector Component
const ToneSelector = ({ selectedTone, onToneChange }) => {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {Object.values(MESSAGE_TONES).map(tone => (
          <Card 
            key={tone.id}
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectedTone === tone.id ? 'ring-2 ring-blue-500' : ''
            }`}
            onClick={() => onToneChange(tone.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className={`p-1 rounded ${tone.color}`}>
                  {tone.icon}
                </div>
                <h4 className="font-semibold text-sm">{tone.name}</h4>
              </div>
              <p className="text-xs text-gray-600 mb-2">{tone.description}</p>
              <div className="flex flex-wrap gap-1">
                {tone.characteristics.slice(0, 2).map(char => (
                  <Badge key={char} variant="secondary" className="text-xs">
                    {char}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedTone && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold">Tone Preview</h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPreview(!showPreview)}
              >
                <Eye className="w-4 h-4 mr-1" />
                {showPreview ? 'Hide' : 'Show'} Examples
              </Button>
            </div>
            
            {showPreview && (
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-xs font-medium text-blue-700 mb-1">Greeting Example:</p>
                  <p className="text-sm text-blue-600">"{MESSAGE_TONES[selectedTone].examples.greeting}"</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-xs font-medium text-green-700 mb-1">Continue Prompt Example:</p>
                  <p className="text-sm text-green-600">"{MESSAGE_TONES[selectedTone].examples.continuePrompt}"</p>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                  <p className="text-xs font-medium text-purple-700 mb-1">Completion Example:</p>
                  <p className="text-sm text-purple-600">"{MESSAGE_TONES[selectedTone].examples.completion}"</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Assistant Identity Component
const AssistantIdentityConfig = ({ conversationSettings = {}, onSettingsChange }) => {
  const handleIdentityChange = (field, value) => {
    onSettingsChange({
      ...conversationSettings,
      [field]: value
    });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Assistant Name</Label>
        <Input
          value={conversationSettings.assistantName || ''}
          onChange={(e) => handleIdentityChange('assistantName', e.target.value)}
          placeholder="e.g., Sarah, Pastor John, Church Greeter"
          maxLength={50}
        />
        <p className="text-xs text-gray-500">
          The name visitors will see during conversation
        </p>
      </div>

      <div className="space-y-2">
        <Label>Assistant Role</Label>
        <Select 
          value={conversationSettings.assistantRole || 'greeter'}
          onValueChange={(value) => handleIdentityChange('assistantRole', value)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ASSISTANT_ROLES.map(role => (
              <SelectItem key={role.id} value={role.id}>
                <div>
                  <div className="font-medium">{role.name}</div>
                  <div className="text-xs text-gray-500">{role.description}</div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {conversationSettings.assistantRole === 'custom' && (
        <div className="space-y-2">
          <Label>Custom Role Title</Label>
          <Input
            value={conversationSettings.customRoleTitle || ''}
            onChange={(e) => handleIdentityChange('customRoleTitle', e.target.value)}
            placeholder="Enter custom role title"
            maxLength={50}
          />
        </div>
      )}
    </div>
  );
};

// Conversation Flow Settings Component
const ConversationFlowSettings = ({ conversationSettings = {}, onSettingsChange }) => {
  const flowSettings = conversationSettings.conversationFlow || {};

  const handleFlowChange = (field, value) => {
    onSettingsChange({
      ...conversationSettings,
      conversationFlow: {
        ...flowSettings,
        [field]: value
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <Label>Show Progress Indicator</Label>
          <p className="text-xs text-gray-500">Display conversation progress to users</p>
        </div>
        <Switch
          checked={flowSettings.showProgressIndicator !== false}
          onCheckedChange={(checked) => handleFlowChange('showProgressIndicator', checked)}
        />
      </div>

      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <Label>Enable Typing Indicator</Label>
          <p className="text-xs text-gray-500">Show typing animation before responses</p>
        </div>
        <Switch
          checked={flowSettings.enableTypingIndicator !== false}
          onCheckedChange={(checked) => handleFlowChange('enableTypingIndicator', checked)}
        />
      </div>

      <div className="space-y-2">
        <Label>Response Delay: {flowSettings.responseDelay || 800}ms</Label>
        <div className="flex items-center gap-2">
          <span className="text-xs">Fast</span>
          <input
            type="range"
            min="200"
            max="2000"
            step="100"
            value={flowSettings.responseDelay || 800}
            onChange={(e) => handleFlowChange('responseDelay', parseInt(e.target.value))}
            className="flex-1"
          />
          <span className="text-xs">Slow</span>
        </div>
        <p className="text-xs text-gray-500">
          Delay before assistant responses to create natural conversation feel
        </p>
      </div>

      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <Label>Auto-Advance Questions</Label>
          <p className="text-xs text-gray-500">Automatically move to next question after response</p>
        </div>
        <Switch
          checked={flowSettings.autoAdvance === true}
          onCheckedChange={(checked) => handleFlowChange('autoAdvance', checked)}
        />
      </div>
    </div>
  );
};

// Message Preview Component
const MessagePreview = ({ conversationSettings = {}, compact = false }) => {
  const tone = conversationSettings.messageTone || 'friendly';
  const assistantName = conversationSettings.assistantName || 'Assistant';
  const greetingMessage = conversationSettings.greetingMessage || MESSAGE_TONES[tone]?.examples.greeting;

  if (compact) {
    return (
      <div className="p-4 bg-gray-50 rounded-lg">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-medium text-gray-700">{assistantName}</p>
            <div className="mt-1 p-2 bg-white rounded-lg border text-sm">
              {greetingMessage}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Message Preview</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="space-y-4 max-h-60 overflow-y-auto">
          {/* Assistant Message */}
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium text-gray-700 mb-1">{assistantName}</p>
              <div className="p-3 bg-gray-100 rounded-2xl rounded-tl-md max-w-xs">
                <p className="text-sm">{greetingMessage}</p>
              </div>
            </div>
          </div>

          {/* User Response Example */}
          <div className="flex items-start gap-3 justify-end">
            <div className="flex-1 flex justify-end">
              <div className="p-3 bg-blue-500 text-white rounded-2xl rounded-tr-md max-w-xs">
                <p className="text-sm">Hi! I'd love to visit this Sunday.</p>
              </div>
            </div>
            <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
          </div>

          {/* Continue Prompt */}
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1">
              <div className="p-3 bg-gray-100 rounded-2xl rounded-tl-md max-w-xs">
                <p className="text-sm">
                  {conversationSettings.customPrompts?.continuePrompt || 
                   MESSAGE_TONES[tone]?.examples.continuePrompt}
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Main Messaging Customization Component
const MessagingCustomization = ({ 
  conversationSettings = {}, 
  onSettingsChange,
  compact = false 
}) => {
  const currentTone = conversationSettings.messageTone || 'friendly';
  const customPrompts = conversationSettings.customPrompts || {};

  const handleToneChange = (tone) => {
    const toneSettings = MESSAGE_TONES[tone];
    onSettingsChange({
      ...conversationSettings,
      messageTone: tone,
      // Auto-update messages with tone examples if they're empty or default
      greetingMessage: conversationSettings.greetingMessage || toneSettings.examples.greeting,
      customPrompts: {
        ...customPrompts,
        continuePrompt: customPrompts.continuePrompt || toneSettings.examples.continuePrompt,
        completionMessage: customPrompts.completionMessage || toneSettings.examples.completion
      }
    });
  };

  const handleMessageChange = (field, value) => {
    onSettingsChange({
      ...conversationSettings,
      [field]: value
    });
  };

  const handleCustomPromptChange = (field, value) => {
    onSettingsChange({
      ...conversationSettings,
      customPrompts: {
        ...customPrompts,
        [field]: value
      }
    });
  };

  if (compact) {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded ${MESSAGE_TONES[currentTone]?.color}`}>
                    {MESSAGE_TONES[currentTone]?.icon}
                  </div>
                  <div>
                    <p className="text-sm font-medium">
                      {conversationSettings.assistantName || 'Assistant'} • {MESSAGE_TONES[currentTone]?.name} Tone
                    </p>
                    <p className="text-xs text-gray-500 truncate max-w-[200px]">
                      {conversationSettings.greetingMessage || 'Click to customize messaging...'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            </CardContent>
          </Card>
        </DialogTrigger>
        <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Customize Messaging</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-auto">
            <MessagingCustomization 
              conversationSettings={conversationSettings}
              onSettingsChange={onSettingsChange}
              compact={false}
            />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <div className="space-y-6">
      {/* Message Preview */}
      <MessagePreview conversationSettings={conversationSettings} />

      {/* Configuration Tabs */}
      <Tabs defaultValue="identity" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="identity">Identity</TabsTrigger>
          <TabsTrigger value="tone">Tone</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="flow">Flow</TabsTrigger>
        </TabsList>

        <TabsContent value="identity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Assistant Identity</CardTitle>
            </CardHeader>
            <CardContent>
              <AssistantIdentityConfig
                conversationSettings={conversationSettings}
                onSettingsChange={onSettingsChange}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tone" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Conversation Tone</CardTitle>
            </CardHeader>
            <CardContent>
              <ToneSelector
                selectedTone={currentTone}
                onToneChange={handleToneChange}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="messages" className="space-y-4">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Greeting & Welcome</CardTitle>
              </CardHeader>
              <CardContent>
                <MessageTemplate
                  label="Greeting Message"
                  value={conversationSettings.greetingMessage}
                  onChange={(value) => handleMessageChange('greetingMessage', value)}
                  placeholder="Enter your welcome message..."
                  tone={currentTone}
                  maxLength={250}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Custom Prompts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <MessageTemplate
                  label="Continue Prompt"
                  value={customPrompts.continuePrompt}
                  onChange={(value) => handleCustomPromptChange('continuePrompt', value)}
                  placeholder="Message to encourage continuation..."
                  tone={currentTone}
                  maxLength={150}
                />

                <MessageTemplate
                  label="Completion Message"
                  value={customPrompts.completionMessage}
                  onChange={(value) => handleCustomPromptChange('completionMessage', value)}
                  placeholder="Final thank you message..."
                  tone={currentTone}
                  maxLength={200}
                />

                <MessageTemplate
                  label="Error Message"
                  value={customPrompts.errorMessage}
                  onChange={(value) => handleCustomPromptChange('errorMessage', value)}
                  placeholder="Message when user input needs clarification..."
                  tone={currentTone}
                  maxLength={150}
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="flow" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Conversation Flow Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <ConversationFlowSettings
                conversationSettings={conversationSettings}
                onSettingsChange={onSettingsChange}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MessagingCustomization;
export { 
  MessagePreview, 
  ToneSelector, 
  MESSAGE_TONES, 
  ASSISTANT_ROLES,
  AssistantIdentityConfig,
  ConversationFlowSettings
};