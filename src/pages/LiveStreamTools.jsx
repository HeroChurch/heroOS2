import React, { useState, useEffect, useCallback } from 'react';
import { Client, User, LiveStreamSession, LiveStreamChat } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2, PlayCircle, StopCircle, RefreshCw, Send, Radio, MessageSquare, Copy } from 'lucide-react';

const ChatMessage = ({ message }) => (
    <div className="p-2 rounded-md bg-white border mb-2">
        <p className="font-semibold text-sm">{message.participant_name}</p>
        <p className="text-slate-700">{message.message}</p>
        <p className="text-xs text-slate-400 mt-1">{new Date(message.created_date).toLocaleTimeString()}</p>
    </div>
);

export default function LiveStreamToolsPage() {
    const [client, setClient] = useState(null);
    const [session, setSession] = useState(null);
    const [chatMessages, setChatMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [streamTitle, setStreamTitle] = useState('Sunday Service');
    const [streamUrl, setStreamUrl] = useState('');

    const fetchChatMessages = useCallback(async (sessionId) => {
        if (!sessionId) return;
        try {
            const messages = await LiveStreamChat.filter({ stream_id: sessionId }, '-created_date', 50);
            setChatMessages(messages);
        } catch (error) {
            console.error("Failed to fetch chat messages", error);
        }
    }, []);

    const loadData = useCallback(async () => {
        try {
            const user = await User.me();
            const clientData = await Client.get(user.client_id);
            setClient(clientData);

            const activeSessions = await LiveStreamSession.filter({ client_id: clientData.id, is_active: true });
            if (activeSessions.length > 0) {
                setSession(activeSessions[0]);
                fetchChatMessages(activeSessions[0].id);
            }
        } catch (error) {
            toast.error("Failed to load live stream data.");
        } finally {
            setIsLoading(false);
        }
    }, [fetchChatMessages]);

    useEffect(() => {
        loadData();
        const interval = setInterval(() => {
            if(session) fetchChatMessages(session.id);
        }, 5000); // Poll for new messages every 5 seconds
        return () => clearInterval(interval);
    }, [loadData, session, fetchChatMessages]);

    const startStream = async () => {
        setIsSubmitting(true);
        try {
            const newSession = await LiveStreamSession.create({
                client_id: client.id,
                title: streamTitle,
                stream_url: streamUrl,
                is_active: true,
                start_time: new Date().toISOString(),
            });
            setSession(newSession);
            toast.success("Stream session started!");
        } catch (error) {
            toast.error("Failed to start stream.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const stopStream = async () => {
        if (!session) return;
        setIsSubmitting(true);
        try {
            await LiveStreamSession.update(session.id, { is_active: false, end_time: new Date().toISOString() });
            setSession(null);
            setChatMessages([]);
            toast.info("Stream session ended.");
        } catch (error) {
            toast.error("Failed to stop stream.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const sendChatMessage = async () => {
        if (!newMessage.trim() || !session) return;
        const user = await User.me();
        try {
            await LiveStreamChat.create({
                client_id: client.id,
                stream_id: session.id,
                participant_name: user.full_name || 'Church Staff',
                message: newMessage,
                is_staff: true,
            });
            setNewMessage('');
            fetchChatMessages(session.id);
        } catch (error) {
            toast.error("Failed to send message.");
        }
    };

    if (isLoading) {
        return <div className="p-6 text-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold">Live Stream Tools</h1>

            {!session ? (
                <Card>
                    <CardHeader>
                        <CardTitle>Start a New Live Stream Session</CardTitle>
                        <CardDescription>Create a session to enable live chat and moderation tools for your stream.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label htmlFor="stream-title">Stream Title</Label>
                            <Input id="stream-title" value={streamTitle} onChange={e => setStreamTitle(e.target.value)} />
                        </div>
                        <div>
                            <Label htmlFor="stream-url">Stream URL (YouTube, Vimeo, etc.)</Label>
                            <Input id="stream-url" value={streamUrl} onChange={e => setStreamUrl(e.target.value)} placeholder="https://youtube.com/live/..." />
                        </div>
                        <Button onClick={startStream} disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <PlayCircle className="w-4 h-4 mr-2" />}
                            Go Live
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-6">
                         <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Radio className="w-5 h-5 text-red-500 animate-pulse" />
                                        {session.title}
                                    </div>
                                    <Button onClick={stopStream} variant="destructive" size="sm" disabled={isSubmitting}>
                                        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <StopCircle className="w-4 h-4" />}
                                    </Button>
                                </CardTitle>
                                <CardDescription>Stream is active. Started at {new Date(session.start_time).toLocaleString()}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Label>Public Stream Page</Label>
                                <div className="flex gap-2">
                                    <Input value={`${window.location.origin}/PublicLiveStream?session_id=${session.id}`} readOnly />
                                    <Button variant="outline" size="icon" onClick={() => {navigator.clipboard.writeText(`${window.location.origin}/PublicLiveStream?session_id=${session.id}`); toast.success("Link copied!")}}><Copy className="w-4 h-4"/></Button>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Stream Preview</CardTitle>
                            </CardHeader>
                            <CardContent>
                               {session.stream_url ? (
                                    <div className="aspect-video bg-black rounded-lg">
                                        <iframe
                                            className="w-full h-full rounded-lg"
                                            src={session.stream_url.replace("watch?v=", "embed/")}
                                            title="YouTube video player"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                        ></iframe>
                                    </div>
                               ) : (
                                   <div className="aspect-video bg-slate-100 rounded-lg flex items-center justify-center">
                                       <p className="text-slate-500">No stream URL provided.</p>
                                   </div>
                               )}
                            </CardContent>
                        </Card>
                    </div>
                    <Card className="flex flex-col">
                        <CardHeader>
                            <CardTitle className="flex items-center justify-between">
                                Live Chat
                                <Button variant="ghost" size="icon" onClick={() => fetchChatMessages(session.id)}><RefreshCw className="w-4 h-4" /></Button>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex-grow overflow-y-auto bg-slate-50 p-2">
                            {chatMessages.length > 0 ? (
                                chatMessages.map(msg => <ChatMessage key={msg.id} message={msg} />)
                            ) : (
                                <p className="text-center text-sm text-slate-500 py-4">No messages yet.</p>
                            )}
                        </CardContent>
                        <div className="p-4 border-t">
                            <div className="flex gap-2">
                                <Input value={newMessage} onChange={e => setNewMessage(e.target.value)} placeholder="Send a message as staff..." onKeyDown={e => e.key === 'Enter' && sendChatMessage()} />
                                <Button onClick={sendChatMessage}><Send className="w-4 h-4" /></Button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}