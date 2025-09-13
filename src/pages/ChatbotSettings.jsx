
import React, { useState, useEffect, useCallback } from 'react';
import { Client, User, TrainingData, Flow } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { UploadFile } from '@/api/integrations';
import ColorPicker from '../components/customization/ColorPicker';
import { Loader2, Save, Bot, Palette, Image as ImageIcon, Sparkles, BrainCircuit, MessageSquare, Trash2, Upload, Link as LinkIcon, PlusCircle, Power, Code, BarChart2, Tv, ArrowRight, Layers, Users, Calendar, Radio, Video as VideoIcon, Clock, MessageCircle as MessageCircleIcon } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { processTrainingSource } from '@/api/functions';
import { createPageUrl } from '@/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import BotTrainingForm from '../components/ai/BotTrainingForm';
import InteractiveChatPreview from '../components/ai/InteractiveChatPreview';

const getEmbedUrl = (url) => {
    if (!url) return null;
    try {
        const urlObj = new URL(url);
        if (urlObj.hostname.includes('youtube.com')) {
            const videoId = urlObj.searchParams.get('v');
            return `https://www.youtube.com/embed/${videoId}`;
        }
        if (urlObj.hostname.includes('youtu.be')) {
            const videoId = urlObj.pathname.slice(1);
            return `https://www.youtube.com/embed/${videoId}`;
        }
        if (urlObj.hostname.includes('vimeo.com')) {
            const videoId = urlObj.pathname.split('/').pop();
            return `https://player.vimeo.com/video/${videoId}`;
        }
    } catch (e) {
        // Not a valid URL, return null
    }
    return null; // Return null if not a recognized video platform
};

const voiceToneOptions = [
    { id: 'warm_pastoral', title: 'Warm & Pastoral', emoji: '🙏', description: 'Gentle, inviting, caring.', example: '“We’re so glad you’re here. How can we serve you today?”', bestFor: 'Traditional churches, mid-sized congregations, or churches that emphasize shepherding and care.' },
    { id: 'friendly_welcoming', title: 'Friendly & Welcoming', emoji: '👋', description: 'Cheerful, approachable, conversational.', example: '“Hey there! Welcome to [Church Name]! I’d love to help you get connected.”', bestFor: 'Community-focused churches, family-oriented congregations, or mid-to-large churches that want visitors to feel at home.' },
    { id: 'efficient_helpful', title: 'Efficient & Helpful', emoji: '⚡', description: 'Clear, quick, and practical.', example: '“Here are the top things people ask about: ⏰ Service times, 🎉 events, 🙌 ministries, or 🙏 prayer. Which one would you like?”', bestFor: 'Large or multi-campus churches, where visitors expect quick answers.' },
    { id: 'youthful_energetic', title: 'Youthful & Energetic', emoji: '🎉', description: 'Fun, modern, upbeat.', example: '“Welcome! You’re in the right place—wanna check out ⏰ service times or 🎤 see what’s happening for students?”', bestFor: 'Youth and young adult ministries, church plants, or churches reaching Gen Z and Millennial audiences.' },
    { id: 'compassionate_supportive', emoji: '💙', title: 'Compassionate & Supportive', description: 'Empathetic, calm, reassuring.', example: '“You’re not alone. Whether you’re looking for 🙏 prayer, 🤝 support, or ways to get connected, I’m here to help.”', bestFor: 'Churches with strong care, counseling, or outreach ministries.' },
    { id: 'inspirational_spiritual', title: 'Inspirational & Spiritual', emoji: '📖', description: 'Uplifting, faith-filled, scripture-inspired.', example: '“Welcome! 🌟 We believe God has a place for you here. Can I help you find a 🙌 ministry, ⏰ service time, or 🙏 prayer support?”', bestFor: 'Worship-driven churches or teaching-focused ministries.' },
];

export default function ChatbotSettingsPage() {
    const [client, setClient] = useState(null);
    const [settings, setSettings] = useState({
        enabled: false,
        name: '',
        avatar_url: '',
        welcome_message: '',
        welcome_video_url: '',
        header_background_type: 'color',
        header_background_value: '#3B82F6',
        chat_background_type: 'color',
        chat_background_value: '#F9FAFB',
        livestream_integration_enabled: false,
        latest_sermon_url: '',
        live_chat_config: {
            human_handoff_enabled: false,
            handoff_unavailable_message: "Sorry, no one is available to chat right now. Please leave your contact details and we'll get back to you soon.",
            business_hours: [
                { day: "Sunday", enabled: false, start_time: "09:00", end_time: "17:00" },
                { day: "Monday", enabled: true, start_time: "09:00", end_time: "17:00" },
                { day: "Tuesday", enabled: true, start_time: "09:00", end_time: "17:00" },
                { day: "Wednesday", enabled: true, start_time: "09:00", end_time: "17:00" },
                { day: "Thursday", enabled: true, start_time: "09:00", end_time: "17:00" },
                { day: "Friday", enabled: true, start_time: "09:00", end_time: "17:00" },
                { day: "Saturday", enabled: false, start_time: "09:00", end_time: "17:00" },
            ]
        },
        voice_and_tone: 'friendly_welcoming',
        custom_prompt: '',
        quick_action_buttons: [],
        ai_provider: 'default',
        provider_api_key: '',
        training_urls: [],
        training_file_urls: []
    });
    const [trainingSources, setTrainingSources] = useState([]);
    const [newUrl, setNewUrl] = useState('');
    const [availableFlows, setAvailableFlows] = useState([]);

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [isTraining, setIsTraining] = useState(false);
    const [isUploadingHeader, setIsUploadingHeader] = useState(false);
    const [isUploadingChatBg, setIsUploadingChatBg] = useState(false);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            if (user && user.client_id) {
                const [clientData, trainingData, flowsData] = await Promise.all([
                    Client.get(user.client_id),
                    TrainingData.filter({ client_id: user.client_id }),
                    Flow.filter({ client_id: user.client_id })
                ]);
                
                setClient(clientData);
                setTrainingSources(trainingData);
                setAvailableFlows(flowsData);

                if (clientData.chatbot_settings) {
                    setSettings(prevSettings => {
                        const s = clientData.chatbot_settings;
                        // Migration from old `primary_color`
                        if (s.primary_color && !s.header_background_value) {
                            s.header_background_type = 'color';
                            s.header_background_value = s.primary_color;
                            delete s.primary_color;
                        }
                        // Ensure live_chat_config is initialized for existing settings
                        const mergedSettings = {
                            ...prevSettings,
                            ...s,
                            live_chat_config: {
                                ...prevSettings.live_chat_config,
                                ...(s.live_chat_config || {})
                            }
                        };
                        return mergedSettings;
                    });
                } else {
                     // Pre-fill with default placeholders if no settings exist
                     setSettings(prev => ({
                        ...prev,
                        welcome_message: `Hey there! 👋 You’ve reached ${clientData.name || 'our church'}. Think of me as your digital greeter, I’ll help you quickly find what you need: service times, events, or how to get plugged in. We’re excited you’re here! 🌟`
                     }));
                }
            }
        } catch (error) {
            toast.error("Failed to load settings.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleFieldChange = (field, value) => {
        setSettings(prev => ({...prev, [field]: value}));
    };
    
    const handleImageUpload = async (file, field, setLoadingState) => {
        if (!file) return;

        setLoadingState(true);
        try {
            const { file_url } = await UploadFile({ file });
            handleFieldChange(field, file_url);
            toast.success("Background image updated!");
        } catch (error) {
            toast.error("Image upload failed.");
        } finally {
            setLoadingState(false);
        }
    };

    const handleLiveChatConfigChange = (field, value) => {
        setSettings(prev => ({
            ...prev,
            live_chat_config: {
                ...prev.live_chat_config,
                [field]: value
            }
        }));
    };

    const handleBusinessHoursChange = (index, field, value) => {
        const updatedHours = [...settings.live_chat_config.business_hours];
        updatedHours[index] = { ...updatedHours[index], [field]: value };
        handleLiveChatConfigChange('business_hours', updatedHours);
    };

    const handleQuickActionButtonChange = (index, field, value) => {
        const updatedButtons = [...(settings.quick_action_buttons || [])];
        updatedButtons[index] = { ...updatedButtons[index], [field]: value };
        if(field === 'action_type'){
            updatedButtons[index].action_value = ''; // Reset value on type change
        }
        handleFieldChange('quick_action_buttons', updatedButtons);
    };

    const addQuickActionButton = () => {
        const newButton = { 
            text: 'New Button', 
            action_type: 'link', 
            action_value: '',
            style: 'outline',
            color: settings.header_background_value || '#3B82F6'
        };
        handleFieldChange('quick_action_buttons', [...(settings.quick_action_buttons || []), newButton]);
    };

    const removeQuickActionButton = (index) => {
        const updatedButtons = [...(settings.quick_action_buttons || [])];
        updatedButtons.splice(index, 1);
        handleFieldChange('quick_action_buttons', updatedButtons);
    };

    const handleSave = async () => {
        if (!client) return;
        setIsSaving(true);
        try {
            await Client.update(client.id, { chatbot_settings: settings });
            toast.success("HeroChat settings saved successfully!");
        } catch (error) {
            toast.error("Failed to save settings.");
        } finally {
            setIsSaving(false);
        }
    };
    
    const handleAvatarUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const { file_url } = await UploadFile({ file });
            handleFieldChange('avatar_url', file_url);
        } catch (error) {
            toast.error("Avatar upload failed.");
        } finally {
            setIsUploading(false);
        }
    };
    
    const handleAddUrl = async () => {
        if (!newUrl.trim() || !client) return;
        setIsTraining(true);
        try {
            const newSource = await processTrainingSource({ client_id: client.id, url: newUrl });
            setTrainingSources(prev => [...prev, newSource.data]);
            setSettings(prev => ({ ...prev, training_urls: [...(prev.training_urls || []), newUrl] }));
            toast.success("URL has been successfully trained.");
            setNewUrl('');
        } catch (error) { // Fixed syntax error here
            toast.error("Failed to add URL. It may be inaccessible or contain no content.");
        } finally {
            setIsTraining(false);
        }
    };

    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file || !client) return;
        setIsTraining(true);
        try {
            const { file_url } = await UploadFile({ file });
            const newSource = await processTrainingSource({ client_id: client.id, file_url, file_name: file.name });
            setTrainingSources(prev => [...prev, newSource.data]);
            setSettings(prev => ({ ...prev, training_file_urls: [...(prev.training_file_urls || []), file_url] }));
            toast.success(`${file.name} uploaded for training.`);
        } catch (error) {
            toast.error("Failed to upload file for training.");
        } finally {
            setIsTraining(false);
        }
    };

    const handleRemoveSource = async (sourceId, sourceType, sourceValue) => {
        try {
            await TrainingData.delete(sourceId);
            setTrainingSources(prev => prev.filter(s => s.id !== sourceId));
            if (sourceType === 'website') {
                setSettings(prev => ({ ...prev, training_urls: prev.training_urls.filter(url => url !== sourceValue) }));
            } else {
                setSettings(prev => ({ ...prev, training_file_urls: prev.training_file_urls.filter(url => url !== sourceValue) }));
            }
            toast.success("Training source removed.");
        } catch (error) {
            toast.error("Failed to remove training source.");
        }
    };

    if (isLoading) {
        return <div className="p-6 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto" /></div>;
    }
    
    const embedCode = client ? `<script src="${window.location.origin}/api/functions/chatbotWidgetScript?client_id=${client.id}" async defer></script>` : '';

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3"><Bot className="w-8 h-8 text-blue-600"/>HeroChat Settings</h1>
                    <p className="text-slate-500 mt-1">Customize, train, and manage your church's AI assistant.</p>
                </div>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2"/> : <Save className="w-4 h-4 mr-2"/>}
                    Save Settings
                </Button>
            </div>
            
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2"><Power className="w-5 h-5"/>Activation</CardTitle>
                        <Switch checked={settings.enabled} onCheckedChange={(val) => handleFieldChange('enabled', val)} />
                    </div>
                    <CardDescription>Enable or disable the chatbot across all platforms (e.g., Connection Button).</CardDescription>
                </CardHeader>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Palette className="w-5 h-5 text-slate-500" /> Visual Customization</CardTitle>
                            <CardDescription>Customize the look and feel of your chatbot.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label>Header Background</Label>
                                <Tabs value={settings.header_background_type} onValueChange={(v) => handleFieldChange('header_background_type', v)} className="w-full">
                                    <TabsList className="grid w-full grid-cols-3">
                                        <TabsTrigger value="color">Color</TabsTrigger>
                                        <TabsTrigger value="gradient">Gradient</TabsTrigger>
                                        <TabsTrigger value="image">Image</TabsTrigger>
                                    </TabsList>
                                </Tabs>
                                {settings.header_background_type === 'color' && (
                                    <ColorPicker color={settings.header_background_value || '#3B82F6'} onChange={(c) => handleFieldChange('header_background_value', c)} />
                                )}
                                {settings.header_background_type === 'gradient' && (
                                    <Input value={settings.header_background_value} onChange={e => handleFieldChange('header_background_value', e.target.value)} placeholder="e.g., linear-gradient(to right, #3B82F6, #8B5CF6)"/>
                                )}
                                {settings.header_background_type === 'image' && (
                                    <div className="flex items-center gap-4">
                                        {settings.header_background_value && <img src={settings.header_background_value} className="w-16 h-10 rounded-md object-cover bg-slate-200"/>}
                                        <Input
                                            id="header-bg-upload"
                                            type="file"
                                            onChange={(e) => handleImageUpload(e.target.files[0], 'header_background_value', setIsUploadingHeader)}
                                            disabled={isUploadingHeader}
                                            className="text-sm"
                                        />
                                        {isUploadingHeader && <Loader2 className="w-5 h-5 animate-spin" />}
                                        {settings.header_background_value && <Button variant="ghost" size="icon" onClick={() => handleFieldChange('header_background_value', '')}><Trash2 className="w-4 h-4 text-red-500"/></Button>}
                                    </div>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label>Chat Area Background</Label>
                                 <Tabs value={settings.chat_background_type} onValueChange={(v) => handleFieldChange('chat_background_type', v)} className="w-full">
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="color">Color</TabsTrigger>
                                        <TabsTrigger value="image">Image</TabsTrigger>
                                    </TabsList>
                                </Tabs>
                                {settings.chat_background_type === 'color' && (
                                    <ColorPicker color={settings.chat_background_value || '#F9FAFB'} onChange={(c) => handleFieldChange('chat_background_value', c)} />
                                )}
                                {settings.chat_background_type === 'image' && (
                                     <div className="flex items-center gap-4">
                                        {settings.chat_background_value && <img src={settings.chat_background_value} className="w-16 h-10 rounded-md object-cover bg-slate-200"/>}
                                        <Input
                                            id="chat-bg-upload"
                                            type="file"
                                            onChange={(e) => handleImageUpload(e.target.files[0], 'chat_background_value', setIsUploadingChatBg)}
                                            disabled={isUploadingChatBg}
                                            className="text-sm"
                                        />
                                        {isUploadingChatBg && <Loader2 className="w-5 h-5 animate-spin" />}
                                        {settings.chat_background_value && <Button variant="ghost" size="icon" onClick={() => handleFieldChange('chat_background_value', '')}><Trash2 className="w-4 h-4 text-red-500"/></Button>}
                                    </div>
                                )}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="bot-name">Chatbot Name</Label>
                                    <Input id="bot-name" value={settings.name} onChange={e => handleFieldChange('name', e.target.value)} placeholder="e.g., Grace, Sam, Alex"/>
                                    <p className="text-xs text-slate-500">👉 Pro tip: A lot of churches like naming their bot something simple and approachable.</p>
                                </div>
                                 <div className="space-y-2">
                                    <Label>Chatbot Avatar</Label>
                                    <div className="flex items-center gap-4">
                                        <img src={settings.avatar_url || 'https://avatar.vercel.sh/ai.png'} alt="Avatar Preview" className="w-16 h-16 rounded-full bg-slate-200" />
                                        <div className="flex-grow">
                                            <Input type="file" onChange={handleAvatarUpload} disabled={isUploading} accept="image/*" className="text-sm" />
                                            <p className="text-xs text-slate-500 mt-1">Upload your church logo or a custom avatar.</p>
                                        </div>
                                        {settings.avatar_url && (
                                            <Button variant="ghost" size="icon" onClick={() => handleFieldChange('avatar_url', '')}><Trash2 className="w-4 h-4 text-red-500"/></Button>
                                        )}
                                    </div>
                                </div>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="welcome-message">Welcome Message</Label>
                                <Textarea id="welcome-message" value={settings.welcome_message} onChange={e => handleFieldChange('welcome_message', e.target.value)} placeholder="Hey there! 👋 You’ve reached [Church Name]..." rows={4}/>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="welcome-video-url" className="flex items-center gap-2"><VideoIcon className="w-4 h-4"/> Welcome Video URL (Optional)</Label>
                                <Input id="welcome-video-url" value={settings.welcome_video_url} onChange={e => handleFieldChange('welcome_video_url', e.target.value)} placeholder="e.g., https://www.youtube.com/watch?v=..."/>
                                <p className="text-xs text-slate-500">Add a YouTube or Vimeo link to show a video at the start of the chat.</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-slate-500" /> Voice & Tone</CardTitle>
                            <CardDescription>Define your chatbot's personality to match your church's culture.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <RadioGroup value={settings.voice_and_tone} onValueChange={(val) => handleFieldChange('voice_and_tone', val)} className="space-y-4">
                                {voiceToneOptions.map(option => (
                                    <div key={option.id} className="p-4 border rounded-lg flex gap-4">
                                        <RadioGroupItem value={option.id} id={option.id} />
                                        <div className="grid gap-1.5 leading-normal">
                                            <Label htmlFor={option.id} className="text-base font-semibold">{option.emoji} {option.title}</Label>
                                            <p className="text-sm text-slate-500 italic">"{option.example}"</p>
                                            <p className="text-xs text-slate-600"><strong className="font-semibold">Best for:</strong> {option.bestFor}</p>
                                        </div>
                                    </div>
                                ))}
                                <div className="p-4 border rounded-lg flex gap-4">
                                    <RadioGroupItem value="custom" id="custom" />
                                    <div className="flex-grow grid gap-1.5 leading-normal">
                                        <Label htmlFor="custom" className="text-base font-semibold">✍️ Custom</Label>
                                        {settings.voice_and_tone === 'custom' ? (
                                            <Textarea value={settings.custom_prompt} onChange={e => handleFieldChange('custom_prompt', e.target.value)} placeholder="Enter your custom system message here. This will override the default AI personality." rows={8} />
                                        ) : (
                                            <p className="text-sm text-slate-500">Define your own voice, tone, and instructions.</p>
                                        )}
                                    </div>
                                </div>
                            </RadioGroup>
                        </CardContent>
                    </Card>
                    
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><BrainCircuit className="w-5 h-5 text-slate-500"/>Knowledge Base & Training</CardTitle>
                            <CardDescription>Train your chatbot by providing website URLs, uploading documents, or filling out the training form.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <Tabs defaultValue="form">
                                <TabsList className="grid w-full grid-cols-3">
                                    <TabsTrigger value="form">Training Form</TabsTrigger>
                                    <TabsTrigger value="url">Add URL</TabsTrigger>
                                    <TabsTrigger value="file">Upload File</TabsTrigger>
                                </TabsList>
                                <TabsContent value="form" className="pt-4">
                                     <BotTrainingForm client={client} />
                                </TabsContent>
                                <TabsContent value="url" className="pt-4">
                                    <div>
                                        <Label htmlFor="url-train">Add Website Page URL</Label>
                                        <div className="flex gap-2">
                                            <Input id="url-train" placeholder="https://yourchurch.com/about" value={newUrl} onChange={e => setNewUrl(e.target.value)} />
                                            <Button onClick={handleAddUrl} disabled={isTraining}>
                                                {isTraining && newUrl ? <Loader2 className="w-4 h-4 animate-spin mr-2"/> : <LinkIcon className="w-4 h-4 mr-2"/>}
                                                Add URL
                                            </Button>
                                        </div>
                                    </div>
                                </TabsContent>
                                <TabsContent value="file" className="pt-4">
                                     <div>
                                        <Label htmlFor="file-upload">Upload File</Label>
                                        <Input id="file-upload" type="file" onChange={handleFileUpload} disabled={isTraining} className="text-sm"/>
                                        <p className="text-xs text-slate-500 mt-1">Supported formats: PDF, TXT, DOCX.</p>
                                    </div>
                                </TabsContent>
                            </Tabs>

                            <div className="space-y-2 pt-4">
                                <h4 className="font-medium text-sm">Active Training Sources:</h4>
                                {trainingSources.length === 0 ? (
                                    <p className="text-sm text-slate-500">No training sources added yet.</p>
                                ) : (
                                    <ul className="space-y-2 max-h-60 overflow-y-auto pr-2">
                                        {trainingSources.map(source => (
                                            <li key={source.id} className="flex items-center justify-between p-2 bg-slate-50 rounded-md text-sm">
                                                <span>{source.source_identifier}</span>
                                                <Button size="icon" variant="ghost" onClick={() => handleRemoveSource(source.id, source.source_type, source.source_identifier)}><Trash2 className="w-4 h-4"/></Button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                    
                    <Card>
                        <CardHeader>
                            <CardTitle>Quick Action Buttons</CardTitle>
                            <CardDescription>Create customizable buttons for common user actions.</CardDescription>
                        </CardHeader>
                         <CardContent className="space-y-4">
                            {(settings.quick_action_buttons || []).map((button, index) => {
                                const buttonPreviewStyle = {
                                    color: button.style === 'solid' ? '#FFFFFF' : button.color,
                                    backgroundColor: button.style === 'solid' ? button.color : 'transparent',
                                    borderColor: button.color
                                };
                                return (
                                <Card key={index} className="p-4 bg-slate-50/50">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="font-semibold">Button #{index + 1}</h4>
                                            <div className="mt-2">
                                                 <Button style={buttonPreviewStyle} size="sm" variant="outline" className="pointer-events-none">{button.text || "Button Preview"}</Button>
                                            </div>
                                        </div>
                                        <Button variant="ghost" size="icon" onClick={() => removeQuickActionButton(index)}><Trash2 className="w-4 h-4 text-red-500"/></Button>
                                    </div>
                                    <div className="space-y-3 mt-3">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <Label>Button Text</Label>
                                                <Input 
                                                    value={button.text} 
                                                    onChange={(e) => handleQuickActionButtonChange(index, 'text', e.target.value)}
                                                    placeholder="e.g., Plan a Visit"
                                                />
                                            </div>
                                            <div>
                                                <Label>Action Type</Label>
                                                <Select value={button.action_type} onValueChange={(val) => handleQuickActionButtonChange(index, 'action_type', val)}>
                                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="link">URL Link</SelectItem>
                                                        <SelectItem value="flow">Start a Flow</SelectItem>
                                                        <SelectItem value="latest_sermon">Latest Sermon</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                        {button.action_type === 'link' && (
                                            <div>
                                                <Label>Action Value (URL)</Label>
                                                <Input 
                                                    value={button.action_value} 
                                                    onChange={(e) => handleQuickActionButtonChange(index, 'action_value', e.target.value)}
                                                    placeholder="https://yourchurch.com/visit"
                                                />
                                            </div>
                                        )}
                                        {button.action_type === 'latest_sermon' && (
                                            <div>
                                                <Label>Sermon URL</Label>
                                                <Input 
                                                    value={button.action_value} 
                                                    onChange={(e) => handleQuickActionButtonChange(index, 'action_value', e.target.value)}
                                                    placeholder="https://youtube.com/watch?v=..."
                                                />
                                            </div>
                                        )}
                                        {button.action_type === 'flow' && (
                                            <div>
                                            <Label>Action Value (Flow)</Label>
                                            <Select value={button.action_value} onValueChange={(val) => handleQuickActionButtonChange(index, 'action_value', val)}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select a flow..."/>
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {availableFlows.length === 0 ? (
                                                        <SelectItem value={null} disabled>No flows available</SelectItem>
                                                    ) : (
                                                        availableFlows.map(flow => (
                                                            <SelectItem key={flow.id} value={flow.id}>{flow.name}</SelectItem>
                                                        ))
                                                    )}
                                                </SelectContent>
                                            </Select>
                                            </div>
                                        )}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <Label>Button Style</Label>
                                                <RadioGroup value={button.style || 'outline'} onValueChange={(val) => handleQuickActionButtonChange(index, 'style', val)} className="flex gap-4 pt-2">
                                                    <div className="flex items-center space-x-2">
                                                        <RadioGroupItem value="outline" id={`style-outline-${index}`} />
                                                        <Label htmlFor={`style-outline-${index}`}>Outline</Label>
                                                    </div>
                                                    <div className="flex items-center space-x-2">
                                                        <RadioGroupItem value="solid" id={`style-solid-${index}`} />
                                                        <Label htmlFor={`style-solid-${index}`}>Solid</Label>
                                                    </div>
                                                </RadioGroup>
                                            </div>
                                            <div>
                                                <Label>Button Color</Label>
                                                <ColorPicker color={button.color || '#3B82F6'} onChange={(c) => handleQuickActionButtonChange(index, 'color', c)} />
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            )})}
                             <Button variant="outline" onClick={addQuickActionButton}><PlusCircle className="w-4 h-4 mr-2"/>Add Button</Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><MessageCircleIcon className="w-5 h-5 text-slate-500"/>Live Chat & Handoff</CardTitle>
                            <CardDescription>Configure settings for allowing users to chat with a human.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                <div>
                                    <Label htmlFor="handoff-enabled">Enable Human Handoff</Label>
                                    <p className="text-xs text-slate-500">Allow users to request to speak with a person.</p>
                                </div>
                                <Switch id="handoff-enabled" checked={settings.live_chat_config?.human_handoff_enabled} onCheckedChange={(val) => handleLiveChatConfigChange('human_handoff_enabled', val)} />
                             </div>
                             {settings.live_chat_config?.human_handoff_enabled && (
                                 <div className="space-y-4 pt-2">
                                     <div>
                                        <Label>Unavailable Message</Label>
                                        <Textarea value={settings.live_chat_config.handoff_unavailable_message} onChange={(e) => handleLiveChatConfigChange('handoff_unavailable_message', e.target.value)} placeholder="Sorry, no one is available to chat right now."/>
                                        <p className="text-xs text-slate-500 mt-1">This message is shown when a user requests a human outside of business hours.</p>
                                     </div>
                                     <div>
                                        <Label>Business Hours for Live Chat</Label>
                                        <div className="space-y-2 rounded-lg border p-3">
                                            {settings.live_chat_config.business_hours.map((day, index) => (
                                                <div key={index} className="grid grid-cols-4 items-center gap-3">
                                                    <div className="flex items-center gap-2 col-span-1">
                                                        <Switch id={`hours-enabled-${index}`} checked={day.enabled} onCheckedChange={(val) => handleBusinessHoursChange(index, 'enabled', val)} />
                                                        <Label htmlFor={`hours-enabled-${index}`}>{day.day}</Label>
                                                    </div>
                                                    <div className="col-span-3 flex items-center gap-2">
                                                        <Input type="time" value={day.start_time} onChange={e => handleBusinessHoursChange(index, 'start_time', e.target.value)} disabled={!day.enabled} />
                                                        <span>-</span>
                                                        <Input type="time" value={day.end_time} onChange={e => handleBusinessHoursChange(index, 'end_time', e.target.value)} disabled={!day.enabled} />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                     </div>
                                 </div>
                             )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Tv className="w-5 h-5 text-slate-500"/>Live Stream</CardTitle>
                            <CardDescription>Integrate your church's live stream directly into the chatbot.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                <div>
                                    <Label htmlFor="livestream-enabled">Show Live Stream Button</Label>
                                    <p className="text-xs text-slate-500">Adds a dynamic "Live" or "Latest Sermon" button to the chat footer.</p>
                                </div>
                                <Switch id="livestream-enabled" checked={settings.livestream_integration_enabled} onCheckedChange={(val) => handleFieldChange('livestream_integration_enabled', val)} />
                             </div>
                             {settings.livestream_integration_enabled && (
                                 <div className="space-y-2">
                                     <Label htmlFor="latest-sermon-url">Latest Sermon URL</Label>
                                     <Input id="latest-sermon-url" value={settings.latest_sermon_url} onChange={(e) => handleFieldChange('latest_sermon_url', e.target.value)} placeholder="https://youtube.com/watch?v=..."/>
                                     <p className="text-xs text-slate-500">This link will be used when you are not live.</p>
                                 </div>
                             )}
                        </CardContent>
                    </Card>

                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Layers className="w-5 h-5"/>Integrations & Channels</CardTitle>
                            <CardDescription>Connect your chatbot to other tools and platforms. (Coming Soon)</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <Button variant="outline" className="justify-start gap-2" disabled><Calendar className="w-4 h-4"/> Calendly</Button>
                                <Button variant="outline" className="justify-start gap-2" disabled><img src="https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Google_Drive_logo.svg/24px-Google_Drive_logo.svg.png" alt="Gdrive" className="w-4 h-4"/> Google Drive</Button>
                                <Button variant="outline" className="justify-start gap-2" disabled><img src="https://www.vectorlogo.zone/logos/messenger/messenger-icon.svg" alt="Messenger" className="w-4 h-4"/> Messenger</Button>
                                <Button variant="outline" className="justify-start gap-2" disabled><img src="https://www.vectorlogo.zone/logos/whatsapp/whatsapp-icon.svg" alt="Whatsapp" className="w-4 h-4"/> WhatsApp</Button>
                                 <Button variant="outline" className="justify-start gap-2" disabled><img src="https://www.vectorlogo.zone/logos/mailchimp/mailchimp-icon.svg" alt="Mailchimp" className="w-4 h-4"/> Mailchimp</Button>
                             </div>
                        </CardContent>
                    </Card>

                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><BarChart2 className="w-5 h-5"/>Analytics</CardTitle>
                             <CardDescription>Track your chatbot's performance and gain insights. (Coming Soon)</CardDescription>
                        </CardHeader>
                        <CardContent className="text-center text-slate-500 py-8">
                            <p>Analytics dashboard will be available here.</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>AI Provider</CardTitle>
                            <CardDescription>Connect your own AI model provider (e.g., OpenAI, Gemini).</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Select value={settings.ai_provider} onValueChange={(val) => handleFieldChange('ai_provider', val)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="default">Default (heroOS Provided)</SelectItem>
                                    <SelectItem value="openai">OpenAI</SelectItem>
                                    <SelectItem value="gemini">Google Gemini</SelectItem>
                                </SelectContent>
                            </Select>
                            {settings.ai_provider !== 'default' && (
                                 <div>
                                    <Label>API Key</Label>
                                    <Input type="password" value={settings.provider_api_key} onChange={e => handleFieldChange('provider_api_key', e.target.value)} placeholder="Enter your API key..."/>
                                 </div>
                            )}
                        </CardContent>
                    </Card>
                    
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Code className="w-5 h-5"/>Embed on Your Website</CardTitle>
                            <CardDescription>Copy and paste this code snippet onto your website where you want the chatbot to appear.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <pre className="bg-slate-800 text-slate-100 p-3 rounded-md text-xs whitespace-pre-wrap">{embedCode}</pre>
                            <Button variant="ghost" size="sm" className="mt-2" onClick={() => {
                                navigator.clipboard.writeText(embedCode);
                                toast.success('Embed code copied!');
                            }}>
                                Copy Code
                            </Button>
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-1">
                    <Card className="sticky top-6">
                        <CardHeader>
                            <CardTitle>Live Preview</CardTitle>
                             <CardDescription>Test your chatbot here. Click "Save Settings" to apply new training data.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex justify-center">
                            <InteractiveChatPreview client={client} settings={settings} key={client?.id}/>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
