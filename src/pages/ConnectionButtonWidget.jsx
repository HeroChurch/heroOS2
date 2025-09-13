
import React, { useState, useEffect } from 'react';
import { ConnectionWidget, ConnectionWidgetLink, ConnectionWidgetSocial, Client } from '@/api/entities';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import WidgetChatInterface from '../components/widget/WidgetChatInterface';
import ContactButtons from '../components/widget/ContactButtons';
import ContactFormModal from '../components/widget/ContactFormModal';

const socialIcons = {
    facebook: ({color}) => <svg fill={color} role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Facebook</title><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>,
    instagram: ({color}) => <svg fill={color} role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Instagram</title><path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.717 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.148-.558-2.913-.306-.789-.717-1.459-1.384-2.126C21.314.935 20.644.522 19.854.217 19.09.081 18.22-.045 16.947.012 15.667 0 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.06 1.17-.249 1.805-.413 2.227-.217.562-.477.96-.896 1.382-.42.419-.82.679-1.38.896-.423.164-1.057.36-2.227.413-1.266.057-1.646.07-4.85.07s-3.585-.015-4.85-.074c-1.17-.06-1.805-.249-2.227-.413-.563-.217-.96-.477-1.382-.896-.419-.42-.679-.82-1.381-.896-.164-.423-.36-1.057-.413-2.227-.057-1.266-.07-1.646-.07-4.85s.015-3.585.07-4.85c.06-1.17.249-1.805.413-2.227.217-.563.477-.96.896-1.382.42-.419.819-.679 1.381-.896.422-.164 1.057-.36 2.227-.413 1.266-.057 1.646-.07 4.85-.07zM12 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.88 1.44 1.44 0 000-2.88z"/></svg>,
    twitter: ({color}) => <svg fill={color} role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>X</title><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg>,
    youtube: ({color}) => <svg fill={color} role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>YouTube</title><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>,
    tiktok: ({color}) => <svg fill={color} role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>TikTok</title><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.38 1.92-3.54 2.96-5.94 2.96-3.07 0-5.69-1.75-6.9-4.52-.69-1.51-1.03-3.13-1.03-4.76 0-3.15 1.86-5.65 4.74-6.9.1-.04.18-.08.28-.12.29-.11.56-.24.86-.33.39-.12.78-.25 1.17-.38.02-.01.04-.02.06-.02.28-.09.55-.19.83-.29 1.09-.4 2.16-.84 3.23-1.32.06-.02.12-.05.18-.08.02-.01.03-.02.05-.03.5-.25 1-.5 1.5-.73.01 0 .01-.01.02-.01.5-.24 1-.48 1.49-.71 0-.01 0-.01.01-.02v-4.4s-1.44.35-2.85.93c-1.02.42-1.98.96-2.92 1.5.01-1.49-.01-2.99.02-4.48z"/></svg>,
    linkedin: ({color}) => <svg fill={color} role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>LinkedIn</title><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/></svg>,
};


export default function ConnectionButtonWidget() {
    const [widgetData, setWidgetData] = useState(null);
    const [links, setLinks] = useState([]);
    const [socials, setSocials] = useState([]);
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [contactModal, setContactModal] = useState({ isOpen: false, method: '' });

    useEffect(() => {
        const loadData = async () => {
            const urlParams = new URLSearchParams(window.location.search);
            const clientId = urlParams.get('client_id');
            const widgetId = urlParams.get('widget_id'); // This might be used if a client has multiple widgets

            if (!clientId) {
                setIsLoading(false);
                return;
            }

            try {
                const clientData = await Client.get(clientId);
                setClient(clientData);

                let fetchedWidgets;
                if (widgetId) {
                    fetchedWidgets = [await ConnectionWidget.get(widgetId)];
                } else {
                    fetchedWidgets = await ConnectionWidget.filter({ client_id: clientId });
                }

                if (fetchedWidgets.length > 0) {
                    const currentWidget = fetchedWidgets[0];
                    setWidgetData(currentWidget);
                    
                    const [fetchedLinks, fetchedSocials] = await Promise.all([
                        ConnectionWidgetLink.filter({ widget_id: currentWidget.id }, 'order'),
                        ConnectionWidgetSocial.filter({ widget_id: currentWidget.id })
                    ]);

                    setLinks(fetchedLinks);
                    setSocials(fetchedSocials);
                }
            } catch (error) {
                console.error("Failed to load widget data:", error);
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, []);
    
    const handleContactClick = (method) => {
        setContactModal({ isOpen: true, method });
    };

    if (isLoading) {
        return <div className="flex items-center justify-center h-screen"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }

    if (!widgetData) {
        return <div className="p-4 text-center text-red-500">Widget not configured or client ID missing.</div>;
    }

    const { theme_settings } = widgetData;
    const bgColor = theme_settings?.background_type === 'color' ? theme_settings.background_value : 'transparent';
    const bgStyle = {
        backgroundColor: bgColor,
        backgroundImage: theme_settings?.background_type !== 'color' ? theme_settings.background_value : 'none',
        color: theme_settings?.text_color || '#1F2937',
    };
     const socialIconColor = theme_settings?.social_icon_color || '#475569';

    if (isChatOpen) {
        return <WidgetChatInterface client={client} onClose={() => setIsChatOpen(false)} />;
    }

    return (
        <>
            <div className="min-h-screen p-4 flex flex-col items-center" style={bgStyle}>
                <div className="w-full max-w-md mx-auto text-center">
                    {widgetData.logo_url && <img src={widgetData.logo_url} alt="Logo" className="w-24 h-24 rounded-full mx-auto mb-4" />}
                    <h1 className="text-2xl font-bold">{widgetData.welcome_title}</h1>
                    <p className="mt-2 text-lg">{widgetData.welcome_message}</p>
                </div>
                
                <div className="w-full max-w-md mx-auto mt-8 space-y-3">
                   {links.map(link => {
                       if(link.type === 'contact_button'){
                           return <ContactButtons key={link.id} button={link} onClick={() => handleContactClick(link.contact_method)} theme={theme_settings}/>
                       }
                       // Add other link types here if needed (divider, text_block etc)
                        return (
                             <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" className="block">
                                <Button className="w-full h-14 text-base" style={{backgroundColor: theme_settings.button_color, color: theme_settings.button_text_color}}>
                                    {link.title}
                                </Button>
                             </a>
                        )
                   })}
                   
                   <Button onClick={() => setIsChatOpen(true)} className="w-full h-14 text-base" style={{backgroundColor: theme_settings.button_color, color: theme_settings.button_text_color}}>
                       {widgetData.chatbot_button_text || 'Chat With Us'}
                   </Button>
                </div>

                {socials.length > 0 && (
                    <div className="flex justify-center gap-6 mt-8">
                        {socials.map(social => {
                            const Icon = socialIcons[social.platform];
                            return (
                                <a key={social.platform} href={social.url} target="_blank" rel="noopener noreferrer" className="w-6 h-6">
                                    {Icon && <Icon color={socialIconColor} />}
                                </a>
                            );
                        })}
                    </div>
                )}
            </div>
            {contactModal.isOpen && (
                <ContactFormModal 
                    client={client}
                    contactMethod={contactModal.method}
                    onClose={() => setContactModal({isOpen: false, method: ''})}
                />
            )}
        </>
    );
}
