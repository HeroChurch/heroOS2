
import React, { useState, useContext } from 'react';
import ChatbotContext from '../support/ChatbotContext';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SendEmail } from "@/api/integrations";
import { User } from "@/api/entities";
import {
  LifeBuoy,
  Mail,
  MessageSquare,
  Phone,
  Send,
  Bot,
  Loader2
} from "lucide-react";

export default function SupportWidget({ trigger, size = "md" }) {
  const [open, setOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [formData, setFormData] = useState({
    message: '',
    contactMethod: 'email',
    contactInfo: ''
  });

  const { toggleChat } = useContext(ChatbotContext);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault(); // Prevent default form submission behavior

    setIsSending(true);

    // If they choose chatbot, just open the chatbot.
    if (formData.contactMethod === 'chatbot') {
      toggleChat(true);
      setOpen(false); // Close the dialog
      setIsSending(false); // Reset loading state
      return;
    }

    try {
      const user = await User.me();
      const churchInfo = user.client_id ? `Church ID: ${user.client_id}` : 'Platform Admin User';

      const emailSubject = `heroOS Support Request`; // Subject is now generic, message in body
      const emailBody = `
        Support Request from heroOS Platform

        User: ${user.full_name || user.email}
        Email: ${user.email}
        ${churchInfo}

        Contact Method: ${formData.contactMethod === 'email' ? 'Email' : formData.contactMethod === 'text' ? 'Text Message' : 'Phone Call'}
        ${formData.contactInfo ? `Contact Info Provided: ${formData.contactInfo}` : ''}

        Message:
        ${formData.message}

        ---
        Sent from heroOS Support Widget
      `;

      let fromNameSuffix = '';
      switch (formData.contactMethod) {
          case 'email': fromNameSuffix = 'EMAIL REQUEST'; break;
          case 'text': fromNameSuffix = 'TEXT REQUEST'; break;
          case 'phone': fromNameSuffix = 'PHONE REQUEST'; break;
          default: fromNameSuffix = 'UNKNOWN REQUEST'; break;
      }

      await SendEmail({
        to: 'rex@hero.church',
        subject: emailSubject,
        body: emailBody,
        from_name: `heroOS Support (${fromNameSuffix})`
      });

      // On success, close the dialog and reset the form after a short delay
      setTimeout(() => {
        setOpen(false);
        setIsSending(false);
        setFormData({ message: '', contactMethod: 'email', contactInfo: '' });
      }, 2000);

    } catch (error) {
      console.error('Failed to send support message:', error);
      alert('Failed to send message. Please email rex@hero.church directly.');
      setIsSending(false); // Reset loading state on error
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button size={size}>
            <LifeBuoy className="mr-2 h-4 w-4" /> Get Support
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Contact Support</DialogTitle>
          <DialogDescription>
            Have a question or need help? Let us know.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="message">How can we help?</Label>
            <Textarea
              id="message"
              placeholder="Describe your issue or question..."
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>How should we contact you?</Label>
            <Select onValueChange={(value) => setFormData({ ...formData, contactMethod: value })} defaultValue="email">
              <SelectTrigger>
                <SelectValue placeholder="Select contact method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="chatbot">
                  <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4 text-blue-600" />
                    <span>Chat with AI Assistant</span>
                  </div>
                </SelectItem>
                <SelectItem value="email">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-600" />
                    <span>Email</span>
                  </div>
                </SelectItem>
                <SelectItem value="text">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-slate-600" />
                    <span>Text Message</span>
                  </div>
                </SelectItem>
                <SelectItem value="phone">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-600" />
                    <span>Phone Call</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          {formData.contactMethod !== 'chatbot' && (
            <div className="space-y-2">
              <Label htmlFor="contactInfo">{formData.contactMethod === 'email' ? 'Your Email' : 'Your Phone Number'}</Label>
              <Input
                id="contactInfo"
                placeholder={formData.contactMethod === 'email' ? 'you@example.com' : '(555) 123-4567'}
                value={formData.contactInfo}
                onChange={(e) => setFormData({ ...formData, contactInfo: e.target.value })}
              />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={handleSubmit} disabled={isSending}>
            {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            {formData.contactMethod === 'chatbot' ? 'Start Chat' : 'Send Request'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
