import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Upload, 
  User, 
  Bot, 
  Trash2, 
  Eye,
  Users,
  Heart,
  ChevronRight,
  Loader2,
  ImageIcon,
  CheckCircle
} from 'lucide-react';
import { toast } from 'sonner';

// Preset avatar options with different professional styles
const PRESET_AVATARS = {
  'friendly-guide': {
    id: 'friendly-guide',
    name: 'Friendly Guide',
    category: 'General',
    url: 'https://api.dicebear.com/7.x/personas/svg?seed=guide&backgroundColor=3B82F6&eyes=happy&mouth=smile&hair=shortHair&facialHair=none',
    description: 'Warm and welcoming church greeter'
  },
  'pastor-guide': {
    id: 'pastor-guide', 
    name: 'Pastor Guide',
    category: 'Leadership',
    url: 'https://api.dicebear.com/7.x/personas/svg?seed=pastor&backgroundColor=059669&eyes=happy&mouth=smile&hair=shortHair&facialHair=beard',
    description: 'Professional pastoral presence'
  },
  'volunteer-coordinator': {
    id: 'volunteer-coordinator',
    name: 'Volunteer Coordinator',
    category: 'Ministry',
    url: 'https://api.dicebear.com/7.x/personas/svg?seed=volunteer&backgroundColor=D97706&eyes=happy&mouth=smile&hair=mediumHair&facialHair=none',
    description: 'Enthusiastic ministry coordinator'
  },
  'youth-leader': {
    id: 'youth-leader',
    name: 'Youth Leader',
    category: 'Ministry',
    url: 'https://api.dicebear.com/7.x/personas/svg?seed=youth&backgroundColor=7C3AED&eyes=wink&mouth=smile&hair=shortHair&facialHair=none',
    description: 'Energetic youth ministry leader'
  },
  'family-minister': {
    id: 'family-minister',
    name: 'Family Minister',
    category: 'Ministry',
    url: 'https://api.dicebear.com/7.x/personas/svg?seed=family&backgroundColor=16A34A&eyes=happy&mouth=smile&hair=longHair&facialHair=none',
    description: 'Caring family ministry coordinator'
  },
  'senior-pastor': {
    id: 'senior-pastor',
    name: 'Senior Pastor',
    category: 'Leadership',
    url: 'https://api.dicebear.com/7.x/personas/svg?seed=senior&backgroundColor=1E40AF&eyes=happy&mouth=smile&hair=grayHair&facialHair=mustache',
    description: 'Distinguished senior pastoral presence'
  },
  'welcome-team': {
    id: 'welcome-team',
    name: 'Welcome Team',
    category: 'General',
    url: 'https://api.dicebear.com/7.x/personas/svg?seed=welcome&backgroundColor=EA580C&eyes=happy&mouth=smile&hair=shortHair&facialHair=none',
    description: 'Friendly welcome team member'
  },
  'church-assistant': {
    id: 'church-assistant',
    name: 'Church Assistant',
    category: 'General',
    url: 'https://api.dicebear.com/7.x/personas/svg?seed=assistant&backgroundColor=A21CAF&eyes=happy&mouth=smile&hair=mediumHair&facialHair=none',
    description: 'Professional church administrative assistant'
  }
};

const AVATAR_SHAPES = [
  { id: 'round', name: 'Round', preview: 'rounded-full' },
  { id: 'rounded', name: 'Rounded', preview: 'rounded-lg' },
  { id: 'square', name: 'Square', preview: 'rounded-none' }
];

const AVATAR_SIZES = [
  { id: 'small', name: 'Small', size: 32, className: 'w-8 h-8' },
  { id: 'medium', name: 'Medium', size: 40, className: 'w-10 h-10' },
  { id: 'large', name: 'Large', size: 48, className: 'w-12 h-12' },
  { id: 'xl', name: 'Extra Large', size: 56, className: 'w-14 h-14' }
];

// Avatar Preview Component
const AvatarPreview = ({ 
  avatar, 
  avatarStyle = {}, 
  name = 'Assistant', 
  size = 'medium',
  showBorder = true 
}) => {
  const sizeConfig = AVATAR_SIZES.find(s => s.id === size) || AVATAR_SIZES[1];
  const shapeClass = AVATAR_SHAPES.find(s => s.id === avatarStyle.shape)?.preview || 'rounded-full';
  
  const borderStyle = showBorder && avatarStyle.borderColor ? {
    border: `${avatarStyle.borderWidth || 2}px solid ${avatarStyle.borderColor}`,
    padding: '2px'
  } : {};

  return (
    <div className="flex items-center gap-3">
      <div 
        className={`${sizeConfig.className} ${shapeClass} overflow-hidden flex items-center justify-center bg-gray-100`}
        style={borderStyle}
      >
        {avatar?.type === 'custom' && avatar.customUrl ? (
          <img 
            src={avatar.customUrl} 
            alt={name}
            className="w-full h-full object-cover"
          />
        ) : avatar?.type === 'preset' && avatar.value ? (
          <img 
            src={PRESET_AVATARS[avatar.value]?.url || PRESET_AVATARS['friendly-guide'].url}
            alt={name}
            className="w-full h-full object-cover"
          />
        ) : (
          <Bot className="w-1/2 h-1/2 text-gray-400" />
        )}
      </div>
      <div>
        <p className="text-sm font-medium">{name}</p>
        <p className="text-xs text-gray-500">Assistant Avatar</p>
      </div>
    </div>
  );
};

// Preset Avatar Gallery Component
const PresetAvatarGallery = ({ selectedAvatar, onSelect, category = 'all' }) => {
  const filteredPresets = Object.values(PRESET_AVATARS).filter(preset => 
    category === 'all' || preset.category.toLowerCase() === category.toLowerCase()
  );

  const categories = ['all', ...new Set(Object.values(PRESET_AVATARS).map(p => p.category))];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {categories.map(cat => (
          <Badge 
            key={cat}
            variant={category === cat ? 'default' : 'secondary'}
            className="cursor-pointer capitalize"
            onClick={() => {/* Handle category change if needed */}}
          >
            {cat}
          </Badge>
        ))}
      </div>
      
      <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
        {filteredPresets.map(preset => (
          <Card 
            key={preset.id}
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectedAvatar?.value === preset.id ? 'ring-2 ring-blue-500' : ''
            }`}
            onClick={() => onSelect({ type: 'preset', value: preset.id })}
          >
            <CardContent className="p-3 text-center">
              <div className="w-16 h-16 mx-auto mb-2 rounded-full overflow-hidden bg-gray-100">
                <img 
                  src={preset.url} 
                  alt={preset.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-xs font-medium truncate">{preset.name}</p>
              {selectedAvatar?.value === preset.id && (
                <CheckCircle className="w-4 h-4 text-blue-500 mx-auto mt-1" />
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

// Avatar Upload Component
const AvatarUploadSection = ({ selectedAvatar, onSelect, isUploading, setIsUploading }) => {
  const handleFileUpload = async (file) => {
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }
    
    // Validate file size (2MB limit)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('File size must be less than 2MB');
      return;
    }

    setIsUploading(true);
    try {
      // Convert file to data URL for client-side storage (demo functionality)
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      
      onSelect({ 
        type: 'custom', 
        value: dataUrl,
        customUrl: dataUrl 
      });
      toast.success('Avatar uploaded successfully!');
    } catch (error) {
      toast.error('Upload failed. Please try again.');
      console.error('Avatar upload error:', error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
        <Input
          id="avatar-upload"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFileUpload(e.target.files[0])}
          disabled={isUploading}
        />
        <label htmlFor="avatar-upload" className="cursor-pointer">
          <div className="space-y-2">
            {isUploading ? (
              <Loader2 className="w-12 h-12 mx-auto text-gray-400 animate-spin" />
            ) : (
              <ImageIcon className="w-12 h-12 mx-auto text-gray-400" />
            )}
            <p className="text-sm text-gray-600">
              {isUploading ? 'Uploading...' : 'Click to upload or drag and drop'}
            </p>
            <p className="text-xs text-gray-500">
              PNG, JPG up to 2MB
            </p>
          </div>
        </label>
      </div>

      {selectedAvatar?.type === 'custom' && selectedAvatar.customUrl && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden">
                  <img 
                    src={selectedAvatar.customUrl} 
                    alt="Custom avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-sm font-medium">Custom Avatar</p>
                  <p className="text-xs text-gray-500">Uploaded image</p>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => onSelect({ type: 'preset', value: 'friendly-guide' })}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Avatar Style Configuration Component
const AvatarStyleConfig = ({ avatarStyle = {}, onStyleChange }) => {
  const handleStyleUpdate = (key, value) => {
    onStyleChange({ ...avatarStyle, [key]: value });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Avatar Shape</Label>
        <div className="grid grid-cols-3 gap-2">
          {AVATAR_SHAPES.map(shape => (
            <Button
              key={shape.id}
              variant={avatarStyle.shape === shape.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleStyleUpdate('shape', shape.id)}
              className="h-auto p-3"
            >
              <div className={`w-6 h-6 bg-gray-300 ${shape.preview} mr-2`} />
              {shape.name}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Avatar Size</Label>
        <Select 
          value={avatarStyle.size || 'medium'} 
          onValueChange={(value) => handleStyleUpdate('size', value)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {AVATAR_SIZES.map(size => (
              <SelectItem key={size.id} value={size.id}>
                {size.name} ({size.size}px)
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Border Color</Label>
        <div className="flex items-center gap-2">
          <Input
            type="color"
            value={avatarStyle.borderColor || '#3B82F6'}
            onChange={(e) => handleStyleUpdate('borderColor', e.target.value)}
            className="w-12 h-8 p-0 border-0"
          />
          <Input
            type="text"
            value={avatarStyle.borderColor || '#3B82F6'}
            onChange={(e) => handleStyleUpdate('borderColor', e.target.value)}
            placeholder="#3B82F6"
            className="flex-1"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Border Width: {avatarStyle.borderWidth || 2}px</Label>
        <Slider
          value={[avatarStyle.borderWidth || 2]}
          onValueChange={([value]) => handleStyleUpdate('borderWidth', value)}
          min={0}
          max={8}
          step={1}
          className="w-full"
        />
      </div>
    </div>
  );
};

// Main Avatar Customization Component
const AvatarCustomization = ({ 
  conversationSettings = {}, 
  onSettingsChange,
  compact = false 
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [previewMode, setPreviewMode] = useState('assistant');
  
  const assistantAvatar = conversationSettings.assistantAvatar || { type: 'preset', value: 'friendly-guide' };
  const avatarStyle = conversationSettings.avatarStyle || {};
  const userAvatarStyle = conversationSettings.userAvatarStyle || {};

  const handleAvatarChange = (avatar) => {
    onSettingsChange({
      ...conversationSettings,
      assistantAvatar: avatar
    });
  };

  const handleStyleChange = (style) => {
    onSettingsChange({
      ...conversationSettings,
      avatarStyle: style
    });
  };

  const handleUserStyleChange = (style) => {
    onSettingsChange({
      ...conversationSettings,
      userAvatarStyle: style
    });
  };

  if (compact) {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <AvatarPreview 
                  avatar={assistantAvatar}
                  avatarStyle={avatarStyle}
                  name={conversationSettings.assistantName || 'Assistant'}
                  size={avatarStyle.size || 'medium'}
                />
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            </CardContent>
          </Card>
        </DialogTrigger>
        <DialogContent className="max-w-2xl h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Customize Avatar</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-auto">
            <AvatarCustomization 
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
      {/* Avatar Preview Section */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Avatar Preview</h3>
            <Tabs value={previewMode} onValueChange={setPreviewMode}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="assistant">Assistant</TabsTrigger>
                <TabsTrigger value="user">User</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          
          {previewMode === 'assistant' ? (
            <AvatarPreview 
              avatar={assistantAvatar}
              avatarStyle={avatarStyle}
              name={conversationSettings.assistantName || 'Assistant'}
              size={avatarStyle.size || 'medium'}
            />
          ) : (
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white`}
                style={{ backgroundColor: userAvatarStyle.fallbackColor || '#6B7280' }}
              >
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Visitor</p>
                <p className="text-xs text-gray-500">User Avatar</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Avatar Selection Tabs */}
      <Tabs defaultValue="presets" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="presets">Presets</TabsTrigger>
          <TabsTrigger value="upload">Upload</TabsTrigger>
          <TabsTrigger value="styling">Styling</TabsTrigger>
        </TabsList>
        
        <TabsContent value="presets" className="space-y-4">
          <PresetAvatarGallery
            selectedAvatar={assistantAvatar}
            onSelect={handleAvatarChange}
          />
        </TabsContent>
        
        <TabsContent value="upload" className="space-y-4">
          <AvatarUploadSection
            selectedAvatar={assistantAvatar}
            onSelect={handleAvatarChange}
            isUploading={isUploading}
            setIsUploading={setIsUploading}
          />
        </TabsContent>
        
        <TabsContent value="styling" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="p-4">
                <h4 className="font-semibold mb-3">Assistant Avatar Style</h4>
                <AvatarStyleConfig
                  avatarStyle={avatarStyle}
                  onStyleChange={handleStyleChange}
                />
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <h4 className="font-semibold mb-3">User Avatar Style</h4>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Fallback Color</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="color"
                        value={userAvatarStyle.fallbackColor || '#6B7280'}
                        onChange={(e) => handleUserStyleChange({ 
                          ...userAvatarStyle, 
                          fallbackColor: e.target.value 
                        })}
                        className="w-12 h-8 p-0 border-0"
                      />
                      <Input
                        type="text"
                        value={userAvatarStyle.fallbackColor || '#6B7280'}
                        onChange={(e) => handleUserStyleChange({ 
                          ...userAvatarStyle, 
                          fallbackColor: e.target.value 
                        })}
                        placeholder="#6B7280"
                        className="flex-1"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AvatarCustomization;
export { AvatarPreview, PresetAvatarGallery, PRESET_AVATARS, AVATAR_SHAPES, AVATAR_SIZES };