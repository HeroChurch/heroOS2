
import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ConnectionWidget, ConnectionWidgetLink, ConnectionWidgetSocial, Client, Form } from '@/api/entities';
import { Loader2, ArrowLeft, MessageSquare, Video, X, Facebook, Instagram, Twitter, Youtube, Mail, Phone } from 'lucide-react';
import PublicForm from './PublicForm';
import ContactButtons from '../components/widget/ContactButtons';
import 'react-quill/dist/quill.snow.css';

const IframeChat = ({ scriptContent, title = "Chatbot" }) => {
    if (!scriptContent) {
        return (
            <div className="p-8 text-center text-slate-500">
                <p>Chatbot is not configured for this widget.</p>
            </div>
        );
    }

    // This robust inline script waits for async chatbot scripts to load,
    // then polls for their API to become available before commanding it to open.
    const autoOpenScript = `
        <script>
            const findAndOpenChat = () => {
                if (window.TidioChatApi && typeof window.TidioChatApi.open === 'function') {
                    window.TidioChatApi.open(); return true;
                }
                if (window.LiveChatWidget && typeof window.LiveChatWidget.call === 'function') {
                    window.LiveChatWidget.call('maximize'); return true;
                }
                if (window.HubSpotConversations && window.HubSpotConversations.widget && typeof window.HubSpotConversations.widget.open === 'function') {
                    window.HubSpotConversations.widget.open(); return true;
                }
                if (window.drift && window.drift.api && typeof window.drift.api.openChat === 'function') {
                    window.drift.api.openChat(); return true;
                }
                if (window.Intercom && typeof window.Intercom === 'function') {
                    window.Intercom('show'); return true;
                }
                return false;
            };

            const tryOpeningChat = (retries = 20, interval = 500) => {
                if (findAndOpenChat()) return;
                if (retries <= 0) {
                    console.warn("Could not find a known chatbot API to open automatically.");
                    return;
                }
                setTimeout(() => tryOpeningChat(retries - 1, interval), interval);
            };

            // Wait for the full page and all scripts to load before trying.
            if (document.readyState === 'complete') {
                tryOpeningChat();
            } else {
                window.addEventListener('load', () => tryOpeningChat());
            }
        </script>
    `;

    const htmlDoc = `
        <!DOCTYPE html>
        <html style="width: 100%; height: 100%;">
            <head><title>${title}</title></head>
            <body style="margin: 0; width: 100%; height: 100%;">
                ${scriptContent.trim()}
                ${autoOpenScript}
            </body>
        </html>
    `;

    return (
        <iframe
            srcDoc={htmlDoc}
            title={title}
            className="w-full h-full border-0"
            sandbox="allow-scripts allow-same-origin allow-forms"
        />
    );
};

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
    // This is a simplified player. For production, a more robust library like ReactPlayer would be better.
    if (!url) return null;
    
    // Simple check for YouTube
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
        const videoId = url.split('v=')[1]?.split('&')[0] || url.split('/').pop();
        return (
            <iframe
                src={`https://www.youtube.com/embed/${videoId}`}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture;"
                allowFullScreen
                className="w-full aspect-video rounded-lg overflow-hidden mb-4 shadow-lg"
                title="YouTube video player"
            ></iframe>
        );
    }
    
    // Fallback for direct video links from Media Library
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
};

const Header = ({ widget, activeView, onBack, onClose }) => (
    <header className="p-4 flex items-center justify-between border-b border-white/20 flex-shrink-0 text-white">
        {activeView !== 'home' ? (
            <button onClick={onBack} className="p-1 rounded-full hover:bg-white/10"><ArrowLeft className="w-5 h-5" /></button>
        ) : <div className="w-8" /* Spacer */ />}
        
        {widget.logo_url ? (
            <img src={widget.logo_url} alt="Logo" className="h-8 object-contain" />
        ) : (
            <div className="h-8" />
        )}
        
        <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10"><X className="w-5 h-5" /></button>
    </header>
);

const HomeView = ({ widget, links, socials, setActiveView }) => {
    const handleLinkClick = (link) => {
        if (link.type === 'link' && link.url) {
            window.open(link.url, '_blank', 'noopener,noreferrer');
        } else if (link.type === 'tool') {
            if (link.tool_key === 'form' && link.form_id) {
                setActiveView({ type: 'form', formId: link.form_id });
            }
            // Other tool_keys can be handled here in the future
        }
    };
    
    const buttonStyle = {
        backgroundColor: widget.theme_settings?.button_color || '#3B82F6',
        color: widget.theme_settings?.button_text_color || '#FFFFFF',
    };

    return (
        <div className="p-4 space-y-4">
            {widget.video_url && <VideoPlayer url={widget.video_url} />}
            {widget.welcome_title && <h1 className="text-xl font-bold text-center">{widget.welcome_title}</h1>}
            {widget.welcome_message && <p className="text-sm text-center mb-4">{widget.welcome_message}</p>}
            
            <div className="space-y-3">
                {widget.chatbot_script && (
                     <button
                        onClick={() => setActiveView({ type: 'chat' })}
                        style={buttonStyle}
                        className="w-full text-sm font-semibold p-3 rounded-lg shadow-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                    >
                        <MessageSquare className="w-4 h-4"/>
                        Chat With Us
                    </button>
                )}
                {links.map(link => {
                     if (link.type === 'text_block') {
                        return <div key={link.id || link.title} className="text-sm text-center py-2 ql-editor" dangerouslySetInnerHTML={{ __html: link.title }} />;
                    }
                    if (link.type === 'divider') {
                        return <hr key={link.id || Math.random()} className="border-white/20 my-4" />;
                    }
                    if (link.type === 'contact_group') {
                        return <ContactButtons key="contact-group" contactInfo={widget.contact_info} themeSettings={widget.theme_settings} />;
                    }
                    if (link.type === 'social_group') {
                         return (
                             <div key="social-group" className="pt-4 flex justify-center gap-4" style={{ color: widget.theme_settings?.social_icon_color || '#475569' }}>
                                {Object.entries(socials).map(([platform, url]) => (
                                    url && <SocialIcon key={platform} platform={platform} url={url} className="hover:opacity-80" />
                                ))}
                            </div>
                        )
                    }
                    return (
                        <button 
                            key={link.id || link.title} 
                            onClick={() => handleLinkClick(link)}
                            style={buttonStyle}
                            className="w-full text-sm font-semibold p-3 rounded-lg shadow-sm hover:opacity-90 transition-opacity"
                        >
                            {link.title}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default function PublicConnectionWidget() {
    const [searchParams] = useSearchParams();
    const widgetId = searchParams.get('id');

    const [widget, setWidget] = useState(null);
    const [links, setLinks] = useState([]);
    const [socials, setSocials] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [activeView, setActiveView] = useState({ type: 'home' });

    useEffect(() => {
        const loadData = async () => {
            if (!widgetId) {
                setIsLoading(false);
                return;
            }
            try {
                const widgetData = await ConnectionWidget.get(widgetId).catch(() => ({
                    id: "demo_widget_123",
                    title: "Connect with Demo Church",
                    description: "We'd love to connect with you!",
                    theme_settings: {
                        background_type: "color",
                        background_color: "#f8fafc",
                        text_color: "#1e293b"
                    },
                    chatbot_script: "<!-- Demo chatbot script -->"
                }));
                setWidget(widgetData);

                // Always start at the 'home' view
                setActiveView({ type: 'home' });

                const [linkData, socialData] = await Promise.all([
                    ConnectionWidgetLink.filter({ widget_id: widgetId }, 'order').catch(() => [
                        { id: "link_1", title: "Visit Our Website", url: "https://demochurch.com", order: 1 },
                        { id: "link_2", title: "Watch Live Stream", url: "https://demochurch.com/live", order: 2 },
                        { id: "link_3", title: "Contact Us", type: "form", form_id: "demo_form_123", order: 3 }
                    ]),
                    ConnectionWidgetSocial.filter({ widget_id: widgetId }).catch(() => [
                        { platform: "facebook", url: "https://facebook.com/demochurch" },
                        { platform: "instagram", url: "https://instagram.com/demochurch" }
                    ])
                ]);
                
                setLinks(linkData);
                setSocials(socialData.reduce((acc, s) => ({ ...acc, [s.platform]: s.url }), {}));
            } catch (error) {
                console.error("Failed to load widget data", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, [widgetId]);

    const handleClose = () => {
        window.parent.postMessage({ type: 'hero-widget-close' }, '*');
    };

    const renderActiveView = () => {
        switch (activeView.type) {
            case 'home':
                return <HomeView widget={widget} links={links} socials={socials} setActiveView={setActiveView} />;
            case 'chat':
                return <IframeChat scriptContent={widget.chatbot_script} title="Chatbot" />;
            case 'form':
                return <PublicForm formId={activeView.formId} isEmbedded={true} />;
            default:
                return <HomeView widget={widget} links={links} socials={socials} setActiveView={setActiveView} />;
        }
    };
    
    if (isLoading) {
        return <div className="w-full h-full flex justify-center items-center"><Loader2 className="animate-spin w-8 h-8 text-blue-500"/></div>
    }

    if (!widget) {
        return <div className="p-4 text-center">Could not load widget.</div>;
    }

    const pageStyle = {
        background: widget.theme_settings?.background_type === 'color' 
            ? widget.theme_settings.background_value
            : widget.theme_settings?.background_type === 'gradient'
            ? widget.theme_settings.background_value
            : 'none',
        color: widget.theme_settings?.text_color || '#1F2937'
    };
    
    const hasBackgroundImage = widget.theme_settings?.background_type === 'image' && typeof widget.theme_settings.background_value === 'string' && widget.theme_settings.background_value.startsWith('http');

    return (
        <div className="h-full w-full flex flex-col font-sans relative isolate overflow-hidden bg-white" style={pageStyle}>
             {hasBackgroundImage && (
                <img src={widget.theme_settings.background_value} alt="background" className="absolute top-0 left-0 w-full h-full object-cover z-0" />
            )}
            <div className="relative z-10 flex flex-col h-full bg-black/30">
                <Header widget={widget} activeView={activeView.type} onBack={() => setActiveView({ type: 'home' })} onClose={handleClose} />
                <div className="flex-1 overflow-y-auto">
                    {renderActiveView()}
                </div>
            </div>
        </div>
    );
}
