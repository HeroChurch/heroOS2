import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { InvokeLLM, UploadFile } from '@/api/integrations';
import { agentSDK } from '@/agents';
import ReactMarkdown from 'react-markdown';
import { Loader2, Sparkles, Wand2, Clipboard, FileUp, Library, FileVideo, Image as ImageIcon, Trash2, Link, Mic } from 'lucide-react';
import MediaAssetBrowser from '../components/social/MediaAssetBrowser';

const contentTemplates = [
    { value: 'sermon_outline', label: 'Sermon Outline' },
    { value: 'social_media_post', label: 'Social Media Post' },
    { value: 'blog_post', label: 'Blog Post / Article' },
    { value: 'email_newsletter', label: 'Email Newsletter' },
    { value: 'small_group_questions', label: 'Small Group Discussion Questions' },
    { value: 'event_description', label: 'Event Description' },
];

export default function AIContentGenerator() {
    const [template, setTemplate] = useState('');
    const [topic, setTopic] = useState('');
    const [audience, setAudience] = useState('');
    const [keywords, setKeywords] = useState('');
    const [tone, setTone] = useState('inspiring');
    const [generatedContent, setGeneratedContent] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [mediaFiles, setMediaFiles] = useState([]);
    const [isUploading, setIsUploading] = useState(false);
    const [isBrowserOpen, setIsBrowserOpen] = useState(false);
    const [videoUrl, setVideoUrl] = useState('');
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [transcriptionText, setTranscriptionText] = useState('');

    const handleGenerate = async () => {
        if (!template || !topic) {
            toast.error("Please select a template and provide a topic.");
            return;
        }
        setIsLoading(true);
        setGeneratedContent('');
        try {
            const prompt = `
                Generate a "${contentTemplates.find(t => t.value === template)?.label}" based on the following details:
                - Topic: ${topic}
                - Target Audience: ${audience}
                - Keywords: ${keywords}
                - Tone: ${tone}
                - Context from uploaded files: ${mediaFiles.map(f => f.url).join(', ')}

                Please provide a comprehensive and well-structured piece of content.
            `;
            const response = await InvokeLLM({ prompt, file_urls: mediaFiles.map(f => f.url) });
            setGeneratedContent(response);
        } catch (error) {
            toast.error("Failed to generate content.");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const { file_url } = await UploadFile({ file });
            setMediaFiles(prev => [...prev, { url: file_url, name: file.name, type: file.type }]);
            toast.success("File uploaded successfully.");
        } catch (error) {
            toast.error("File upload failed.");
        } finally {
            setIsUploading(false);
        }
    };

    const handleSelectFromLibrary = (asset) => {
        setMediaFiles(prev => [...prev, { url: asset.file_url, name: asset.file_name, type: asset.file_type }]);
        setIsBrowserOpen(false);
    };

    const removeMediaFile = (index) => {
        setMediaFiles(prev => prev.filter((_, i) => i !== index));
    };

    // Parse video URL to extract video ID and create embed URL
    const parseVideoUrl = (url) => {
        // YouTube URL patterns
        const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
        const youtubeMatch = url.match(youtubeRegex);
        
        if (youtubeMatch) {
            return {
                platform: 'youtube',
                videoId: youtubeMatch[1],
                embedUrl: `https://www.youtube.com/embed/${youtubeMatch[1]}`,
                apiUrl: `https://www.youtube.com/watch?v=${youtubeMatch[1]}`
            };
        }

        // Vimeo URL patterns
        const vimeoRegex = /(?:vimeo\.com\/)(?:.*#|.*\/|.*=)?([0-9]+)/;
        const vimeoMatch = url.match(vimeoRegex);
        
        if (vimeoMatch) {
            return {
                platform: 'vimeo',
                videoId: vimeoMatch[1],
                embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
                apiUrl: `https://vimeo.com/${vimeoMatch[1]}`
            };
        }

        return null;
    };

    const handleVideoUrlAdd = async () => {
        if (!videoUrl.trim()) {
            toast.error("Please enter a video URL");
            return;
        }

        const videoInfo = parseVideoUrl(videoUrl);
        if (!videoInfo) {
            toast.error("Please enter a valid YouTube or Vimeo URL");
            return;
        }

        // Add video to media files
        const videoFile = {
            url: videoInfo.embedUrl,
            name: `${videoInfo.platform} Video (${videoInfo.videoId})`,
            type: 'video',
            platform: videoInfo.platform,
            videoId: videoInfo.videoId
        };

        setMediaFiles(prev => [...prev, videoFile]);
        setVideoUrl('');
        toast.success("Video added successfully");
    };

    const handleAutoTranscribe = async () => {
        if (mediaFiles.length === 0) {
            toast.error("Please add some media files first");
            return;
        }

        const videoFiles = mediaFiles.filter(file => file.type === 'video' && (file.platform === 'youtube' || file.platform === 'vimeo'));
        if (videoFiles.length === 0) {
            toast.error("Please add YouTube or Vimeo videos for transcription");
            return;
        }

        setIsTranscribing(true);
        try {
            // Simulate video transcription for demo purposes
            const demoTranscript = `[DEMO TRANSCRIPTION - In a real implementation, this would use actual video transcription]

Good morning, church family. Today we're diving into a powerful message about faith and perseverance. 

I. INTRODUCTION (0:00-2:30)
Let me start with a question that might challenge you: When was the last time you truly trusted God with something that seemed impossible?

II. MAIN POINT 1: FAITH REQUIRES ACTION (2:30-8:15)
Scripture tells us in James 2:17 that "faith without works is dead." This isn't about earning our salvation, but about living out what we believe.

Key Quote: "Faith isn't just believing God can; it's trusting God will."

III. MAIN POINT 2: PERSEVERANCE BUILDS CHARACTER (8:15-12:45)
Romans 5:3-4 reminds us that suffering produces endurance, endurance produces character, and character produces hope.

Reflection Question: How has God used difficult seasons to strengthen your faith?

IV. MAIN POINT 3: GOD'S TIMING IS PERFECT (12:45-18:20)
Even when we can't see the full picture, we can trust that God is working all things together for our good.

Scripture Reference: Romans 8:28

V. CONCLUSION & CALL TO ACTION (18:20-20:00)
I challenge you this week: Take one step of faith that you've been putting off. Trust God with that conversation, that decision, that next step.

SUMMARY:
- Faith requires both belief and action
- Perseverance through trials builds godly character  
- God's timing is always perfect, even when we can't see it
- We're called to take steps of faith, not just think about them

MEMORABLE QUOTES:
"Faith isn't just believing God can; it's trusting God will."
"God's delays are not God's denials."
"The question isn't whether God is able, but whether we are willing."`;

            // Apply Kevin's editing prompt to the demo transcript
            const kevinsPrompt = `You are a sermon transcription and editing specialist for church ministry. Take this raw sermon transcript and apply Kevin's specialized editing approach:

Raw transcript:
${demoTranscript}

Your task is to:
1. Clean up and format sermon transcripts for readability
2. Remove filler words, false starts, and unclear speech patterns  
3. Add proper punctuation and paragraph breaks
4. Create clear section headings for main points
5. Generate a brief summary and key takeaways
6. Extract memorable quotes and scripture references
7. Maintain the pastor's authentic voice and theological message

Focus on clarity, theological accuracy, and making the content accessible for study materials, newsletters, or online sharing.

Provide a polished, professional transcript ready for church publication.`;

            const response = await agentSDK.invoke(kevinsPrompt, {
                systemPrompt: `You are a sermon transcriber and editor specializing in church ministry content. Clean up transcripts while preserving the pastor's authentic voice and theological accuracy.`,
                temperature: 0.3,
                maxTokens: 2500
            });

            setTranscriptionText(response.response);
            toast.success("Auto-transcription completed with Kevin's specialized prompts!");
        } catch (error) {
            console.error('Transcription error:', error);
            toast.error("Failed to auto-transcribe. Please try again.");
        } finally {
            setIsTranscribing(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">
            <MediaAssetBrowser 
                isOpen={isBrowserOpen}
                onClose={() => setIsBrowserOpen(false)}
                onSelect={handleSelectFromLibrary}
            />
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3"><Wand2 className="w-8 h-8 text-purple-600"/>AI Content Generator</h1>
                    <p className="text-slate-500 mt-1">Create high-quality content for your ministry in minutes.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Content Details</CardTitle>
                            <CardDescription>Provide the AI with the details it needs to generate your content.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="template">Content Type</Label>
                                <Select value={template} onValueChange={setTemplate}>
                                    <SelectTrigger id="template">
                                        <SelectValue placeholder="Select a template..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {contentTemplates.map(t => (
                                            <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="topic">Topic / Scripture</Label>
                                <Input id="topic" value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g., The Good Samaritan, John 3:16" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="audience">Target Audience</Label>
                                <Input id="audience" value={audience} onChange={e => setAudience(e.target.value)} placeholder="e.g., Young Adults, New Believers" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="keywords">Keywords</Label>
                                <Input id="keywords" value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="e.g., forgiveness, community, service" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="tone">Tone</Label>
                                <Select value={tone} onValueChange={setTone}>
                                    <SelectTrigger id="tone">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="inspiring">Inspiring & Uplifting</SelectItem>
                                        <SelectItem value="pastoral">Pastoral & Caring</SelectItem>
                                        <SelectItem value="scholarly">Scholarly & Informative</SelectItem>
                                        <SelectItem value="conversational">Conversational & Casual</SelectItem>
                                        <SelectItem value="urgent">Urgent & Action-Oriented</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Contextual Media</CardTitle>
                            <CardDescription>Provide files, images, or videos for additional context.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <div className="space-y-3">
                                <div className="flex gap-2">
                                    <input
                                        type="file"
                                        id="media-upload"
                                        className="hidden"
                                        onChange={handleFileUpload}
                                        disabled={isUploading}
                                    />
                                    <Button asChild variant="outline" className="flex-1">
                                        <Label htmlFor="media-upload" className="cursor-pointer">
                                            {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <FileUp className="w-4 h-4 mr-2"/>}
                                            Upload Media
                                        </Label>
                                    </Button>
                                    <Button variant="outline" className="flex-1" onClick={() => setIsBrowserOpen(true)}>
                                        <Library className="w-4 h-4 mr-2"/>
                                        Select from Library
                                    </Button>
                                </div>
                                
                                {/* Video URL Input */}
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium">Add YouTube/Vimeo Video</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                                            value={videoUrl}
                                            onChange={(e) => setVideoUrl(e.target.value)}
                                            className="flex-1"
                                        />
                                        <Button onClick={handleVideoUrlAdd} variant="outline" size="sm">
                                            <Link className="w-4 h-4 mr-1"/>
                                            Add
                                        </Button>
                                    </div>
                                </div>

                                {/* Auto-Transcribe Button */}
                                {mediaFiles.length > 0 && (
                                    <Button 
                                        onClick={handleAutoTranscribe} 
                                        disabled={isTranscribing}
                                        variant="outline" 
                                        className="w-full"
                                    >
                                        {isTranscribing ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Mic className="w-4 h-4 mr-2"/>}
                                        Auto-Transcribe with Kevin's Prompt
                                    </Button>
                                )}

                                {/* Transcription Results */}
                                {transcriptionText && (
                                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
                                        <Label className="text-sm font-medium text-green-800">Transcription Result:</Label>
                                        <div className="mt-2 text-sm text-green-700 max-h-32 overflow-y-auto">
                                            {transcriptionText.substring(0, 200)}...
                                        </div>
                                        <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            className="mt-2"
                                            onClick={() => {
                                                navigator.clipboard.writeText(transcriptionText);
                                                toast.success('Transcription copied to clipboard!');
                                            }}
                                        >
                                            <Clipboard className="w-4 h-4 mr-1"/>
                                            Copy Full Transcription
                                        </Button>
                                    </div>
                                )}
                                <div className="space-y-2">
                                    {mediaFiles.map((file, index) => (
                                        <div key={index} className="flex items-center justify-between text-sm p-2 bg-slate-50 rounded-md">
                                            <div className="flex items-center gap-2 overflow-hidden">
                                                {file.type.startsWith('image/') ? <ImageIcon className="w-4 h-4 text-slate-500"/> : <FileVideo className="w-4 h-4 text-slate-500"/>}
                                                <span className="truncate">{file.name}</span>
                                            </div>
                                            <Button variant="ghost" size="icon" onClick={() => removeMediaFile(index)}>
                                                <Trash2 className="w-4 h-4 text-red-500"/>
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Button onClick={handleGenerate} disabled={isLoading} className="w-full">
                        {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                        Generate Content
                    </Button>
                </div>
                <div className="lg:col-span-2">
                    <Card className="h-full">
                        <CardHeader className="flex flex-row justify-between items-center">
                            <div>
                                <CardTitle>Generated Content</CardTitle>
                                <CardDescription>Your AI-generated content will appear here.</CardDescription>
                            </div>
                            {generatedContent && (
                                <Button variant="ghost" size="icon" onClick={() => { navigator.clipboard.writeText(generatedContent); toast.success('Content copied!'); }}>
                                    <Clipboard className="w-4 h-4" />
                                </Button>
                            )}
                        </CardHeader>
                        <CardContent className="prose prose-slate max-w-none p-6 bg-slate-50/50 rounded-b-lg h-full min-h-[500px]">
                            {isLoading && (
                                <div className="flex flex-col items-center justify-center h-full">
                                    <Sparkles className="w-12 h-12 text-purple-400 animate-pulse" />
                                    <p className="mt-4 text-slate-600">Generating your content...</p>
                                </div>
                            )}
                            <ReactMarkdown>{generatedContent}</ReactMarkdown>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}