import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { InvokeLLM } from '@/api/integrations';
import { toast } from 'sonner';

export default function WidgetChatInterface({ client }) {
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const chatbotConfig = client?.chatbot_config;

    useEffect(() => {
        if (chatbotConfig?.welcome_message) {
            setMessages([{ id: 1, text: chatbotConfig.welcome_message, sender: 'bot' }]);
        } else {
            setMessages([{ id: 1, text: "Hi there! How can I help you today?", sender: 'bot' }]);
        }
    }, [chatbotConfig]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async () => {
        if (!inputMessage.trim() || isLoading) return;

        const newUserMessage = { id: Date.now(), text: inputMessage.trim(), sender: 'user' };
        setMessages(prev => [...prev, newUserMessage]);
        setInputMessage('');
        setIsLoading(true);

        try {
            if (!chatbotConfig?.openai_api_key) {
                throw new Error("Chatbot is not configured with an API key.");
            }
            
            // Recreate the prompt using the client's configuration
            const fullPrompt = `${chatbotConfig.prompt_template}\n\nUser question: "${inputMessage}"`;
            
            // NOTE: This call will fail if the client hasn't set their OpenAI key in the ChatbotConfig page.
            // We are using the key provided by the church, not a platform key.
            const response = await InvokeLLM({ prompt: fullPrompt });

            const newBotMessage = { id: Date.now() + 1, text: response, sender: 'bot' };
            setMessages(prev => [...prev, newBotMessage]);

        } catch (error) {
            console.error("Chatbot API call failed:", error);
            const errorMessage = { id: Date.now() + 1, text: "I'm sorry, but I'm having trouble connecting right now. Please try again later.", sender: 'bot' };
            setMessages(prev => [...prev, errorMessage]);
            toast.error("Chatbot unavailable: " + error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-full flex flex-col bg-slate-50">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message) => (
                    <div key={message.id} className={`flex items-start gap-3 ${message.sender === 'user' ? 'justify-end' : ''}`}>
                        {message.sender === 'bot' && (
                            <Avatar className="w-8 h-8 bg-slate-200">
                                <AvatarFallback><Bot className="w-5 h-5 text-slate-600" /></AvatarFallback>
                            </Avatar>
                        )}
                        <div className={`max-w-[80%] rounded-2xl px-4 py-2 ${message.sender === 'user' ? 'bg-blue-600 text-white' : 'bg-white text-slate-800 shadow-sm'}`}>
                            <p className="text-sm">{message.text}</p>
                        </div>
                        {message.sender === 'user' && (
                            <Avatar className="w-8 h-8 bg-slate-200">
                                <AvatarFallback><User className="w-5 h-5 text-slate-600" /></AvatarFallback>
                            </Avatar>
                        )}
                    </div>
                ))}
                {isLoading && (
                     <div className="flex items-start gap-3">
                        <Avatar className="w-8 h-8 bg-slate-200">
                             <AvatarFallback><Loader2 className="w-5 h-5 text-slate-600 animate-spin" /></AvatarFallback>
                        </Avatar>
                        <div className="max-w-[80%] rounded-2xl px-4 py-2 bg-white text-slate-500 shadow-sm">
                            <p className="text-sm">Typing...</p>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 bg-white border-t">
                <div className="flex items-center gap-2">
                    <Input
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Type a message..."
                        className="flex-1"
                        disabled={isLoading}
                    />
                    <Button onClick={handleSendMessage} disabled={isLoading}>
                        <Send className="w-4 h-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}