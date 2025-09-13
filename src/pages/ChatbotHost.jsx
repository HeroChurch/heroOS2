import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ConnectionWidget } from '@/api/entities';
import { Loader2 } from 'lucide-react';

export default function ChatbotHost() {
    const [searchParams] = useSearchParams();
    const widgetId = searchParams.get('widget_id');
    const [scriptContent, setScriptContent] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!widgetId) {
            setError('Widget ID is missing.');
            setIsLoading(false);
            return;
        }

        const fetchWidget = async () => {
            try {
                const widget = await ConnectionWidget.get(widgetId);
                if (widget && widget.chatbot_script) {
                    setScriptContent(widget.chatbot_script);
                } else {
                    setError('Chatbot not configured for this widget.');
                }
            } catch (err) {
                console.error("Failed to load widget for chatbot host:", err);
                setError('Failed to load chatbot configuration.');
            } finally {
                setIsLoading(false);
            }
        };
        fetchWidget();
    }, [widgetId]);

    useEffect(() => {
        if (scriptContent) {
            // Remove any old script to prevent duplicates
            const oldScript = document.getElementById('third-party-chatbot-script');
            if (oldScript) {
                oldScript.remove();
            }

            const parser = new DOMParser();
            const doc = parser.parseFromString(scriptContent, 'text/html');
            const scriptNode = doc.querySelector('script');

            if (scriptNode) {
                const newScript = document.createElement('script');
                newScript.id = 'third-party-chatbot-script';
                
                // Copy attributes like src and data-bot-id
                for (const attr of scriptNode.attributes) {
                    newScript.setAttribute(attr.name, attr.value);
                }
                
                // For external scripts, setting src is enough. For inline, we need innerHTML.
                if (scriptNode.src) {
                    newScript.async = true; // External scripts are often async
                } else if (scriptNode.innerHTML) {
                    newScript.innerHTML = scriptNode.innerHTML;
                }
                
                document.body.appendChild(newScript);

                return () => {
                    // Cleanup on component unmount
                    const scriptToRemove = document.getElementById('third-party-chatbot-script');
                    if (scriptToRemove) {
                        scriptToRemove.remove();
                    }
                };
            }
        }
    }, [scriptContent]);

    if (isLoading) {
        return (
            <div className="w-screen h-screen flex items-center justify-center bg-white">
                <Loader2 className="w-8 h-8 animate-spin text-slate-500" />
            </div>
        );
    }
    
    if (error) {
         return (
            <div className="w-screen h-screen flex items-center justify-center bg-white">
                <p className="text-slate-500">{error}</p>
            </div>
        );
    }

    // The third-party script will inject the chatbot into this div.
    return <div id="chat_form"></div>;
}