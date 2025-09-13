import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { LiveStreamChat, LiveStreamSession, Client, LiveStreamSignUp } from '@/api/entities';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { Send, Loader2, Flag, CheckCircle, XCircle, ArrowLeft, Bot, MessageSquare, Twitter, Youtube, Facebook, Instagram } from 'lucide-react';
import { cn } from '@/lib/utils';
import { postChatMessage } from '@/api/functions';

// Custom TikTok Icon to match lucide-react style
const TiktokIcon = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M21 7.5a4.5 4.5 0 0 1-4.5 4.5H12v6.5a2.5 2.5 0 0 0 5 0V16" />
    <path d="M12 7.5a4.5 4.5 0 0 1-4.5 4.5H3" />
  </svg>
);


const ChatMessage = ({ msg, onModerate, isStaff }) => {
    const isUserStaff = msg.is_staff;
    const isPrayer = msg.message_type === 'prayer_request';

    return (
        <div className={cn("flex items-start gap-3 p-3 rounded-lg", isUserStaff ? "bg-blue-50" : "bg-white", isPrayer && "border-l-4 border-yellow-400")}>
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-slate-500" />
            </div>
            <div className="flex-1">
                <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm text-slate-800">{msg.participant_name}</p>
                    {isStaff && (
                         <div className="flex items-center gap-1">
                            {msg.status === 'pending_approval' && (
                                <>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-green-500 hover:text-green-600" onClick={() => onModerate(msg.id, 'approved')}>
                                        <CheckCircle className="w-4 h-4"/>
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-600" onClick={() => onModerate(msg.id, 'rejected')}>
                                        <XCircle className="w-4 h-4" />
                                    </Button>
                                </>
                            )}
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-400 hover:text-slate-600" onClick={() => onModerate(msg.id, msg.status === 'flagged' ? 'approved' : 'flagged')}>
                                <Flag className={cn("w-4 h-4", msg.status === 'flagged' && "text-orange-500 fill-orange-500")}/>
                            </Button>
                        </div>
                    )}
                </div>
                <p className="text-sm text-slate-600 mt-0.5 whitespace-pre-wrap">{msg.message}</p>
                <p className="text-xs text-slate-400 mt-1">{new Date(msg.timestamp).toLocaleTimeString()}</p>
            </div>
        </div>
    );
};

const socialIcons = {
    facebook: Facebook,
    instagram: Instagram,
    twitter: Twitter,
    youtube: Youtube,
    tiktok: TiktokIcon,
};

export default function LiveStreamChatPage() {
    const { sessionId } = useParams();
    const [session, setSession] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [user, setUser] = useState(null);
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isStaff, setIsStaff] = useState(false);
    const scrollAreaRef = useRef();

    const [signUpName, setSignUpName] = useState('');
    const [signUpEmail, setSignUpEmail] = useState('');
    const [isSigningUp, setIsSigningUp] = useState(false);


    const loadData = useCallback(async () => {
        try {
            const currentUser = await User.me();
            setUser(currentUser);
            setIsStaff(currentUser.church_role === 'church_admin' || currentUser.church_role === 'staff');

            const streamSession = await LiveStreamSession.get(sessionId);
            setSession(streamSession);
            
            if(currentUser.client_id) {
                const clientData = await Client.get(currentUser.client_id);
                setClient(clientData);
            }

            const chatMessages = await LiveStreamChat.filter({ stream_id: sessionId }, "-timestamp", 50);
            setMessages(chatMessages.reverse());
        } catch (error) {
            toast.error("Failed to load stream data.");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, [sessionId]);

    useEffect(() => {
        loadData();
        const interval = setInterval(loadData, 5000); // Refresh every 5 seconds
        return () => clearInterval(interval);
    }, [loadData]);
    
     useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTo({
                top: scrollAreaRef.current.scrollHeight,
                behavior: 'smooth'
            });
        }
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !user || !session) return;

        setIsSending(true);
        try {
            const newMsg = {
                client_id: session.client_id,
                stream_id: session.id,
                participant_name: user.full_name,
                participant_email: user.email,
                message: newMessage,
                message_type: 'chat',
                is_staff: isStaff,
                status: session.moderation_enabled ? 'pending_approval' : 'approved',
                timestamp: new Date().toISOString()
            };
            
            await LiveStreamChat.create(newMsg);
            setNewMessage('');
            await loadData();
        } catch (error) {
            toast.error("Failed to send message.");
            console.error(error);
        } finally {
            setIsSending(false);
        }
    };
    
    const handlePostSocial = async (platform) => {
        if (!client?.social_media_settings || !client.social_media_settings[`${platform}_url`]) {
            toast.error(`URL for ${platform} is not set.`);
            return;
        }

        const url = client.social_media_settings[`${platform}_url`];
        const message = `Follow us on ${platform.charAt(0).toUpperCase() + platform.slice(1)}! ${url}`;

        try {
             await postChatMessage({
                stream_id: sessionId,
                message: message,
            });
            toast.success(`Posted ${platform} link to chat.`);
        } catch (error) {
            toast.error(`Failed to post ${platform} link.`);
            console.error(error);
        }
    };

    const handleEmailSignUp = async (e) => {
        e.preventDefault();
        if (!signUpEmail.trim() || !client) {
            toast.error("Please enter a valid email address.");
            return;
        }
        setIsSigningUp(true);
        try {
            await LiveStreamSignUp.create({
                client_id: client.id,
                live_stream_session_id: sessionId,
                name: signUpName,
                email: signUpEmail,
            });
            toast.success("Successfully signed up!");
            setSignUpName('');
            setSignUpEmail('');
        } catch (error) {
            toast.error("Failed to sign up.");
            console.error(error);
        } finally {
            setIsSigningUp(false);
        }
    };

    const handleModerateMessage = async (messageId, newStatus) => {
        try {
            await LiveStreamChat.update(messageId, { status: newStatus });
            await loadData();
            toast.success(`Message status updated to ${newStatus}.`);
        } catch (error) {
            toast.error("Failed to moderate message.");
            console.error(error);
        }
    };

    if (isLoading) {
        return <div className="flex items-center justify-center h-screen"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }

    if (!session) {
        return <div className="flex items-center justify-center h-screen">Session not found.</div>;
    }

    const availableSocials = client?.social_media_settings 
    ? Object.keys(socialIcons).filter(key => client.social_media_settings[`${key}_url`])
    : [];

    return (
        <div className="h-screen flex flex-col md:flex-row bg-slate-100">
            <div className="flex-1 flex flex-col">
                <header className="bg-white p-4 border-b flex items-center gap-4">
                    <Button variant="outline" size="icon" onClick={() => window.history.back()}>
                        <ArrowLeft className="w-4 h-4"/>
                    </Button>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">{session.title}</h1>
                        <p className="text-sm text-slate-500">Live Chat Moderator</p>
                    </div>
                </header>

                <div className="flex-1 overflow-hidden p-4">
                    <ScrollArea className="h-full bg-slate-200 rounded-lg" ref={scrollAreaRef}>
                        <div className="p-4 space-y-4">
                            {messages.map((msg) => (
                                <ChatMessage key={msg.id} msg={msg} onModerate={handleModerateMessage} isStaff={isStaff} />
                            ))}
                        </div>
                    </ScrollArea>
                </div>
                
                <div className="bg-white p-4 border-t">
                    <form onSubmit={handleSendMessage} className="flex items-center gap-3">
                        <Textarea
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type your message..."
                            className="flex-1"
                            rows={1}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSendMessage(e);
                                }
                            }}
                        />
                        <Button type="submit" disabled={isSending}>
                            {isSending ? <Loader2 className="w-4 h-4 animate-spin"/> : <Send className="w-4 h-4"/>}
                        </Button>
                    </form>
                </div>
            </div>

            {isStaff && (
                <div className="w-full md:w-80 border-l bg-white p-4 space-y-6 overflow-y-auto">
                    <Card>
                        <CardHeader>
                            <CardTitle>Moderator Actions</CardTitle>
                            <CardDescription>Post announcements and manage engagement.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <h4 className="font-semibold text-sm mb-2">Calls to Action</h4>
                                <div className="grid grid-cols-3 gap-2">
                                    {availableSocials.map(platform => {
                                        const Icon = socialIcons[platform];
                                        return (
                                            <Button key={platform} variant="outline" size="sm" onClick={() => handlePostSocial(platform)} className="flex items-center gap-2">
                                                <Icon className="w-4 h-4" />
                                                <span className="capitalize">{platform}</span>
                                            </Button>
                                        )
                                    })}
                                </div>
                            </div>
                           <div>
                                <h4 className="font-semibold text-sm mb-2">Email List Sign-up</h4>
                                <form onSubmit={handleEmailSignUp} className="space-y-2">
                                     <Input 
                                        placeholder="Name (Optional)"
                                        value={signUpName}
                                        onChange={(e) => setSignUpName(e.target.value)}
                                        disabled={isSigningUp}
                                     />
                                     <Input 
                                        type="email"
                                        placeholder="Email Address"
                                        value={signUpEmail}
                                        onChange={(e) => setSignUpEmail(e.target.value)}
                                        required
                                        disabled={isSigningUp}
                                     />
                                     <Button type="submit" className="w-full" disabled={isSigningUp}>
                                        {isSigningUp ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add to List"}
                                     </Button>
                                </form>
                           </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}