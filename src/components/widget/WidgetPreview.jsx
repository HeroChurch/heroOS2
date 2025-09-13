
import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, MessageSquare, X, Facebook, Instagram, Twitter, Youtube, Phone, Mail, Send, Loader2 } from 'lucide-react';
import PublicFlow from '../../pages/PublicFlow';
import 'react-quill/dist/quill.snow.css';
import ReactMarkdown from 'react-markdown';
import ContactButtons from './ContactButtons';
import { createPageUrl } from '@/utils';
import { sendSingleEmail } from '@/api/functions';
import { sendSingleSMS } from '@/api/functions';
import { toast } from 'sonner';

const TikTokIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className={className} fill="currentColor">
    <path d="M448,209.91a210.06,210.06,0,0,1-122.77-39.25V349.38A162.55,162.55,0,1,1,185,188.31V278.2a74.62,74.62,0,1,0,52.23,71.18V0l88,140.25a210.36,210.36,0,0,0,62.35,3.49V209.91Z" />
  </svg>
);
const WhatsAppIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className={className} fill="currentColor">
        <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.8 0-65.7-10.8-94-31.3l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-22.5-35.4-34.4-77.3-34.4-120.7 0-107.8 87.4-195.3 195.3-195.3 53.9 0 104.5 21.1 142.8 59.5 38.2 38.3 59.4 89 59.4 142.9.1 107.8-87.5 195.4-195.4 195.4zm105.9-158.7c-6.2-3.1-36.7-18.2-42.4-20.3-5.7-2.1-9.8-3.1-13.9 3.1-4.1 6.2-16.1 20.3-19.8 24.3-3.7 4.1-7.4 4.6-13.7 1.5-6.2-3.1-26.3-9.6-50-30.8-18.5-16.4-31-36.7-34.7-42.9-3.7-6.2-.4-9.6 2.8-12.7 2.9-2.9 6.2-7.4 9.3-11.1 3.1-3.7 4.1-6.2 6.2-10.4 2.1-4.1 1-7.8-.5-10.8-1.5-3.1-13.9-33.5-19-45.9-5.2-12.4-10.4-10.8-14.5-10.8-4.1 0-8.8.5-13.2.5-4.4 0-11.5 1.5-17.5 7.4-6.1 6.2-23.2 22.6-23.2 55.2 0 32.6 23.8 64 27.1 68.1 3.3 4.1 46.2 70.2 113.2 99.7 16.6 7.4 29.7 11.8 39.8 15.3 10.1 3.5 19.3 3 26.7-1.5 8.2-4.6 24.4-19.8 27.8-31.6 3.4-11.8 3.4-21.9 2.4-31.6-.5-9.7-3.2-15.3-6.3-18.4z" />
    </svg>
);

const socialIconMap = {
    facebook: Facebook,
    instagram: Instagram,
    twitter: Twitter,
    youtube: Youtube,
    tiktok: TikTokIcon,
    whatsapp: WhatsAppIcon,
};

const SocialIcon = ({ platform, url, className }) => {
    const Icon = socialIconMap[platform];
    if (!Icon) return null;

    return (
        <a href={url} target="_blank" rel="noopener noreferrer" className={className}>
            <Icon className="w-6 h-6" />
        </a>
    );
};

const VideoPlayer = ({ url }) => {
    if (!url) return null;
    
    let embedUrl = '';
    
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
        const videoId = url.split('v=')[1]?.split('&')[0] || url.split('/').pop();
        embedUrl = `https://www.youtube.com/embed/${videoId}`;
    } else if (url.includes('vimeo.com')) {
        const videoId = url.split('/').pop();
        embedUrl = `https://player.vimeo.com/video/${videoId}`;
    } else {
        // Assume it's a direct media library link
        return (
            <div className="aspect-video w-full rounded-lg overflow-hidden mb-4 shadow-lg bg-black">
                <video
                    src={url}
                    width="100%"
                    height="100%"
                    controls
                    playsInline
                    className="w-full h-full object-contain"
                />
            </div>
        );
    }
    
    return (
        <iframe
            src={embedUrl}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full aspect-video rounded-lg overflow-hidden mb-4 shadow-lg"
            title="Video player"
        ></iframe>
    );
};

const Header = ({ widget, activeView, onBack, onClose }) => (
    <header className="p-4 flex items-center justify-between border-b border-white/20 flex-shrink-0 text-white">
        {activeView !== 'home' ? (
            <button onClick={onBack} className="p-1 rounded-full hover:bg-white/10"><ArrowLeft className="w-5 h-5" /></button>
        ) : <div className="w-8" /> /* Spacer */}
        
        {widget?.logo_url ? (
            <img src={widget.logo_url} alt="Logo" className="h-8 object-contain" />
        ) : (
            <div className="h-8" />
        )}
        
        {onClose && <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10"><X className="w-5 h-5" /></button>}
    </header>
);

const ContactForm = ({ method, widget, onBack }) => {
    const [message, setMessage] = useState('');
    const [senderInfo, setSenderInfo] = useState(''); // for email or phone
    const [isSending, setIsSending] = useState(false);
    const client_id = widget.client_id;
    const recipient = method === 'email' ? widget.contact_info?.email : widget.contact_info?.sms;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!message || !senderInfo || !recipient) {
            toast.error("Please fill out all fields.");
            return;
        }
        setIsSending(true);

        try {
            if (method === 'email') {
                await sendSingleEmail({
                    to: recipient,
                    subject: `New Message from ${senderInfo} via Connection Button`,
                    body_elements: [{ type: 'text', content: `From: ${senderInfo}<br><br>${message}` }],
                    client_id
                });
            } else if (method === 'sms') {
                await sendSingleSMS({
                    to: recipient,
                    message: `New Msg from ${senderInfo}: ${message}`,
                    client_id
                });
            }
            toast.success("Message sent successfully!");
            onBack();
        } catch (error) {
            toast.error("Failed to send message.");
            console.error(error);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="p-4 space-y-4">
            <h2 className="text-lg font-semibold text-center">Contact Us</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                    <label className="text-sm font-medium">Your {method === 'email' ? 'Email' : 'Phone'}</label>
                    <input 
                        type={method === 'email' ? 'email' : 'tel'} 
                        value={senderInfo}
                        onChange={(e) => setSenderInfo(e.target.value)}
                        className="w-full p-2 mt-1 border rounded-md bg-white/20 text-black"
                        required
                    />
                </div>
                <div>
                    <label className="text-sm font-medium">Message</label>
                    <textarea 
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows="4"
                        className="w-full p-2 mt-1 border rounded-md bg-white/20 text-black"
                        required
                    />
                </div>
                <div className="flex justify-between items-center">
                    <button type="button" onClick={onBack} className="text-sm hover:underline">Cancel</button>
                    <button type="submit" disabled={isSending} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold flex items-center gap-2">
                        {isSending ? <Loader2 className="w-4 h-4 animate-spin"/> : <Send className="w-4 h-4"/>}
                        Send
                    </button>
                </div>
            </form>
        </div>
    )
}

const HomeView = ({ widget, links, socials, setActiveView, hasChatbot, triggerChatbot, theme }) => {
    const handleLinkClick = (link) => {
        if (link.type === 'link' && link.url) {
            window.open(link.url, '_blank', 'noopener,noreferrer');
        } else if (link.type === 'tool') {
            if (link.tool_key === 'flow' && link.flow_id) {
                setActiveView({ type: 'flow', flowId: link.flow_id });
            }
        } else if (link.type === 'contact_button') {
            const contactInfo = widget.contact_info;
            if (!contactInfo) return;
            switch(link.contact_method) {
                case 'email':
                    if (contactInfo.email) setActiveView({ type: 'contact_form', method: 'email' });
                    break;
                case 'sms':
                    if (contactInfo.sms) setActiveView({ type: 'contact_form', method: 'sms' });
                    break;
                case 'phone':
                    if (contactInfo.phone) window.location.href = `tel:${contactInfo.phone}`;
                    break;
                case 'whatsapp':
                    if (contactInfo.whatsapp) window.open(`https://wa.me/${contactInfo.whatsapp}`, '_blank', 'noopener,noreferrer');
                    break;
                default:
                    break;
            }
        }
    };

    const handleChatbotClick = () => {
        triggerChatbot();
    };
    
    const buttonStyle = {
        backgroundColor: theme?.button_color || '#3B82F6',
        color: theme?.button_text_color || '#FFFFFF',
    };

    return (
        <div className="p-4 space-y-4">
            {widget.video_url && <VideoPlayer url={widget.video_url} />}
            {widget.welcome_title && <h1 className="text-xl font-bold text-center">{widget.welcome_title}</h1>}
            {widget.welcome_message && <p className="text-sm text-center mb-4">{widget.welcome_message}</p>}
            
            {hasChatbot && (
                <button
                    style={{ backgroundColor: theme.button_color, color: theme.button_text_color }}
                    className="w-full p-3 rounded-lg font-semibold text-center flex items-center justify-center gap-2"
                    onClick={handleChatbotClick}
                >
                    <MessageSquare className="w-4 h-4"/>
                    {widget.chatbot_button_text || 'Chat With Us'}
                </button>
            )}

            <div className="space-y-3">
                {links.map(link => {
                    if (link.type === 'text_block') {
                        return <div key={link.id || link.title} className="text-sm py-2 ql-editor" dangerouslySetInnerHTML={{ __html: link.title }} />;
                    }
                    if (link.type === 'divider') {
                        return <hr key={link.id || Math.random()} className="my-4" style={{ borderColor: link.divider_color, borderWidth: `${link.divider_thickness}px` }} />;
                    }
                    if (['link', 'tool', 'contact_button'].includes(link.type) || link.is_focus) {
                        return (
                            <button
                                key={link.id || link.title}
                                onClick={() => handleLinkClick(link)}
                                style={buttonStyle}
                                className={`w-full text-center font-semibold p-3 rounded-lg shadow-sm hover:opacity-90 transition-opacity ${link.is_focus ? 'p-4 rounded-xl shadow-lg flex flex-col items-center gap-2' : 'text-sm'}`}
                            >
                                {link.is_focus && link.icon && <span className="text-2xl mb-1">{link.icon}</span>}
                                <span className={link.is_focus ? 'text-base font-bold' : ''}>{link.title}</span>
                                {link.is_focus && link.description && <p className="text-xs font-normal opacity-90">{link.description}</p>}
                            </button>
                        );
                    }
                    if (link.type === 'social_group') {
                        return (
                             <div key="social-group" className="pt-4 flex justify-center gap-4" style={{ color: theme?.social_icon_color || '#475569' }}>
                                {Object.entries(socials).map(([platform, url]) => (
                                    url && <SocialIcon key={platform} platform={platform} url={url} className="hover:opacity-80" />
                                ))}
                            </div>
                        )
                    }
                    return null;
                })}
            </div>
        </div>
    );
};

export default function WidgetPreview({ settings, links = [], socials = {}, onClose, forceChatOpen }) {
    const [activeView, setActiveView] = useState({ type: 'home' });

    useEffect(() => {
        setActiveView({type: 'home'});
    }, [settings]);

    useEffect(() => {
        if (settings?.chatbot_script) {
            const scriptId = 'heroos-widget-preview-chatbot-script';
            const existingScript = document.getElementById(scriptId);
            if (existingScript) {
                existingScript.remove();
            }

            const parser = new DOMParser();
            const doc = parser.parseFromString(settings.chatbot_script, 'text/html');
            const scriptNode = doc.querySelector('script');

            if (scriptNode) {
                const newScript = document.createElement('script');
                newScript.id = scriptId;
                
                for (const attr of scriptNode.attributes) {
                    newScript.setAttribute(attr.name, attr.value);
                }
                
                if (scriptNode.src) {
                    newScript.async = true;
                } else {
                    newScript.innerHTML = scriptNode.innerHTML;
                }
                
                document.body.appendChild(newScript);

                let chatFormDiv = document.getElementById('chat_form');
                if (!chatFormDiv) {
                    chatFormDiv = document.createElement('div');
                    chatFormDiv.id = 'chat_form';
                    document.body.appendChild(chatFormDiv);
                }

                return () => {
                    const scriptToRemove = document.getElementById(scriptId);
                    if (scriptToRemove) {
                        scriptToRemove.remove();
                    }
                    const divToRemove = document.getElementById('chat_form');
                    if(divToRemove) {
                        divToRemove.remove();
                    }
                };
            }
        }
    }, [settings?.chatbot_script]);

    const triggerChatbot = () => {
        if (window.chatForm && typeof window.chatForm.open === 'function') {
            window.chatForm.open();
        } else if (window.SimpleBot && typeof window.SimpleBot.open === 'function') {
            window.SimpleBot.open();
        } else if (window.HubSpotConversations && window.HubSpotConversations.widget && typeof window.HubSpotConversations.widget.open === 'function') {
             window.HubSpotConversations.widget.open();
        } else if (window.Tawk_API && typeof window.Tawk_API.maximize === 'function') {
             window.Tawk_API.maximize();
        } else if (window.TidioChatApi && typeof window.TidioChatApi.open === 'function') {
            window.TidioChatApi.open();
        } else if (window.LiveChatWidget && typeof window.LiveChatWidget.call === 'function') {
            window.LiveChatWidget.call('maximize');
        } else if (window.drift && window.drift.api && typeof window.drift.api.openChat === 'function') {
            window.drift.api.openChat();
        } else if (window.Intercom && typeof window.Intercom === 'function') {
            window.Intercom('show');
        } else if (window.GHL && typeof window.GHL.open_live_chat === 'function') {
            window.GHL.open_live_chat();
        } else {
            console.warn("heroOS: Could not find a known chatbot API to trigger.");
        }
    };

    useEffect(() => {
        if(forceChatOpen) {
           setTimeout(triggerChatbot, 1000); // give script time to load
        }
    }, [forceChatOpen]);
    
    if (!settings) {
        return <div className="p-4">Loading Preview...</div>;
    }

    const theme = settings.theme_settings || {};
    const hasChatbot = !!settings.chatbot_script;

    const backgroundStyle = () => {
        return {
            background: theme.background_type === 'color' 
                ? theme.background_value
                : theme.background_type === 'gradient'
                ? theme.background_value
                : 'none',
            color: theme.text_color || '#1F2937',
        };
    };

    const fontStyle = { fontFamily: theme.font_family || 'Inter, sans-serif' };

    const renderActiveView = () => {
        switch (activeView.type) {
            case 'home':
                return <HomeView widget={settings} links={links} socials={socials} setActiveView={setActiveView} hasChatbot={hasChatbot} triggerChatbot={triggerChatbot} theme={theme} />;
            case 'flow':
                return <PublicFlow flowId={activeView.flowId} isEmbedded={true} />;
            case 'contact_form':
                return <ContactForm method={activeView.method} widget={settings} onBack={() => setActiveView({ type: 'home' })} />;
            default:
                return <HomeView widget={settings} links={links} socials={socials} setActiveView={setActiveView} hasChatbot={hasChatbot} triggerChatbot={triggerChatbot} theme={theme} />;
        }
    };
    
    const hasBackgroundImage = theme.background_type === 'image' && theme.background_value;
    const hasBackgroundVideo = theme.background_type === 'video' && theme.background_value;

    return (
        <div style={fontStyle} className="h-full w-full flex flex-col">
            {/* Header Bar */}
            <div className="flex justify-between items-center p-2 bg-slate-800 text-white text-xs">
                Widget Preview
            </div>

            {/* Widget Content */}
            <div className="flex-grow overflow-y-auto relative isolate" style={backgroundStyle()}>
                {hasBackgroundImage && (
                    <img src={theme.background_value} alt="background" className="absolute top-0 left-0 w-full h-full object-cover z-0" />
                )}
                {hasBackgroundVideo && (
                    <video
                        src={theme.background_value}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="absolute top-0 left-0 w-full h-full object-cover z-0"
                    />
                )}
                <div className="relative z-10 flex flex-col h-full bg-black/30">
                    <Header widget={settings} activeView={activeView.type} onBack={() => setActiveView({ type: 'home' })} onClose={onClose} />
                    <div className="flex-1 overflow-y-auto">
                        {renderActiveView()}
                    </div>
                </div>
            </div>
        </div>
    );
}
