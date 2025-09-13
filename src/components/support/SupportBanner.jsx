import React, { useContext } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LifeBuoy, Mail, Phone, Bot, AlertTriangle, ExternalLink } from "lucide-react";
import ChatbotContext from './ChatbotContext';

export default function SupportBanner({ className = "" }) {
  const { toggleChat } = useContext(ChatbotContext);

  const handleAIChatClick = () => {
    toggleChat(true);
  };

  return (
    <Card className={`bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200 ${className}`}>
      <CardContent className="p-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-600 mt-0.5" />
            <div>
              <h3 className="font-semibold text-amber-900">Activate Your AI Church Chatbot</h3>
              <p className="text-amber-700 text-sm">
                Deploy a 24/7 AI assistant on your website to engage visitors, answer questions, and drive connections.
              </p>
               <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-blue-600">
                <button onClick={handleAIChatClick} className="flex items-center gap-1 hover:underline cursor-pointer">
                  <Bot className="w-3 h-3" />
                  <span>Chat with heroOS AI Assistant</span>
                </button>
                <div className="flex items-center gap-1">
                  <Mail className="w-3 h-3" />
                  <a href="mailto:rex@hero.church" className="hover:underline">rex@hero.church</a>
                </div>
                <div className="flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  <a href="tel:725-322-5147" className="hover:underline">725-322-5147</a>
                </div>
              </div>
            </div>
          </div>
          
          <a href="https://hero.church/chatbotonboarding" target="_blank" rel="noopener noreferrer">
            <Button size="sm" className="gap-2 bg-amber-500 hover:bg-amber-600 text-white">
                Get Your Included Chatbot Here
                <ExternalLink className="w-3 h-3" />
            </Button>
          </a>
        </div>
      </CardContent>
    </Card>
  );
}