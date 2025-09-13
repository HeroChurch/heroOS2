
import React, { useState, useEffect, useContext, useRef } from 'react';
import { Client } from '@/api/entities';
import ChatbotContext from './ChatbotContext';
import { agentSDK } from '@/agents';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Bot, Send, X, Loader2, User as UserIcon } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from "@/lib/utils";

const ChatMessage = ({ message }) => {
    const isUser = message.role === 'user';
    return (
        <div className={cn("flex items-start gap-3", isUser ? "justify-end" : "")}>
            {!isUser && (
                 <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5 text-slate-600" />
                </div>
            )}
            <div className={cn(
                "px-4 py-2.5 rounded-2xl max-w-[80%]",
                isUser ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-800"
            )}>
                 <ReactMarkdown className="prose prose-sm max-w-none [&>p]:my-0">{message.content}</ReactMarkdown>
            </div>
            {isUser && (
                 <div className="w-8 h-8 rounded-full bg-slate-700 text-white flex items-center justify-center flex-shrink-0">
                    <UserIcon className="w-5 h-5" />
                </div>
            )}
        </div>
    );
};

export default function IntegratedChatbot({ isPublicPage = false }) {
    const { client: contextClient, isOpen, setIsOpen, conversationId, setConversationId } = useContext(ChatbotContext);
    const [client, setClient] = useState(contextClient);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const [currentConversationId, setCurrentConversationId] = useState(conversationId);

    // Fetch client data on public pages if not available in context
    useEffect(() => {
        const initializeClient = async () => {
            if (isPublicPage && !contextClient) {
                try {
                    const params = new URLSearchParams(window.location.search);
                    const clientId = params.get('client_id');
                    if (clientId) {
                        const clientData = await Client.get(clientId);
                        setClient(clientData);
                    }
                } catch (error) {
                    console.error("Failed to fetch client data for public chatbot:", error);
                }
            } else {
                setClient(contextClient);
            }
        };
        initializeClient();
    }, [contextClient, isPublicPage]);

    // Effect to handle conversation creation
    useEffect(() => {
        if (isOpen && !currentConversationId && client) {
            const startConversation = async () => {
                setIsLoading(true);
                try {
                    const newConversation = await agentSDK.createConversation({
                        agent_name: "pastoral_care_assistant",
                        context: {
                            client_id: client.id,
                            church_name: client.name
                        }
                    });
                    setConversationId(newConversation.id);
                    setCurrentConversationId(newConversation.id);
                } catch (err) {
                    console.error("Error starting conversation:", err);
                } finally {
                    setIsLoading(false);
                }
            };
            startConversation();
        }
    }, [isOpen, currentConversationId, client, setConversationId]);

    // Effect to subscribe to conversation updates
    useEffect(() => {
        if (currentConversationId) {
            setIsLoading(true);
            agentSDK.getConversation(currentConversationId).then(conv => {
                setMessages(conv.messages || []);
                setIsLoading(false);
            });

            const unsubscribe = agentSDK.subscribeToConversation(currentConversationId, (data) => {
                setMessages(data.messages || []);
                // If the last message is not from the assistant, it might be thinking
                const lastMessage = data.messages[data.messages.length - 1];
                if (lastMessage && lastMessage.role !== 'assistant' && lastMessage.role !== 'user') {
                    // This is a thinking/tool state, keep loading indicator
                } else {
                    setIsLoading(false);
                }
            });

            return () => unsubscribe();
        }
    }, [currentConversationId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim() || !currentConversationId) return;

        const messageContent = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: messageContent }]);
        setIsLoading(true);

        await agentSDK.addMessage(currentConversationId, {
            role: 'user',
            content: messageContent,
        });
    };
    
    // Do not render the button if there is no client context at all
    if (!client && !isPublicPage) return null;

    if (!isOpen) {
        return (
            <Button
                className="fixed bottom-5 right-5 h-14 w-14 rounded-full shadow-lg"
                onClick={() => setIsOpen(true)}
            >
                <Bot className="w-7 h-7" />
            </Button>
        );
    }

    return (
        <Card className="fixed bottom-5 right-5 w-[400px] h-[600px] shadow-2xl rounded-2xl flex flex-col z-50">
            <CardHeader className="flex flex-row items-center justify-between bg-slate-800 text-white p-4 rounded-t-2xl">
                <div className="flex items-center gap-3">
                    <Bot className="w-6 h-6" />
                    <div>
                        <CardTitle className="text-base">AI Assistant</CardTitle>
                        <CardDescription className="text-slate-300 text-xs">Powered by HeroOS</CardDescription>
                    </div>
                </div>
                <Button variant="ghost" size="icon" className="text-white hover:bg-slate-700" onClick={() => setIsOpen(false)}>
                    <X className="w-5 h-5" />
                </Button>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, index) => (
                    <ChatMessage key={index} message={msg} />
                ))}
                {isLoading && (
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                            <Bot className="w-5 h-5 text-slate-600" />
                        </div>
                        <div className="px-4 py-2.5 rounded-2xl bg-slate-100 text-slate-800">
                             <Loader2 className="w-5 h-5 animate-spin" />
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </CardContent>
            <div className="p-4 border-t bg-white rounded-b-2xl">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                    <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask anything..."
                        className="h-10 resize-none"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendMessage(e);
                            }
                        }}
                    />
                    <Button type="submit" size="icon" disabled={!input.trim() || isLoading}>
                        <Send className="w-5 h-5" />
                    </Button>
                </form>
            </div>
        </Card>
    );
}
