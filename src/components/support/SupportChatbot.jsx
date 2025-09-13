
import React, { useContext, useState, useRef, useEffect } from 'react';
import ChatbotContext from './ChatbotContext';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Bot, Send, X, Loader2, User as UserIcon, BadgeHelp } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from "@/lib/utils";

const ChatMessage = ({ message }) => {
    const isBot = message.sender === 'bot';
    return (
        <div className={cn("flex items-start gap-3", !isBot ? "justify-end" : "")}>
            {isBot && (
                 <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                    <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/688aa50eb8fddf630bbde248/7f649f542_HeroOS_Logo.png" alt="HeroOS Logo" className="w-8 h-8"/>
                </div>
            )}
            <div className={cn(
                "px-4 py-2.5 rounded-2xl max-w-[80%] prose prose-sm max-w-none [&>p]:my-0",
                !isBot ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-800"
            )}>
                 <ReactMarkdown>{message.text}</ReactMarkdown>
            </div>
            {!isBot && (
                 <div className="w-8 h-8 rounded-full bg-slate-700 text-white flex items-center justify-center flex-shrink-0">
                    <UserIcon className="w-5 h-5" />
                </div>
            )}
        </div>
    );
};


export default function SupportChatbot() {
    const { 
        isOpen, 
        toggleChat, 
        messages, 
        sendMessage, 
        isLoading, 
        hasUnread,
        isOverriddenByThirdParty,
        config 
    } = useContext(ChatbotContext);
    
    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        sendMessage(input);
        setInput('');
    };

    // If a client has their OWN third-party chatbot script, we don't show the heroOS support one.
    if (isOverriddenByThirdParty) {
        return null;
    }
    
    if (!isOpen) {
        return (
            <Button
                className="fixed bottom-5 right-5 h-16 w-16 rounded-full shadow-lg z-50 p-0 flex items-center justify-center"
                onClick={() => toggleChat(true)}
            >
                {hasUnread && <span className="absolute top-1 right-1 block h-3 w-3 rounded-full bg-red-500 ring-2 ring-white" />}
                <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/688aa50eb8fddf630bbde248/7f649f542_HeroOS_Logo.png" alt="Support" className="h-12 w-12"/>
            </Button>
        );
    }

    return (
        <Card className="fixed bottom-5 right-5 w-[400px] h-[600px] shadow-2xl rounded-2xl flex flex-col z-50">
            <CardHeader className="flex flex-row items-center justify-between bg-slate-800 text-white p-4 rounded-t-2xl">
                <div className="flex items-center gap-3">
                     <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/688aa50eb8fddf630bbde248/7f649f542_HeroOS_Logo.png" alt="HeroOS Logo" className="w-8 h-8 rounded-full"/>
                    <div>
                        <CardTitle className="text-base">{config.bot_name || "AI Assistant"}</CardTitle>
                        <CardDescription className="text-slate-300 text-xs">heroOS Support</CardDescription>
                    </div>
                </div>
                <Button variant="ghost" size="icon" className="text-white hover:bg-slate-700" onClick={() => toggleChat(false)}>
                    <X className="w-5 h-5" />
                </Button>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                    <ChatMessage key={msg.id} message={msg} />
                ))}
                {isLoading && (
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/688aa50eb8fddf630bbde248/7f649f542_HeroOS_Logo.png" alt="HeroOS Logo" className="w-8 h-8"/>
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
                        placeholder="Ask about heroOS features..."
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
