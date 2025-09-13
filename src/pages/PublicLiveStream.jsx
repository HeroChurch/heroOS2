
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LiveStreamSession, LiveStreamChat, Client, LiveStreamSignUp } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardContent, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Send, User, Bot, Shield, Loader2, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { postChatMessage } from '@/api/functions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { moderateMessage } from '@/api/functions';

export default function PublicLiveStreamPage() {
    const [searchParams] = useSearchParams();
    const [client, setClient] = useState(null);
    const [session, setSession] = useState(null);
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Renamed and new states for participant info and join status
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [hasJoined, setHasJoined] = useState(false);

    const [newMessage, setNewMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const chatEndRef = useRef(null);

    const [isModerator, setIsModerator] = useState(false);
    const [showModeratorLogin, setShowModeratorLogin] = useState(false);
    // Renamed state for moderator passcode
    const [moderatorPasscode, setModeratorPasscode] = useState('');

    const clientId = searchParams.get('client_id');
    const streamId = searchParams.get('stream_id');

    const fetchMessages = useCallback(async (currentStreamId) => {
        try {
            const chatMessages = await LiveStreamChat.filter({
                stream_id: currentStreamId,
                status: 'approved'
            }, '-timestamp', 100);
            setMessages(chatMessages.reverse());
        } catch (error) {
            console.error('Error fetching chat messages:', error);
        }
    }, []);

    // Effect to load initial client and session data
    useEffect(() => {
        if (!clientId) {
            setIsLoading(false);
            return;
        }

        const loadInitialData = async () => {
            setIsLoading(true);
            try {
                const clientData = await Client.get(clientId);
                setClient(clientData);

                let activeSession = null;
                if (streamId) {
                    activeSession = await LiveStreamSession.get(streamId);
                } else {
                    const sessions = await LiveStreamSession.filter({ client_id: clientId, is_active: true });
                    if (sessions.length > 0) {
                        activeSession = sessions[0];
                    }
                }
                setSession(activeSession);

                // Messages are now fetched only after a user has joined via handleJoin
            } catch (error) {
                toast.error("Failed to load stream data.");
                console.error(error);
            }
            setIsLoading(false);
        };

        loadInitialData();

        // Poll for new messages only if user has joined and session exists
        const interval = setInterval(() => {
            if (session && hasJoined) {
                fetchMessages(session.id);
            }
        }, 5000); // Poll for new messages every 5 seconds

        return () => clearInterval(interval);

    }, [clientId, streamId, fetchMessages, session, hasJoined]); // Added hasJoined to dependencies

    // Effect to check local storage for existing user info and moderator status
    useEffect(() => {
        if (!streamId) return; // Ensure streamId is available for localStorage key

        const storedName = localStorage.getItem(`heroos_chat_name_${streamId}`);
        // If we want to pre-fill email/phone, we'd store and retrieve them similarly
        // const storedEmail = localStorage.getItem(`heroos_chat_email_${streamId}`);
        // const storedPhone = localStorage.getItem(`heroos_chat_phone_${streamId}`);

        if (storedName) {
            setName(storedName);
            // setEmail(storedEmail || ''); // Pre-fill if stored
            // setPhone(storedPhone || ''); // Pre-fill if stored
            setHasJoined(true);
        }
        const modStatus = localStorage.getItem('heroos_is_moderator');
        if (modStatus === 'true') {
            setIsModerator(true);
        }
    }, [streamId]); // Dependency on streamId for unique local storage key

    // Scroll to bottom of chat when messages update
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Handle user joining the chat
    const handleJoin = async (e) => {
        e.preventDefault();
        if (!name.trim()) {
            toast.error("Please enter your name.");
            return;
        }
        if (!session || !streamId || !clientId) {
            toast.error("Stream data not fully loaded. Please wait.");
            return;
        }

        localStorage.setItem(`heroos_chat_name_${streamId}`, name); // Store name specific to streamId
        // Optionally store email/phone if desired for pre-filling later
        // localStorage.setItem(`heroos_chat_email_${streamId}`, email);
        // localStorage.setItem(`heroos_chat_phone_${streamId}`, phone);

        setHasJoined(true); // Update state immediately to show chat interface
        toast.success(`Welcome to the chat, ${name}!`);

        try {
            await LiveStreamSignUp.create({
                client_id: clientId,
                live_stream_session_id: streamId,
                name,
                email,
                phone,
            });
            // After successful join, fetch initial messages
            fetchMessages(session.id);
        } catch (error) {
            console.error("Failed to record sign-up:", error);
            // User can still chat even if signup record fails for now
        }
    };

    // Handle sending a chat message with moderation
    const handleSendMessage = async (e) => {
        e.preventDefault();
        // Ensure message is not empty, session exists, not already sending, and user has joined
        if (!newMessage.trim() || !session || isSending || !hasJoined) return;

        setIsSending(true);

        try {
            // New Moderation Step
            const { data: moderationResult } = await moderateMessage({ message: newMessage });

            if (!moderationResult.approved) {
                toast.error(`Message not sent: ${moderationResult.reason || 'Content violates community guidelines.'}`);
                setNewMessage(''); // Clear message input
                setIsSending(false); // Reset sending state
                return; // Stop execution
            }

            const messageData = {
                client_id: clientId,
                stream_id: session.id,
                participant_name: name, // Use `name` from state
                participant_email: email, // Use `email` from state
                message: moderationResult.filtered_message, // Use filtered message content
                is_staff: isModerator,
            };

            await postChatMessage(messageData);
            setNewMessage(''); // Clear message input after sending
            fetchMessages(session.id); // Refresh messages to show the new one
        } catch (error) {
            toast.error("Failed to send message.");
            console.error("Error sending message:", error);
        } finally {
            setIsSending(false);
        }
    };

    // Handle moderator login
    const handleModeratorLogin = () => {
        if(client && client.live_chat_config?.moderator_code === moderatorPasscode) { // Use moderatorPasscode
            setIsModerator(true);
            localStorage.setItem('heroos_is_moderator', 'true');
            setShowModeratorLogin(false);
            toast.success("Moderator access granted.");
        } else {
            toast.error("Invalid moderator code.");
        }
    };

    // Handle moderator actions like deleting a message
    const handleModeratorAction = async (action, messageId) => {
        if (!isModerator) return;

        if (action === 'delete') {
            await LiveStreamChat.delete(messageId);
            setMessages(prev => prev.filter(m => m.id !== messageId));
            toast.success("Message deleted.");
        }
    };

    // Post a Call-to-Action message to the chat
    const postCtaToChat = async (cta) => {
        if (!isModerator || !session) return; // Ensure session exists before posting
        const message = `Check us out on ${cta.platform}! ${cta.url}`;
        try {
            await postChatMessage({
                client_id: clientId,
                stream_id: session.id,
                participant_name: client.live_chat_config?.moderator_name || 'Moderator',
                message,
                is_staff: true,
                custom_data: { type: 'cta', ...cta }
            });
            fetchMessages(session.id);
        } catch (error) {
            toast.error("Failed to post CTA.");
            console.error("Error posting CTA:", error);
        }
    };

    // Render message content, especially for CTA types
    const renderMessageContent = (message) => {
        if (message.custom_data?.type === 'cta') {
            return (
                <a href={message.custom_data.url} target="_blank" rel="noopener noreferrer" className="inline-block bg-blue-500 text-white font-bold py-2 px-4 rounded hover:bg-blue-600 transition-colors">
                    Follow on {message.custom_data.platform}
                </a>
            );
        }
        return message.message;
    };

    // Show loading spinner while data is being fetched
    if (isLoading) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }

    // If user has not joined, show the join form
    if (!hasJoined) {
        return (
            <div className="flex items-center justify-center h-screen bg-slate-100">
                <Card className="w-full max-w-md mx-4">
                    <CardHeader>
                        <CardTitle>Join the Conversation</CardTitle>
                        <CardDescription>Enter your details to join the live chat and connect with our community.</CardDescription>
                    </CardHeader>
                    <form onSubmit={handleJoin}>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Your Name</Label>
                                <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" required />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="email">Email (Optional)</Label>
                                <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="phone">Phone (Optional)</Label>
                                <Input id="phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="(555) 123-4567" />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" className="w-full">Join Chat</Button>
                        </CardFooter>
                    </form>
                </Card>
            </div>
        );
    }

    // If client or session data is missing after loading (and user has joined)
    if (!client || !session) {
        return <div className="flex h-screen items-center justify-center text-red-500">Stream not found or is not active.</div>;
    }

    return (
        <div className="flex flex-col lg:flex-row h-screen bg-slate-100">
            {/* Video Player */}
            <div className="lg:flex-1 bg-black flex items-center justify-center">
                {session.stream_url ? (
                    <iframe
                        src={session.stream_url.replace('watch?v=', 'embed/')}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-in; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full"
                    ></iframe>
                ) : (
                    <div className="text-white">Stream coming soon...</div>
                )}
            </div>

            {/* Chat */}
            <div className="lg:w-96 flex flex-col bg-white">
                <Card className="flex-1 flex flex-col border-0 rounded-none">
                    <CardHeader className="border-b">
                        <CardTitle className="flex justify-between items-center">
                            {session.title}
                             <Button variant="ghost" size="sm" onClick={() => setShowModeratorLogin(true)}><Shield className="w-4 h-4 mr-1"/>Mod</Button>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.map(msg => (
                            <div key={msg.id} className="flex gap-2 group">
                                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-500 text-sm">
                                    {msg.participant_name.charAt(0)}
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold">
                                        {msg.participant_name}
                                        {msg.is_staff && <Badge variant="secondary" className="ml-2">Staff</Badge>}
                                    </p>
                                    <p className="text-sm text-slate-700 whitespace-pre-wrap">{renderMessageContent(msg)}</p>
                                </div>
                                {isModerator && (
                                     <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button variant="ghost" size="icon" onClick={() => handleModeratorAction('delete', msg.id)} className="h-6 w-6 text-red-500 hover:bg-red-100">
                                            <Trash2 className="w-3 h-3"/>
                                        </Button>
                                    </div>
                                )}
                            </div>
                        ))}
                        <div ref={chatEndRef} />
                    </CardContent>

                    {/* Chat input form (always visible if hasJoined is true, due to early return) */}
                    <div className="p-4 border-t">
                        {isModerator && client?.social_media_settings?.live_stream_cta_links?.length > 0 && (
                            <div className="mb-2 flex flex-wrap gap-2">
                                 <p className="text-xs text-slate-500 w-full mb-1">Post CTA:</p>
                                {client.social_media_settings.live_stream_cta_links.map((cta, i) => (
                                    <Button key={i} size="sm" variant="outline" onClick={() => postCtaToChat(cta)}>
                                        {cta.platform}
                                    </Button>
                                ))}
                            </div>
                        )}
                        <form onSubmit={handleSendMessage} className="flex gap-2">
                            <Input
                                value={newMessage}
                                onChange={e => setNewMessage(e.target.value)}
                                placeholder="Type a message..."
                                disabled={isSending}
                                maxLength={client?.live_chat_config?.max_message_length || 280}
                            />
                            <Button type="submit" disabled={isSending}>
                                {isSending ? <Loader2 className="w-4 h-4 animate-spin"/> : <Send className="w-4 h-4"/>}
                            </Button>
                        </form>
                    </div>
                </Card>
            </div>
             <Dialog open={showModeratorLogin} onOpenChange={setShowModeratorLogin}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Moderator Access</DialogTitle>
                        <DialogDescription>Enter the moderator code to unlock special chat controls.</DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-2">
                        <Label htmlFor="mod-code">Passcode</Label>
                        <Input id="mod-code" type="password" value={moderatorPasscode} onChange={e => setModeratorPasscode(e.target.value)} />
                    </div>
                    <DialogFooter>
                        <Button onClick={handleModeratorLogin}>Login</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
