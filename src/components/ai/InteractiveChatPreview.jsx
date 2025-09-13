import React, { useState, useEffect, useRef } from 'react';
import { agentSDK } from '@/agents';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import MessageBubble from './MessageBubble';
import { Loader2, Send } from 'lucide-react';
import { toast } from 'sonner';

export default function InteractiveChatPreview({ client, settings }) {
    const [conversation, setConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        const initializeConversation = async () => {
            if (!client) {
                setIsLoading(false);
                return;
            }
            try {
                const conv = await agentSDK.createConversation({
                    agent_name: "pastoral_care_assistant",
                    metadata: {
                        name: `Preview Conversation - ${client.name}`,
                        client_id: client.id,
                    }
                });
                setConversation(conv);
                setMessages(conv.messages || []);
            } catch (error) {
                toast.error("Failed to start preview chat.");
                console.error("Failed to create conversation:", error);
            } finally {
                setIsLoading(false);
            }
        };
        initializeConversation();
    }, [client]);

    useEffect(() => {
        if (!conversation?.id) return;
        const unsubscribe = agentSDK.subscribeToConversation(conversation.id, (data) => {
            setMessages(data.messages);
        });
        return () => unsubscribe();
    }, [conversation?.id]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !conversation) return;

        const messageContent = newMessage;
        setNewMessage('');

        try {
            await agentSDK.addMessage(conversation, {
                role: 'user',
                content: messageContent,
            });
        } catch (error) {
            toast.error("Failed to send message.");
            console.error("Failed to add message:", error);
        }
    };
    
    if (isLoading) {
        return (
            <div className="w-full h-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
            </div>
        );
    }
    
    if (!client || !settings) {
        return (
             <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 bg-slate-50 rounded-lg">
                <p className="text-sm text-slate-500">Save your church branding and other settings to enable the live preview.</p>
            </div>
        )
    }

    const chatAreaStyle = {};
    if (settings.chat_background_type === 'color') {
        chatAreaStyle.backgroundColor = settings.chat_background_value;
    } else if (settings.chat_background_type === 'image') {
        chatAreaStyle.backgroundImage = `url(${settings.chat_background_value})`;
        chatAreaStyle.backgroundSize = 'cover';
        chatAreaStyle.backgroundPosition = 'center';
    }


    return (
        <div className="w-full h-full rounded-b-xl overflow-hidden flex flex-col bg-white">
            <div className="flex-grow p-4 space-y-4 overflow-y-auto" style={chatAreaStyle}>
                 {messages.map((message, index) => (
                    <MessageBubble key={index} message={message} />
                ))}
                <div ref={messagesEndRef} />
            </div>
            <footer className="p-2 border-t bg-white">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                    <Input
                        placeholder="Type a message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <Button type="submit" size="icon">
                        <Send className="w-4 h-4"/>
                    </Button>
                </form>
            </footer>
        </div>
    );
}