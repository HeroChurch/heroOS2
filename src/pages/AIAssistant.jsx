
import React, { useState, useEffect, useCallback } from 'react';
import { agentSDK } from '@/agents';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Plus, Send, CornerDownLeft, MessageSquare, Trash2, Edit } from 'lucide-react';
import { toast } from 'sonner';
import MessageBubble from '../components/ai/MessageBubble';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function AIAssistantPage() {
    const [conversations, setConversations] = useState([]);
    const [currentConversation, setCurrentConversation] = useState(null);
    const [currentMessages, setCurrentMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [user, setUser] = useState(null);

    const agentName = "pastoral_care_assistant"; // Default agent for this page

    const selectConversation = useCallback(async (id) => {
        try {
            const conversation = await agentSDK.getConversation(id);
            setCurrentConversation(conversation);
            setCurrentMessages(conversation.messages || []);
        } catch (error) {
            toast.error("Failed to load conversation.");
        }
    }, []); // No external dependencies that change

    const handleNewConversation = useCallback(async () => {
        try {
            const newConvo = await agentSDK.createConversation({
                agent_name: agentName,
                metadata: { name: "New Chat" }
            });
            const updatedConvos = await agentSDK.listConversations({ agent_name: agentName });
            setConversations(updatedConvos);
            selectConversation(newConvo.id);
        } catch (error) {
            toast.error("Failed to start new conversation.");
        }
    }, [agentName, selectConversation]); // Dependencies are stable constants or memoized functions

    useEffect(() => {
        const init = async () => {
            setIsLoading(true);
            try {
                const userData = await User.me();
                setUser(userData);
                const convos = await agentSDK.listConversations({ agent_name: agentName });
                setConversations(convos);
                if (convos.length > 0) {
                    selectConversation(convos[0].id);
                } else {
                    handleNewConversation();
                }
            } catch (error) {
                toast.error("Failed to load AI assistant.");
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };
        init();
    }, [handleNewConversation, selectConversation, agentName]); // Add functions and constants used in init to dependencies

    useEffect(() => {
        if (!currentConversation?.id) return;
        
        const unsubscribe = agentSDK.subscribeToConversation(currentConversation.id, (data) => {
            setCurrentMessages(data.messages);
        });

        return () => unsubscribe();
    }, [currentConversation?.id]); // Only depends on currentConversation.id

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !currentConversation) return;

        setIsSending(true);
        try {
            await agentSDK.addMessage(currentConversation, {
                role: 'user',
                content: newMessage,
            });
            setNewMessage('');
        } catch (error) {
            toast.error("Failed to send message.");
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="h-[calc(100vh-theme(space.24))] flex">
            {/* Conversation History Sidebar */}
            <aside className="w-80 border-r bg-slate-50 flex flex-col">
                <div className="p-4 border-b flex justify-between items-center">
                    <h2 className="text-lg font-semibold">Conversations</h2>
                    <Button size="icon" variant="ghost" onClick={handleNewConversation}>
                        <Plus className="w-5 h-5" />
                    </Button>
                </div>
                <ScrollArea className="flex-1">
                    {isLoading ? (
                        <div className="p-4 text-center"><Loader2 className="w-5 h-5 animate-spin mx-auto"/></div>
                    ) : (
                        <div className="p-2 space-y-1">
                        {conversations.map(convo => (
                            <button 
                                key={convo.id}
                                onClick={() => selectConversation(convo.id)}
                                className={`w-full text-left px-3 py-2 rounded-md truncate text-sm flex items-center gap-2 ${currentConversation?.id === convo.id ? 'bg-blue-100 text-blue-800' : 'hover:bg-slate-100'}`}
                            >
                                <MessageSquare className="w-4 h-4 flex-shrink-0"/>
                                <span className="flex-grow">{convo.metadata?.name || "Untitled Chat"}</span>
                            </button>
                        ))}
                        </div>
                    )}
                </ScrollArea>
            </aside>

            {/* Main Chat Area */}
            <main className="flex-1 flex flex-col bg-white">
                {currentConversation ? (
                    <>
                        <ScrollArea className="flex-1 p-6">
                            <div className="max-w-4xl mx-auto space-y-6">
                                {currentMessages.map((message, index) => (
                                    <MessageBubble key={index} message={message} />
                                ))}
                            </div>
                        </ScrollArea>
                        <div className="p-4 border-t bg-white">
                            <div className="max-w-4xl mx-auto">
                                <Card className="relative">
                                    <Textarea
                                        placeholder="Ask your AI assistant anything..."
                                        className="w-full pr-24 resize-none border-0 focus-visible:ring-0 shadow-none"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                handleSendMessage();
                                            }
                                        }}
                                        rows={2}
                                    />
                                    <Button 
                                        size="icon" 
                                        className="absolute right-3 top-1/2 -translate-y-1/2"
                                        onClick={handleSendMessage}
                                        disabled={isSending || !newMessage.trim()}
                                    >
                                        {isSending ? <Loader2 className="w-4 h-4 animate-spin"/> : <Send className="w-4 h-4" />}
                                    </Button>
                                </Card>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-center">
                        <div>
                            <MessageSquare className="w-12 h-12 mx-auto text-slate-300"/>
                            <h3 className="mt-2 text-lg font-medium text-slate-700">Select a conversation or start a new one.</h3>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
