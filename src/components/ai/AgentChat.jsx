import React, { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Loader2, ArrowLeft, Info } from 'lucide-react';
import { agentSDK } from "@/agents";
import MessageBubble from './MessageBubble';
import { toast } from 'sonner';

const userPromptTemplates = {
    visitor_follow_up: "Visitor name: \nWhen visited: \nSource: [in-person/website/event]\nInterests: [kids, youth, community, volunteering]\nPreferred channel: [SMS/email]\nTone: [friendly/formal]",
    new_member_welcome: "Member name: \nJoined: \nAge bracket: [20s/30s/etc]\nInterests: [music, kids, Bible]\nPreferred service: [online/in-person]",
    sermon_idea_and_outline: "Theme: [grace/forgiveness/fear/etc]\nScripture preference: [book/chapter/verse/any]\nLength minutes: [20/30/45]\nAudience: [youth/adults/families]\nTone: [expository/parable/storytelling]",
    sermon_to_social: "Upload transcript or paste text: \nSermon length: \nTarget platforms: [TikTok, Reels, X]\nTone: [inspirational]",
    worship_set_planner: "Service theme: \nCongregational size: [small/medium/large]\nVocal range notes: \nInstrumentation: [piano/guitar/drums]",
    volunteer_coordinator: "Role: [ushers/kids/tech]\nVolunteers: [list with availability]\nEvent date(s): ",
    event_promotion_copywriter: "Event name: \nDate: \nLocation: \nTarget audience: \nKey selling points: ",
    prayer_request_manager: "Please summarize all pending prayer requests. Group them by common themes. Redact any sensitive personal information for a public list. Flag any requests that seem to require urgent pastoral follow-up.",
    analytics_insights: "Based on the provided metrics, what are the top 3 insights and actionable recommendations?",
    kid_check_and_security_script: "Please generate a standard check-in script, a security volunteer checklist, and a parent pickup procedure.",
    default: "Please provide details for your request..."
};

export default function AgentChat({ agent, onBack, isModal = false }) {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollAreaRef = useRef();
    const [conversation, setConversation] = useState(null);

    useEffect(() => {
        const initConversation = async () => {
            if (!agent) {
                setConversation(null);
                setMessages([]);
                setIsLoading(false);
                return;
            }

            setMessages([]);
            setConversation(null);
            setIsLoading(true);

            try {
                const conv = await agentSDK.createConversation({
                    agent_name: agent.name,
                });
                setConversation(conv);
                setMessages(conv.messages || []);
            } catch (error) {
                console.error("Error creating conversation", error);
                toast.error("Could not start a new chat session.");
                setConversation(null);
                setMessages([]);
            } finally {
                setIsLoading(false);
            }
        };

        initConversation();
    }, [agent]);


    useEffect(() => {
        if (!conversation) return;

        const unsubscribe = agentSDK.subscribeToConversation(conversation.id, (data) => {
            setMessages(data.messages);
            setIsLoading(data.status === 'running' || data.status === 'in_progress');
        });

        return () => unsubscribe();
    }, [conversation]);

    useEffect(() => {
        setTimeout(() => {
            if (scrollAreaRef.current) {
                const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
                if (viewport) {
                    viewport.scrollTop = viewport.scrollHeight;
                }
            }
        }, 100);
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || !conversation) return;
        
        const messageToSend = input;
        setInput('');

        const userMessage = { role: 'user', content: messageToSend };
        
        setMessages(prev => [...prev, userMessage]);
        
        try {
             await agentSDK.addMessage(conversation, userMessage);
        } catch(error){
            toast.error("Failed to send message.");
            console.error(error);
        }
    };
    
    const showInstructions = messages.length === 0;
    const instructionText = userPromptTemplates[agent?.name] || userPromptTemplates.default;

    return (
        <div className="flex flex-col h-full bg-slate-50">
            {!isModal && (
                <header className="p-4 border-b bg-white flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Button variant="ghost" size="icon" className="md:hidden" onClick={onBack}>
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                        <h2 className="text-lg font-bold text-slate-900">{agent?.title || 'Agent Chat'}</h2>
                    </div>
                </header>
            )}
            <ScrollArea className="flex-1" ref={scrollAreaRef}>
                 <div className="space-y-6 p-4">
                    {messages.map((msg, index) => (
                        <MessageBubble key={index} message={msg} />
                    ))}
                    {isLoading && messages[messages.length - 1]?.role === 'user' && (
                         <MessageBubble message={{ role: 'assistant', tool_calls: [{ status: 'running', name: 'Thinking...' }] }} />
                    )}
                </div>
            </ScrollArea>
            <div className="p-4 bg-white border-t">
                {showInstructions && (
                    <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800 whitespace-pre-wrap flex gap-3">
                        <Info className="w-4 h-4 mt-0.5 text-blue-500 shrink-0" />
                        <div>
                            <p className="font-semibold mb-1">Suggested Prompt Format:</p>
                            <p>{instructionText}</p>
                        </div>
                    </div>
                )}
                <div className="relative">
                    <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Enter your request here..."
                        className="pr-20 min-h-[80px]"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        disabled={isLoading || !conversation}
                    />
                    <Button
                        size="icon"
                        className="absolute top-1/2 right-3 -translate-y-1/2"
                        onClick={handleSend}
                        disabled={isLoading || !input.trim() || !conversation}
                    >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                    </Button>
                </div>
            </div>
        </div>
    );
}