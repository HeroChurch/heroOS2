import React from 'react';
import { Mail, Phone, MessageSquare, ExternalLink } from 'lucide-react';

const WhatsAppIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className={className} fill="currentColor">
        <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.8 0-65.7-10.8-94-31.3l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-22.5-35.4-34.4-77.3-34.4-120.7 0-107.8 87.4-195.3 195.3-195.3 53.9 0 104.5 21.1 142.8 59.5 38.2 38.3 59.4 89 59.4 142.9.1 107.8-87.5 195.4-195.4 195.4zm105.9-158.7c-6.2-3.1-36.7-18.2-42.4-20.3-5.7-2.1-9.8-3.1-13.9 3.1-4.1 6.2-16.1 20.3-19.8 24.3-3.7 4.1-7.4 4.6-13.7 1.5-6.2-3.1-26.3-9.6-50-30.8-18.5-16.4-31-36.7-34.7-42.9-3.7-6.2-.4-9.6 2.8-12.7 2.9-2.9 6.2-7.4 9.3-11.1 3.1-3.7 4.1-6.2 6.2-10.4 2.1-4.1 1-7.8-.5-10.8-1.5-3.1-13.9-33.5-19-45.9-5.2-12.4-10.4-10.8-14.5-10.8-4.1 0-8.8.5-13.2.5-4.4 0-11.5 1.5-17.5 7.4-6.1 6.2-23.2 22.6-23.2 55.2 0 32.6 23.8 64 27.1 68.1 3.3 4.1 46.2 70.2 113.2 99.7 16.6 7.4 29.7 11.8 39.8 15.3 10.1 3.5 19.3 3 26.7-1.5 8.2-4.6 24.4-19.8 27.8-31.6 3.4-11.8 3.4-21.9 2.4-31.6-.5-9.7-3.2-15.3-6.3-18.4z" />
    </svg>
);

const ContactButton = ({ href, icon, text, style }) => (
    <a
        href={href}
        style={style}
        className="w-full text-sm font-semibold p-3 rounded-lg shadow-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
        target="_blank"
        rel="noopener noreferrer"
    >
        {icon}
        {text}
    </a>
);

export default function ContactButtons({ contactInfo, themeSettings }) {
    if (!contactInfo || Object.values(contactInfo).every(v => !v)) {
        return null;
    }
    
    const buttonStyle = {
        backgroundColor: themeSettings?.button_color || '#3B82F6',
        color: themeSettings?.button_text_color || '#FFFFFF',
    };
    
    const contactMethods = [
        {
            key: 'email',
            value: contactInfo.email,
            text: contactInfo.email_button_text || 'Email Us',
            href: `mailto:${contactInfo.email}`,
            icon: <Mail className="w-4 h-4" />
        },
        {
            key: 'phone',
            value: contactInfo.phone,
            text: contactInfo.phone_button_text || 'Call Us',
            href: `tel:${contactInfo.phone}`,
            icon: <Phone className="w-4 h-4" />
        },
        {
            key: 'sms',
            value: contactInfo.sms,
            text: contactInfo.sms_button_text || 'Text Us',
            href: `sms:${contactInfo.sms}`,
            icon: <MessageSquare className="w-4 h-4" />
        },
        {
            key: 'whatsapp',
            value: contactInfo.whatsapp,
            text: contactInfo.whatsapp_button_text || 'Chat on WhatsApp',
            href: `https://wa.me/${contactInfo.whatsapp?.replace(/\D/g, '')}`,
            icon: <WhatsAppIcon className="w-4 h-4" />
        }
    ];

    return (
        <div className="space-y-3">
            {contactMethods.filter(c => c.value).map(contact => (
                <ContactButton
                    key={contact.key}
                    href={contact.href}
                    icon={contact.icon}
                    text={contact.text}
                    style={buttonStyle}
                />
            ))}
        </div>
    );
}