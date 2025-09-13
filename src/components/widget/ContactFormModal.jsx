import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { sendSingleEmail } from '@/api/functions';
import { sendSingleSMS } from '@/api/functions';

export default function ContactFormModal({ client, contactMethod, onClose }) {
    const [name, setName] = useState('');
    const [contactInfo, setContactInfo] = useState('');
    const [message, setMessage] = useState('');
    const [isSending, setIsSending] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSending(true);

        const toEmail = client?.contact_email;
        const toPhone = client?.contact_phone;
        
        try {
            if (contactMethod === 'email') {
                if (!toEmail) throw new Error("Church contact email is not configured.");
                await sendSingleEmail({
                    to: toEmail,
                    subject: `New Message from ${name} via Connection Widget`,
                    body: `Name: ${name}\nEmail: ${contactInfo}\n\nMessage:\n${message}`,
                });
            } else if (contactMethod === 'sms') {
                if (!toPhone) throw new Error("Church contact phone is not configured.");
                await sendSingleSMS({
                    to: toPhone,
                    message: `New Message from ${name} (${contactInfo}): ${message}`,
                });
            }
            toast.success("Your message has been sent!");
            onClose(true);
        } catch (error) {
            toast.error("Failed to send message. Please try again later.");
            console.error("Failed to send contact form:", error);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-sm relative shadow-xl">
                <Button variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => onClose(false)}>
                    <X className="w-4 h-4" />
                </Button>
                <h3 className="text-lg font-semibold mb-1">Contact Us</h3>
                <p className="text-sm text-slate-500 mb-4">Send us a quick message and we'll get back to you soon.</p>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="name">Your Name</Label>
                        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="contact-info">{contactMethod === 'email' ? 'Your Email' : 'Your Phone Number'}</Label>
                        <Input 
                            id="contact-info" 
                            type={contactMethod === 'email' ? 'email' : 'tel'} 
                            value={contactInfo} 
                            onChange={(e) => setContactInfo(e.target.value)} 
                            required 
                        />
                    </div>
                    <div>
                        <Label htmlFor="message">Message</Label>
                        <Textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} required rows={4} />
                    </div>
                    <Button type="submit" className="w-full" disabled={isSending}>
                        {isSending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                        Send Message
                    </Button>
                </form>
            </div>
        </div>
    );
}