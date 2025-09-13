
import React, { useState, useEffect, useCallback } from 'react';
import { User, Client, ConnectionWidget, ConnectionWidgetLink, ConnectionWidgetSocial, Flow } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Loader2, Save, Palette, Link as LinkIcon, Code, Plus, Trash2, Settings, MessageSquare, Video, Image as ImageIcon, AtSign, Phone, Globe, Upload, GripVertical, X, MessageCircle } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ColorPicker from '../components/customization/ColorPicker';
import { UploadFile } from '@/api/integrations';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import InteractiveChatPreview from '../components/ai/InteractiveChatPreview';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';

const googleFonts = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Lato:wght@400;700&family=Montserrat:wght@400;500;700&family=Open+Sans:wght@400;700&family=Roboto:wght@400;500;700&display=swap');
`;

const hoverAnimations = `
    @keyframes hero-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
    @keyframes hero-shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-2px); } 75% { transform: translateX(2px); } }
    @keyframes hero-bounce { 0%, 100% { transform: translateY(0); animation-timing-function: ease-out; } 50% { transform: translateY(-5px); animation-timing-function: ease-in; } }
    .hero-widget-hover-grow:hover { transform: scale(1.05); }
    .hero-widget-hover-pulse:hover { animation: hero-pulse 1.5s infinite; }
    .hero-widget-hover-shake:hover { animation: hero-shake 0.5s infinite; }
    .hero-widget-hover-bounce:hover { animation: hero-bounce 0.6s; }
`;

const TiktokIcon = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    {...props}
  >
    <path d="M21 7.5a4.5 4.5 0 0 1-4.5 4.5H12v6.5a2.5 2.5 0 0 0 5 0V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M12 7.5a4.5 4.5 0 0 1-4.5 4.5H3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

const socialIconMap = {
    facebook: ({color, ...props}) => <svg {...props} fill={color} role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Facebook</title><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>,
    instagram: ({color, ...props}) => <svg {...props} fill={color} role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Instagram</title><path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.717 2.126-1.384.666-.667 1.079-1.335 1.384-2.126C21.314.935 20.644.522 19.854.217 19.09.081 18.22-.045 16.947.012 15.667 0 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.06 1.17-.249 1.805-.413 2.227-.217.562-.477.96-.896 1.382-.42.419-.82.679-1.38.896-.423.164-1.057.36-2.227.413-1.266.057-1.646.07-4.85.07s-3.585-.015-4.85-.074c-1.17-.06-1.805-.249-2.227-.413-.563-.217-.96-.477-1.382-.896-.419-.42-.819-.679-1.381-.896-.164-.423-.36-1.057-.413-2.227-.057-1.266-.07-1.646-.07-4.85s.015-3.585.07-4.85c.06-1.17.249-1.805.413-2.227.217-.563.477-.96.896-1.382.42-.419.819-.679 1.381-.896.422-.164 1.057-.36 2.227-.413 1.266-.057 1.646-.07 4.85-.07zM12 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.88 1.44 1.44 0 000-2.88z"/></svg>,
    twitter: ({color, ...props}) => <svg {...props} fill={color} role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>X</title><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg>,
    youtube: ({color, ...props}) => <svg {...props} fill={color} role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>YouTube</title><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.017 3.017 0 0 0 2.122-2.136C24 16.07 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>,
    tiktok: ({color, ...props}) => <TiktokIcon fill={color} />,
    linkedin: ({color, ...props}) => <svg {...props} fill={color} role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>LinkedIn</title><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/></svg>,
};

const getEmbedUrl = (url) => {
    if (!url) return null;
    try {
        const urlObj = new URL(url);
        const autoplayParams = 'autoplay=1&mute=1';
        if (urlObj.hostname.includes('youtube.com')) {
            const videoId = urlObj.searchParams.get('v');
            return `https://www.youtube.com/embed/${videoId}?${autoplayParams}`;
        }
        if (urlObj.hostname.includes('youtu.be')) {
            const videoId = urlObj.pathname.slice(1);
            return `https://www.youtube.com/embed/${videoId}?${autoplayParams}`;
        }
        if (urlObj.hostname.includes('vimeo.com')) {
            const videoId = urlObj.pathname.split('/').pop();
            return `https://player.vimeo.com/video/${videoId}?${autoplayParams.replace('mute=1', 'muted=1')}`;
        }
    } catch (e) {
        // Not a valid URL
    }
    return null;
};

const hexToRgba = (hex, alpha) => {
    if (!/^#([A-Fa-f0-9]{3}){1,2}$/i.test(hex)) return hex; // Keep original if not a valid hex
    let c = hex.substring(1).split('');
    if (c.length === 3) {
        c = [c[0], c[0], c[1], c[1], c[2], c[2]];
    }
    c = '0x' + c.join('');
    return `rgba(${[(c>>16)&255, (c>>8)&255, c&255].join(',')},${alpha})`;
};

const WidgetPreview = ({ settings, links, socials, client }) => {
    const [view, setView] = useState('main'); // 'main' or 'chat'
    const [isPopupOpen, setIsPopupOpen] = useState(true);

    if (!settings) return null;

    const theme = settings.theme_settings || {};
    const headerStyle = {};
    if (theme.header_background_type === 'color' && theme.header_background_value) {
        headerStyle.backgroundColor = theme.header_background_value;
    } else if (theme.header_background_type === 'gradient' && theme.header_background_value) {
        headerStyle.backgroundImage = theme.header_background_value;
    } else if (theme.header_background_type === 'image' && theme.header_background_value) {
        headerStyle.backgroundImage = `url(${theme.header_background_value})`;
        headerStyle.backgroundSize = 'cover';
        headerStyle.backgroundPosition = 'center';
    }

    const opacity = (theme.background_opacity ?? 100) / 100;
    
    const bgStyle = {
        color: theme.text_color || '#1F2937',
        fontFamily: theme.font_family || 'Inter',
    };
    
    // Apply background image or solid color based on type
    if (theme.background_type === 'image' && theme.background_value) {
        bgStyle.backgroundImage = `url(${theme.background_value})`;
        bgStyle.backgroundSize = 'cover';
        bgStyle.backgroundPosition = 'center';
    } else if (theme.background_type === 'color') {
        const bgColor = theme.background_value || '#FFFFFF';
        bgStyle.backgroundColor = hexToRgba(bgColor, opacity);
    } else {
        // Default for other types like video or none specified
        bgStyle.backgroundColor = 'transparent'; // Ensure content can be seen over video
    }

    // This div is for a color overlay when an image is used, to handle opacity
    // If background is image, apply a semi-transparent white overlay to simulate opacity
    const colorOverlayStyle = (theme.background_type === 'image' && theme.background_value) ? {
        position: 'absolute',
        inset: 0,
        backgroundColor: 'rgba(255,255,255,1)', // Use solid white, and its own opacity controls the effect
        opacity: 1-opacity, // Opacity of the *overlay* (0 means fully visible image, 1 means fully obscured image by overlay)
        zIndex: -1
    } : { display: 'none' };
    
    const buttonStyle = (link = {}) => ({
        backgroundColor: link?.button_color || theme.button_color || '#3B82F6',
        color: link?.button_text_color || theme.button_text_color || '#FFFFFF',
        border: link.border_width ? `${link.border_width}px ${link.border_style || 'solid'} ${link.border_color || '#000000'}` : 'none',
        boxShadow: 'none',
        transition: 'transform 0.2s ease-in-out, filter 0.2s ease-in-out',
    });
    
    const contactButtonStyle = {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        color: theme.text_color || '#FFFFFF',
        backdropFilter: 'blur(5px)',
        border: `1px solid rgba(255, 255, 255, 0.3)`
    };

    const socialIconColor = theme.social_icon_color || '#475569';
    const videoEmbedUrl = settings.video_url ? getEmbedUrl(settings.video_url) : null;
    const videoBorderStyle = {};
    if (theme.video_border_settings?.enabled) {
        videoBorderStyle.border = `${theme.video_border_settings.width || 1}px solid ${theme.video_border_settings.color || '#E5E7EB'}`;
    }
    
    const MainView = () => (
        <div className="p-4 flex flex-col h-full">
            {(settings.logo_url || settings.welcome_title || settings.welcome_message || Object.keys(headerStyle).length > 0) && (
                <div style={headerStyle} className="p-4 rounded-t-lg -m-4 mb-3 text-center">
                    {settings.logo_url && <img src={settings.logo_url} alt="Logo" className="h-10 mx-auto mb-3 object-contain" />}
                    <h2 className="font-bold text-center text-lg">{settings.welcome_title || ''}</h2>
                    <p className="text-center text-sm opacity-80 mb-3">{settings.welcome_message || ''}</p>
                </div>
            )}
            
            {videoEmbedUrl && (
                <div className="aspect-video w-full rounded-lg overflow-hidden mb-3" style={videoBorderStyle}>
                    <iframe src={videoEmbedUrl} frameBorder="0" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className="w-full h-full"></iframe>
                </div>
            )}
            
            {client?.chatbot_settings?.enabled && (
                 <button style={buttonStyle({})} onClick={() => setView('chat')} className="w-full text-sm font-medium py-2 px-4 rounded-lg mb-3">
                    {settings.chatbot_button_text || 'Chat With Us'}
                </button>
            )}

            <div className="space-y-4 flex-grow overflow-y-auto overflow-x-hidden pr-1">
                {links.map(link => {
                    const hoverClass = `hero-widget-hover-${theme.button_hover_animation || 'grow'}`;
                    if ((link.type === 'link' || (link.type === 'tool' && link.tool_key === 'flow')) && link.style !== 'featured') {
                        return <a key={link.id} href="#" style={buttonStyle(link)} className={`block w-full text-center text-sm font-medium py-2 px-4 rounded-lg ${hoverClass}`}>{link.title}</a>
                    }
                    if ((link.type === 'link' || (link.type === 'tool' && link.tool_key === 'flow')) && link.style === 'featured') {
                        const btnStyle = buttonStyle(link);
                        return (
                            <a key={link.id} href="#" style={btnStyle} className="relative mt-4 block w-full text-center rounded-lg p-4 pt-8 transition-all hover:brightness-110">
                                {link.icon_url && (
                                     <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center shadow-md" style={{ backgroundColor: btnStyle.backgroundColor }}>
                                        {link.icon_url.startsWith('http') 
                                            ? <img src={link.icon_url} alt="icon" className="h-6 w-6 object-contain" />
                                            : <span className="text-2xl" style={{ color: btnStyle.color }}>{link.icon_url}</span>
                                        }
                                    </div>
                                )}
                                <p className="font-bold">{link.title}</p>
                                {link.description && <p className="text-xs opacity-80 mt-1 break-words">{link.description}</p>}
                            </a>
                        )
                    }
                    if (link.type === 'divider') {
                        return <hr key={link.id} className="border-t" style={{borderColor: link.divider_color || '#E2E8F0', borderWidth: `${link.divider_thickness || 1}px`}} />
                    }
                    if (link.type === 'contact_button') {
                        return <a key={link.id} href="#" style={contactButtonStyle} className="block w-full text-center text-sm font-medium py-2 px-4 rounded-lg">{link.title}</a>
                    }
                    if (link.type === 'text_block') {
                        const textSize = {
                            xs: 'text-xs', sm: 'text-sm', base: 'text-base', lg: 'text-lg',
                        }[link.font_size || 'sm'];
                        const fontWeight = {
                            normal: 'font-normal', bold: 'font-bold'
                        }[link.font_weight || 'normal'];
                        const textAlign = `text-${link.text_align || 'center'}`;
                        return <p key={link.id} style={{color: link.text_color || theme.text_color}} className={`py-1 ${textSize} ${fontWeight} ${textAlign}`}>{link.title}</p>
                    }
                    return null;
                })}
            </div>
            {Object.keys(socials).length > 0 && (
                <div className="flex justify-center items-center gap-4 pt-3 mt-auto">
                    {Object.entries(socials).map(([platform, url]) => {
                         const Icon = socialIconMap[platform];
                         return Icon ? <a key={platform} href={url} target="_blank" rel="noopener noreferrer" className="w-6 h-6"><Icon color={socialIconColor} /></a> : null
                    })}
                </div>
            )}
        </div>
    );
    
    const ChatView = () => (
        <div className="flex flex-col h-full bg-white text-slate-800">
            <div className="p-2 text-center border-b relative flex items-center justify-center flex-shrink-0">
                <button onClick={() => setView('main')} className="absolute left-2 top-1/2 -translate-y-1/2 text-sm p-1 rounded-md hover:bg-slate-100">&larr; Back</button>
                {client?.chatbot_settings?.avatar_url && <img src={client.chatbot_settings.avatar_url} className="w-8 h-8 rounded-full mr-2" />}
                <h3 className="font-semibold">{client?.chatbot_settings?.name || "AI Assistant"}</h3>
            </div>
            <div className="flex-grow overflow-hidden">
                <InteractiveChatPreview client={client} settings={client?.chatbot_settings} />
            </div>
        </div>
    );

    const shadowClass = {
        none: 'shadow-none',
        subtle: 'shadow-md',
        medium: 'shadow-xl',
        large: 'shadow-2xl'
    }[theme.popup_shadow || 'medium'];

    return (
        <>
        <style>{googleFonts}</style>
        <div className="relative w-[375px] h-[75vh]">
            <div className={`absolute bottom-5 right-5 z-10 ${isPopupOpen ? 'hidden' : 'flex'} items-center gap-3`}>
                {settings?.floating_button_cta && (
                    <div className="bg-white p-2 rounded-lg shadow-lg text-sm text-slate-700 transition-opacity">
                        {settings?.floating_button_cta}
                    </div>
                )}
                <button onClick={() => setIsPopupOpen(true)} style={{backgroundColor: theme.button_color || '#3B82F6', color: theme.button_text_color || '#FFFFFF'}} className="w-14 h-14 rounded-full flex items-center justify-content-center shadow-lg">
                    <img src={settings?.avatar_url || 'https://herowidget.b-cdn.net/hero-icon.png'} alt="avatar" className="w-8 h-8 rounded-full mx-auto" />
                </button>
            </div>
            <div className={`w-full h-full rounded-lg ${shadowClass} overflow-hidden flex flex-col relative transition-opacity duration-300 ${isPopupOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} style={{...bgStyle, zIndex: 0}}>
                <div style={colorOverlayStyle}></div> {/* This div handles the color overlay for background image opacity */}
                {theme.background_type === 'video' && theme.background_video_url && (
                    <video autoPlay loop muted playsInline className="absolute top-0 left-0 w-full h-full object-cover -z-10">
                        <source src={theme.background_video_url} type="video/mp4" />
                    </video>
                )}
                <button onClick={() => setIsPopupOpen(false)} className="absolute top-2 right-2 p-1 bg-black/30 text-white rounded-full leading-none z-10"><X className="w-4 h-4" /></button>
                {view === 'main' ? <MainView /> : <ChatView />}
            </div>
        </div>
        </>
    );
};


export default function ConnectionButtonSettings() {
    const [client, setClient] = useState(null);
    const [widget, setWidget] = useState(null);
    const [links, setLinks] = useState([]);
    const [socials, setSocials] = useState({});
    const [flows, setFlows] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState({logo: false, header_background: false, background: false, background_video: false, avatar: false});

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me().catch(() => ({ 
                client_id: "demo_client_123",
                avatar_url: "https://herowidget.b-cdn.net/hero-icon.png"
            }));
            const clientData = await Client.get(user.client_id).catch(() => ({
                id: "demo_client_123",
                name: "Demo Church",
                chatbot_settings: {
                    avatar_url: "https://herowidget.b-cdn.net/hero-icon.png"
                }
            }));
            setClient(clientData);

            const widgets = await ConnectionWidget.filter({ client_id: user.client_id }).catch(() => []);
            let currentWidget = widgets[0];
            if (!currentWidget) {
                currentWidget = await ConnectionWidget.create({ client_id: user.client_id, theme_settings: {}, contact_info: {} }).catch(() => ({
                    id: "demo_widget_123",
                    client_id: user.client_id,
                    theme_settings: {
                        primary_color: "#3B82F6",
                        button_color: "#3B82F6",
                        button_text_color: "#FFFFFF"
                    },
                    contact_info: {},
                    avatar_url: "https://herowidget.b-cdn.net/hero-icon.png"
                }));
            }
            setWidget(currentWidget);

            const [linksData, socialsData, flowsData] = await Promise.all([
                ConnectionWidgetLink.filter({ widget_id: currentWidget.id }, 'order').catch(() => [
                    { id: "link_1", title: "Visit Our Website", url: "https://demochurch.com", order: 1 },
                    { id: "link_2", title: "Watch Live Stream", url: "https://demochurch.com/live", order: 2 }
                ]),
                ConnectionWidgetSocial.filter({ widget_id: currentWidget.id }).catch(() => [
                    { platform: "facebook", url: "https://facebook.com/demochurch" },
                    { platform: "instagram", url: "https://instagram.com/demochurch" }
                ]),
                Flow.filter({client_id: user.client_id}).catch(() => [
                    { id: "demo_flow_1", name: "Demo Connection Flow", type: "form" }
                ])
            ]);
            setLinks(linksData);
            setFlows(flowsData);
            setSocials(socialsData.reduce((acc, s) => ({...acc, [s.platform]: s.url}), {}));

        } catch (error) {
            toast.error("Failed to load settings.");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);
    
    const handleWidgetChange = (field, value) => {
        setWidget(prev => ({ ...prev, [field]: value }));
    };

    const handleThemeChange = (field, value) => {
        setWidget(prev => ({
            ...prev,
            theme_settings: { ...(prev.theme_settings || {}), [field]: value }
        }));
    };
    
    const handleFileUpload = async (file, field, uploadKey, isThemeSetting = true) => {
        if (!file) return;
        setIsUploading(prev => ({...prev, [uploadKey]: true}));
        try {
            const { file_url } = await UploadFile({ file });
            if(isThemeSetting) {
                handleThemeChange(field, file_url);
            } else {
                handleWidgetChange(field, file_url);
            }
            toast.success(`${uploadKey.replace('_', ' ')} uploaded!`);
        } catch (error) {
            toast.error("Upload failed.");
        } finally {
            setIsUploading(prev => ({...prev, [uploadKey]: false}));
        }
    };

    const handleSocialChange = (platform, url) => {
        setSocials(prev => ({ ...prev, [platform]: url }));
    };

    const handleAddLink = async (type) => {
        let newLinkData = {
            widget_id: widget.id,
            title: 'New Item',
            type: type,
            order: links.length,
        };

        if (type === 'link') newLinkData.title = 'New Link';
        if (type === 'divider') newLinkData.title = 'Divider';
        if (type === 'contact_button') newLinkData.title = 'Contact Us';
        if (type === 'text_block') newLinkData.title = 'Your text here...';

        const newLink = await ConnectionWidgetLink.create(newLinkData);
        setLinks(prev => [...prev, newLink]);
    };

    const handleUpdateLink = (id, field, value) => {
        const updatedLinks = links.map(link => link.id === id ? { ...link, [field]: value } : link);
        setLinks(updatedLinks);
    };
    
    const handleSaveLink = async (id) => {
      const linkToUpdate = links.find(l => l.id === id);
      if (linkToUpdate) {
          try {
              await ConnectionWidgetLink.update(id, linkToUpdate);
              toast.success("Link updated!");
          } catch (error) {
              toast.error("Failed to save link.");
          }
      }
    };

    const handleRemoveLink = async (id) => {
        await ConnectionWidgetLink.delete(id);
        setLinks(prev => prev.filter(link => link.id !== id));
    };

    const onDragEnd = async (result) => {
        if (!result.destination) return;
        const items = Array.from(links);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);
        
        setLinks(items);

        // Update order in the backend
        const updatePromises = items.map((item, index) => 
            ConnectionWidgetLink.update(item.id, { order: index })
        );
        await Promise.all(updatePromises);
        toast.success("Link order saved!");
    };
    
    const handleSave = async () => {
        setIsSaving(true);
        try {
            // Save widget settings
            await ConnectionWidget.update(widget.id, widget);

            // Save social links
            const socialPlatforms = Object.keys(socialIconMap);
            const existingSocials = await ConnectionWidgetSocial.filter({widget_id: widget.id});

            const promises = socialPlatforms.map(platform => {
                const existing = existingSocials.find(s => s.platform === platform);
                const url = socials[platform];
                if (url && existing) {
                    return ConnectionWidgetSocial.update(existing.id, { url });
                } else if (url && !existing) {
                    return ConnectionWidgetSocial.create({ widget_id: widget.id, platform, url });
                } else if (!url && existing) {
                    return ConnectionWidgetSocial.delete(existing.id);
                }
                return Promise.resolve();
            });
            
            await Promise.all(promises);

            toast.success("Settings saved successfully!");
        } catch (error) {
            console.error(error);
            toast.error("Failed to save settings.");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <div className="p-6 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto" /></div>;
    }

    const embedCode = widget ? `<div id="heros-connection-widget-root"></div>\n<script src="https://heroos.hero.church/api/functions/connectionWidgetScript?widget_id=${widget.id}" async defer></script>` : '';

    return (
        <>
        <style>{hoverAnimations}</style>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6 max-w-7xl mx-auto">
            <div className="lg:col-span-2 space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-2"><MessageSquare className="w-8 h-8 text-blue-600"/>Connection Button</h1>
                        <p className="text-slate-500 mt-1">Configure your all-in-one website widget.</p>
                    </div>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2"/> : <Save className="w-4 h-4 mr-2"/>}
                        Save All Changes
                    </Button>
                </div>
                
                <Card>
                    <CardHeader>
                        <CardTitle>General Content</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                           <div className="space-y-2">
                                <Label>Floating Button Avatar</Label>
                                <div className="flex items-center gap-2">
                                    <Input id="avatar-upload" type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e.target.files[0], 'avatar_url', 'avatar', false)} disabled={isUploading.avatar} />
                                    <Button asChild variant="outline"><label htmlFor="avatar-upload" className="cursor-pointer flex items-center gap-2">{isUploading.avatar ? <Loader2 className="w-4 h-4 animate-spin"/> : <Upload className="w-4 h-4" />} Upload</label></Button>
                                    {widget.avatar_url && <Button variant="ghost" size="sm" className="text-red-500" onClick={() => handleWidgetChange('avatar_url', '')}>Remove</Button>}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Header Logo</Label>
                                <div className="flex items-center gap-2">
                                    <Input id="logo-upload" type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e.target.files[0], 'logo_url', 'logo', false)} disabled={isUploading.logo} />
                                    <Button asChild variant="outline"><label htmlFor="logo-upload" className="cursor-pointer flex items-center gap-2">{isUploading.logo ? <Loader2 className="w-4 h-4 animate-spin"/> : <Upload className="w-4 h-4" />} Upload</label></Button>
                                    {widget.logo_url && <Button variant="ghost" size="sm" className="text-red-500" onClick={() => handleWidgetChange('logo_url', '')}>Remove</Button>}
                                </div>
                            </div>
                        </div>
                        <div className="space-y-2">
                             <Label>Floating Button CTA</Label>
                             <Input value={widget.floating_button_cta || ''} onChange={e => handleWidgetChange('floating_button_cta', e.target.value)} placeholder="e.g. Questions? Chat with us!"/>
                        </div>
                        <div className="space-y-2">
                            <Label>Welcome Video URL</Label>
                            <Input value={widget.video_url || ''} onChange={e => handleWidgetChange('video_url', e.target.value)} placeholder="YouTube or Vimeo link..." />
                        </div>
                        <div className="space-y-2">
                            <Label>Welcome Title</Label>
                            <Input value={widget.welcome_title || ''} onChange={e => handleWidgetChange('welcome_title', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Welcome Message</Label>
                            <Textarea value={widget.welcome_message || ''} onChange={e => handleWidgetChange('welcome_message', e.target.value)} rows={3} />
                        </div>
                         <div className="space-y-2">
                            <Label>Chat Button Text</Label>
                            <Input value={widget.chatbot_button_text || ''} onChange={e => handleWidgetChange('chatbot_button_text', e.target.value)} />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Links, Buttons & Content</CardTitle>
                        <CardDescription>Drag and drop items to reorder them.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <DragDropContext onDragEnd={onDragEnd}>
                            <Droppable droppableId="links">
                                {(provided) => (
                                    <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                                        {links.map((link, index) => (
                                            <Draggable key={link.id} draggableId={link.id} index={index}>
                                                {(provided) => (
                                                    <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} className="flex items-start gap-2 p-3 bg-slate-50 rounded-lg border">
                                                        <GripVertical className="text-slate-400 mt-2" />
                                                        
                                                        <div className="flex-grow space-y-2">
                                                            {link.type === 'link' || link.type === 'tool' ? (
                                                              <div className="space-y-2">
                                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                                    <Input value={link.title} onChange={e => handleUpdateLink(link.id, 'title', e.target.value)} onBlur={() => handleSaveLink(link.id)} placeholder="Button Title"/>
                                                                    <Select value={link.tool_key || 'link'} onValueChange={val => { handleUpdateLink(link.id, 'tool_key', val === 'link' ? null : val); handleUpdateLink(link.id, 'type', val === 'link' ? 'link' : 'tool'); handleSaveLink(link.id); }}>
                                                                        <SelectTrigger><SelectValue/></SelectTrigger>
                                                                        <SelectContent>
                                                                            <SelectItem value="link">URL</SelectItem>
                                                                            <SelectItem value="flow">Flow</SelectItem>
                                                                        </SelectContent>
                                                                    </Select>
                                                                </div>
                                                                 {link.tool_key === 'flow' ? (
                                                                    <Select value={link.flow_id || ''} onValueChange={val => {handleUpdateLink(link.id, 'flow_id', val); handleSaveLink(link.id);}}>
                                                                         <SelectTrigger><SelectValue placeholder="Select a flow..."/></SelectTrigger>
                                                                         <SelectContent>
                                                                            {flows.map(f => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}
                                                                         </SelectContent>
                                                                    </Select>
                                                                 ) : (
                                                                    <Input value={link.url || ''} onChange={e => handleUpdateLink(link.id, 'url', e.target.value)} onBlur={() => handleSaveLink(link.id)} placeholder="https://..."/>
                                                                 )}
                                                                 
                                                                 {link.style === 'featured' && (
                                                                     <div className="space-y-2">
                                                                        <Textarea value={link.description || ''} onChange={e => handleUpdateLink(link.id, 'description', e.target.value)} onBlur={() => handleSaveLink(link.id)} placeholder="Description for featured button" rows={2}/>
                                                                        <div>
                                                                            <Input value={link.icon_url || ''} onChange={e => handleUpdateLink(link.id, 'icon_url', e.target.value)} onBlur={() => handleSaveLink(link.id)} placeholder="Icon or Emoji"/>
                                                                            <p className="text-xs text-slate-500 mt-1">Tip: Win + . or Cmd + Ctrl + Space for emojis.</p>
                                                                        </div>
                                                                     </div>
                                                                 )}

                                                                 <div className="flex items-center gap-4 pt-2 border-t flex-wrap">
                                                                     <div className="flex items-center gap-2">
                                                                         <Label className="text-xs">Style</Label>
                                                                         <Select value={link.style || 'default'} onValueChange={val => {handleUpdateLink(link.id, 'style', val); handleSaveLink(link.id);}}>
                                                                            <SelectTrigger className="w-24"><SelectValue/></SelectTrigger>
                                                                            <SelectContent>
                                                                                <SelectItem value="default">Default</SelectItem>
                                                                                <SelectItem value="featured">Featured</SelectItem>
                                                                            </SelectContent>
                                                                        </Select>
                                                                    </div>
                                                                    {/* This is the old highlight button, remove it or keep as a different style option. For now, removing */}
                                                                    
                                                                    <div className="flex items-center gap-2">
                                                                        <Label className="text-xs">Btn Color</Label>
                                                                        <div className="w-16"><ColorPicker color={link.button_color || widget.theme_settings?.button_color ||'#3B82F6'} onChange={val => {handleUpdateLink(link.id, 'button_color', val); handleSaveLink(link.id);}} /></div>
                                                                    </div>
                                                                    <div className="flex items-center gap-2">
                                                                        <Label className="text-xs">Txt Color</Label>
                                                                        <div className="w-16"><ColorPicker color={link.button_text_color || widget.theme_settings?.button_text_color || '#FFFFFF'} onChange={val => {handleUpdateLink(link.id, 'button_text_color', val); handleSaveLink(link.id);}} /></div>
                                                                     </div>
                                                                     <div className="flex items-center gap-2">
                                                                        <Label className="text-xs">Border</Label>
                                                                        <Input type="number" value={link.border_width || ''} onChange={e => handleUpdateLink(link.id, 'border_width', parseInt(e.target.value) || 0)} onBlur={() => handleSaveLink(link.id)} className="w-12 text-center" min="0" placeholder="0"/>
                                                                        <Select value={link.border_style || 'solid'} onValueChange={val => {handleUpdateLink(link.id, 'border_style', val); handleSaveLink(link.id);}}>
                                                                            <SelectTrigger className="w-20"><SelectValue/></SelectTrigger>
                                                                            <SelectContent>
                                                                                <SelectItem value="solid">Solid</SelectItem>
                                                                                <SelectItem value="dashed">Dashed</SelectItem>
                                                                                <SelectItem value="dotted">Dotted</SelectItem>
                                                                            </SelectContent>
                                                                        </Select>
                                                                        <div className="w-16"><ColorPicker color={link.border_color || '#000000'} onChange={val => {handleUpdateLink(link.id, 'border_color', val); handleSaveLink(link.id);}} /></div>
                                                                     </div>
                                                                 </div>
                                                              </div>
                                                            ) : link.type === 'divider' ? (
                                                                <div className="flex items-center gap-4">
                                                                    <p className="text-sm text-slate-500 font-medium">Divider Line</p>
                                                                    <div className="flex items-center gap-2 ml-auto">
                                                                        <Label className="text-xs">Color</Label>
                                                                        <div className="w-24"><ColorPicker color={link.divider_color || '#E2E8F0'} onChange={val => {handleUpdateLink(link.id, 'divider_color', val); handleSaveLink(link.id);}} /></div>
                                                                        <Label className="text-xs">Thickness</Label>
                                                                        <Input type="number" value={link.divider_thickness || 1} onChange={e => handleUpdateLink(link.id, 'divider_thickness', parseInt(e.target.value) || 1)} onBlur={() => handleSaveLink(link.id)} className="w-16" min="1"/>
                                                                    </div>
                                                                </div>
                                                            ) : link.type === 'contact_button' ? (
                                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                                    <Input value={link.title} onChange={e => handleUpdateLink(link.id, 'title', e.target.value)} onBlur={() => handleSaveLink(link.id)} placeholder="Button Title"/>
                                                                    <Select value={link.contact_method} onValueChange={val => {handleUpdateLink(link.id, 'contact_method', val); handleSaveLink(link.id);}}>
                                                                        <SelectTrigger><SelectValue placeholder="Action..."/></SelectTrigger>
                                                                        <SelectContent>
                                                                            <SelectItem value="phone">Call Phone</SelectItem>
                                                                            <SelectItem value="email">Send Email</SelectItem>
                                                                            <SelectItem value="sms">Send SMS</SelectItem>
                                                                        </SelectContent>
                                                                    </Select>
                                                                </div>
                                                            ) : link.type === 'text_block' ? (
                                                                <div className="space-y-2">
                                                                     <Textarea value={link.title} onChange={e => handleUpdateLink(link.id, 'title', e.target.value)} onBlur={() => handleSaveLink(link.id)} placeholder="Enter your text here..." className="bg-white" rows={2}/>
                                                                     <div className="flex items-center gap-4 flex-wrap">
                                                                        <Select value={link.font_size || 'sm'} onValueChange={val => {handleUpdateLink(link.id, 'font_size', val); handleSaveLink(link.id);}}>
                                                                            <SelectTrigger className="w-24"><SelectValue/></SelectTrigger>
                                                                            <SelectContent>
                                                                                <SelectItem value="xs">Extra Small</SelectItem>
                                                                                <SelectItem value="sm">Small</SelectItem>
                                                                                <SelectItem value="base">Normal</SelectItem>
                                                                                <SelectItem value="lg">Large</SelectItem>
                                                                            </SelectContent>
                                                                        </Select>
                                                                        <Select value={link.font_weight || 'normal'} onValueChange={val => {handleUpdateLink(link.id, 'font_weight', val); handleSaveLink(link.id);}}>
                                                                            <SelectTrigger className="w-24"><SelectValue/></SelectTrigger>
                                                                            <SelectContent>
                                                                                <SelectItem value="normal">Normal</SelectItem>
                                                                                <SelectItem value="bold">Bold</SelectItem>
                                                                            </SelectContent>
                                                                        </Select>
                                                                        <Select value={link.text_align || 'center'} onValueChange={val => {handleUpdateLink(link.id, 'text_align', val); handleSaveLink(link.id);}}>
                                                                            <SelectTrigger className="w-24"><SelectValue/></SelectTrigger>
                                                                            <SelectContent>
                                                                                <SelectItem value="left">Left</SelectItem>
                                                                                <SelectItem value="center">Center</SelectItem>
                                                                                <SelectItem value="right">Right</SelectItem>
                                                                            </SelectContent>
                                                                        </Select>
                                                                        <div className="flex items-center gap-2">
                                                                            <Label className="text-xs">Color</Label>
                                                                            <div className="w-24"><ColorPicker color={link.text_color || widget.theme_settings?.text_color || '#1F2937'} onChange={val => {handleUpdateLink(link.id, 'text_color', val); handleSaveLink(link.id);}} /></div>
                                                                        </div>
                                                                     </div>
                                                                </div>
                                                            ) : null}
                                                        </div>
                                                        
                                                        <Button variant="ghost" size="icon" onClick={() => handleRemoveLink(link.id)} className="self-center"><Trash2 className="w-4 h-4 text-red-500" /></Button>
                                                    </div>
                                                )}
                                            </Draggable>
                                        ))}
                                        {provided.placeholder}
                                    </div>
                                )}
                            </Droppable>
                        </DragDropContext>
                        <div className="flex gap-2 pt-2 border-t mt-2 flex-wrap">
                           <Button variant="outline" size="sm" onClick={() => handleAddLink('link')}><Plus className="w-4 h-4 mr-2"/>Add Button</Button>
                           <Button variant="outline" size="sm" onClick={() => handleAddLink('contact_button')}><Plus className="w-4 h-4 mr-2"/>Add Contact</Button>
                           <Button variant="outline" size="sm" onClick={() => handleAddLink('divider')}><Plus className="w-4 h-4 mr-2"/>Add Divider</Button>
                           <Button variant="outline" size="sm" onClick={() => handleAddLink('text_block')}><Plus className="w-4 h-4 mr-2"/>Add Text</Button>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader><CardTitle>Appearance</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Font</Label>
                            <Select value={widget.theme_settings?.font_family || 'Inter'} onValueChange={val => handleThemeChange('font_family', val)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Inter">Inter</SelectItem>
                                    <SelectItem value="Roboto">Roboto</SelectItem>
                                    <SelectItem value="Lato">Lato</SelectItem>
                                    <SelectItem value="Montserrat">Montserrat</SelectItem>
                                    <SelectItem value="Open Sans">Open Sans</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                             <Label>Header Background</Label>
                             <Select value={widget.theme_settings?.header_background_type || 'color'} onValueChange={val => handleThemeChange('header_background_type', val)}>
                                 <SelectTrigger><SelectValue /></SelectTrigger>
                                 <SelectContent>
                                     <SelectItem value="color">Solid Color</SelectItem>
                                     <SelectItem value="gradient">Gradient</SelectItem>
                                     <SelectItem value="image">Image</SelectItem>
                                 </SelectContent>
                             </Select>
                             {widget.theme_settings?.header_background_type === 'color' ? (
                                <ColorPicker color={widget.theme_settings?.header_background_value || '#FFFFFF'} onChange={val => handleThemeChange('header_background_value', val)} />
                            ) : widget.theme_settings?.header_background_type === 'gradient' ? (
                                <Input value={widget.theme_settings?.header_background_value || ''} onChange={e => handleThemeChange('header_background_value', e.target.value)} placeholder="e.g. linear-gradient(...)"/>
                             ) : (
                                <div className="flex items-center gap-2">
                                    <Input id="header-upload" type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e.target.files[0], 'header_background_value', 'header_background')} disabled={isUploading.header_background} />
                                    <Button asChild variant="outline"><label htmlFor="header-upload" className="cursor-pointer flex items-center gap-2">{isUploading.header_background ? <Loader2 className="w-4 h-4 animate-spin"/> : <Upload className="w-4 h-4" />} Upload</label></Button>
                                    {widget.theme_settings?.header_background_value?.startsWith('http') && <img src={widget.theme_settings.header_background_value} className="h-10 w-16 object-cover rounded-md border" />}
                                     {widget.theme_settings?.header_background_value && <Button variant="ghost" size="sm" className="text-red-500" onClick={() => handleThemeChange('header_background_value', '')}>Remove</Button>}
                                </div>
                             )}
                        </div>
                        <div className="space-y-2">
                            <Label>Popup Background</Label>
                            <Select value={widget.theme_settings?.background_type || 'color'} onValueChange={val => handleThemeChange('background_type', val)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="color">Solid Color</SelectItem>
                                    <SelectItem value="image">Image</SelectItem>
                                    <SelectItem value="video">Video</SelectItem>
                                </SelectContent>
                            </Select>
                            <div className="space-y-2">
                                {widget.theme_settings?.background_type === 'image' && (
                                    <div className="flex items-center gap-2">
                                        <Input id="bg-upload" type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e.target.files[0], 'background_value', 'background')} disabled={isUploading.background} />
                                        <Button asChild variant="outline"><label htmlFor="bg-upload" className="cursor-pointer flex items-center gap-2">{isUploading.background ? <Loader2 className="w-4 h-4 animate-spin"/> : <Upload className="w-4 h-4" />} Upload Image</label></Button>
                                        {widget.theme_settings?.background_value?.startsWith('http') && <img src={widget.theme_settings.background_value} className="h-10 w-16 object-cover rounded-md border" />}
                                        {widget.theme_settings?.background_value && <Button variant="ghost" size="sm" className="text-red-500" onClick={() => handleThemeChange('background_value', '')}>Remove</Button>}
                                    </div>
                                )}
                                {widget.theme_settings?.background_type === 'video' && (
                                    <div className="flex items-center gap-2">
                                         <Input id="bg-video-upload" type="file" accept="video/*" className="hidden" onChange={(e) => handleFileUpload(e.target.files[0], 'background_video_url', 'background_video')} disabled={isUploading.background_video} />
                                        <Button asChild variant="outline"><label htmlFor="bg-video-upload" className="cursor-pointer flex items-center gap-2">{isUploading.background_video ? <Loader2 className="w-4 h-4 animate-spin"/> : <Upload className="w-4 h-4" />} Upload Video</label></Button>
                                        {widget.theme_settings?.background_video_url && <Button variant="ghost" size="sm" className="text-red-500" onClick={() => handleThemeChange('background_video_url', '')}>Remove</Button>}
                                    </div>
                                )}
                                {widget.theme_settings?.background_type !== 'video' && (
                                    <div className="space-y-2">
                                        {widget.theme_settings?.background_type === 'color' && <ColorPicker color={widget.theme_settings?.background_value || '#FFFFFF'} onChange={val => handleThemeChange('background_value', val)} />}
                                        <div className="flex items-center gap-2">
                                            <Label className="text-sm w-20 flex-shrink-0">Opacity</Label>
                                            <Slider
                                                value={[widget.theme_settings?.background_opacity || 100]}
                                                onValueChange={(val) => handleThemeChange('background_opacity', val[0])}
                                                max={100} step={1}
                                                className="flex-grow"
                                            />
                                            <span className="text-sm font-mono w-12 text-right">{widget.theme_settings?.background_opacity || 100}%</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                         <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Button Color</Label>
                                <ColorPicker color={widget.theme_settings?.button_color || '#3B82F6'} onChange={val => handleThemeChange('button_color', val)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Button Text Color</Label>
                                <ColorPicker color={widget.theme_settings?.button_text_color || '#FFFFFF'} onChange={val => handleThemeChange('button_text_color', val)} />
                            </div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <Label>Button Hover Animation</Label>
                                <Select value={widget.theme_settings?.button_hover_animation || 'grow'} onValueChange={val => handleThemeChange('button_hover_animation', val)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">None</SelectItem>
                                        <SelectItem value="grow">Grow</SelectItem>
                                        <SelectItem value="pulse">Pulse</SelectItem>
                                        <SelectItem value="shake">Shake</SelectItem>
                                        <SelectItem value="bounce">Bounce</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                             <div className="space-y-2">
                                <Label>Popup Drop Shadow</Label>
                                <Select value={widget.theme_settings?.popup_shadow || 'medium'} onValueChange={val => handleThemeChange('popup_shadow', val)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">None</SelectItem>
                                        <SelectItem value="subtle">Subtle</SelectItem>
                                        <SelectItem value="medium">Medium</SelectItem>
                                        <SelectItem value="large">Large</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Video Border</Label>
                             <div className="flex items-center gap-2">
                                <Switch id="video-border-enabled" checked={widget.theme_settings?.video_border_settings?.enabled || false} onCheckedChange={val => handleThemeChange('video_border_settings', {...(widget.theme_settings?.video_border_settings || {}), enabled: val})} />
                                <Label htmlFor="video-border-enabled">Enable Border</Label>
                             </div>
                            {widget.theme_settings?.video_border_settings?.enabled && (
                                <div className="grid grid-cols-2 gap-4 pt-2 pl-8">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Width (px)</Label>
                                        <Input type="number" min="1" value={widget.theme_settings?.video_border_settings?.width || 1} onChange={e => handleThemeChange('video_border_settings', {...(widget.theme_settings?.video_border_settings || {}), width: parseInt(e.target.value) || 1})} />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Color</Label>
                                        <ColorPicker color={widget.theme_settings?.video_border_settings?.color || '#E5E7EB'} onChange={val => handleThemeChange('video_border_settings', {...(widget.theme_settings?.video_border_settings || {}), color: val})} />
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <Label>Popup Text Color</Label>
                                <ColorPicker color={widget.theme_settings?.text_color || '#1F2937'} onChange={val => handleThemeChange('text_color', val)} />
                            </div>
                             <div className="space-y-2">
                                <Label>Social Icons Color</Label>
                                <ColorPicker color={widget.theme_settings?.social_icon_color || '#475569'} onChange={val => handleThemeChange('social_icon_color', val)} />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                 <Card>
                    <CardHeader><CardTitle>Contact & Socials</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                             <div className="space-y-2">
                                <Label>Contact Phone</Label>
                                <Input value={widget.contact_info?.phone || ''} onChange={e => handleWidgetChange('contact_info', {...widget.contact_info, phone: e.target.value})} placeholder="(555) 123-4567"/>
                             </div>
                              <div className="space-y-2">
                                <Label>Contact Email</Label>
                                <Input value={widget.contact_info?.email || ''} onChange={e => handleWidgetChange('contact_info', {...widget.contact_info, email: e.target.value})} placeholder="hello@yourchurch.com"/>
                             </div>
                             <div className="space-y-2">
                                <Label>Contact SMS</Label>
                                <Input value={widget.contact_info?.sms || ''} onChange={e => handleWidgetChange('contact_info', {...widget.contact_info, sms: e.target.value})} placeholder="+15551234567"/>
                             </div>
                        </div>
                         <div className="space-y-2">
                             <Label>Social Media Links</Label>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {Object.keys(socialIconMap).map(platform => (
                                    <div key={platform} className="flex items-center gap-2">
                                        <div className="w-6 h-6">{socialIconMap[platform]({color: '#475569'})}</div>
                                        <Input
                                            value={socials[platform] || ''}
                                            onChange={e => handleSocialChange(platform, e.target.value)}
                                            placeholder={`https://...`}
                                            className="capitalize"
                                        />
                                    </div>
                                ))}
                             </div>
                         </div>
                    </CardContent>
                 </Card>

                 <Card>
                    <CardHeader>
                        <CardTitle>Share & Embed</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Label>Embed Code</Label>
                        <p className="text-sm text-slate-500 mb-2">Copy and paste this code into your website's HTML where you want the button to appear.</p>
                        <Textarea value={embedCode} readOnly rows={3} className="font-mono text-xs"/>
                        <Button variant="outline" size="sm" className="mt-2" onClick={() => {navigator.clipboard.writeText(embedCode); toast.success("Embed code copied!")}}>Copy Code</Button>
                    </CardContent>
                 </Card>

            </div>
            <div className="lg:col-span-1">
                <div className="sticky top-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Live Preview</CardTitle>
                        </CardHeader>
                        <CardContent className="bg-slate-100 p-4 flex justify-center items-center">
                            <WidgetPreview settings={widget} links={links} socials={socials} client={client}/>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
        </>
    );
}
