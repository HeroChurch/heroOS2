import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, MessageCircle, Play, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createAddonCheckout } from '@/api/functions';
import { toast } from 'sonner';

const messages = [
  { from: 'church', text: "Hi Jessica! Just confirming your visit for this Sunday at 10am. We're excited to meet you!" },
  { from: 'user', text: "Thanks for the reminder! Looking forward to it." },
  { from: 'church', text: "Great! Our pastor made this short welcome video for new visitors:", type: 'video' },
  { from: 'user', text: "Awesome, I'll check it out! See you Sunday! 🙏" },
];

const MessageBubble = ({ from, text, type, isVisible }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: isVisible ? 1 : 0, y: isVisible ? 0 : 20 }}
    transition={{ duration: 0.5 }}
    className={`flex w-full ${from === 'user' ? 'justify-end' : 'justify-start'}`}
  >
    <div
      className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm shadow-sm ${
        from === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-800'
      }`}
    >
      <p>{text}</p>
      {type === 'video' && (
        <div className="mt-2 bg-slate-800 rounded-lg aspect-video flex items-center justify-center relative overflow-hidden">
            <img src="https://img.youtube.com/vi/HrZ3c_Sipc8/hqdefault.jpg" alt="Video placeholder" className="absolute w-full h-full object-cover opacity-30" />
            <div className="bg-black/50 rounded-full p-2 z-10">
                <Play className="w-5 h-5 text-white fill-white" />
            </div>
        </div>
      )}
    </div>
  </motion.div>
);

export default function HeroTextSalesCard() {
    const [visibleMessages, setVisibleMessages] = useState(0);
    const [isRedirecting, setIsRedirecting] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            setVisibleMessages(prev => {
                const nextVisible = prev < messages.length ? prev + 1 : 0;
                if (nextVisible === 0) { // full cycle
                    // no need to clear, it will just restart
                }
                return nextVisible;
            });
        }, 2500);

        return () => clearInterval(interval);
    }, []);

    const handlePurchase = async () => {
        setIsRedirecting(true);
        try {
            const { data } = await createAddonCheckout({ priceId: 'price_1S3B1DP3GSy20T6hAbglTOEy' });
            if (data?.url) {
                window.location.href = data.url;
            } else {
                throw new Error("Could not retrieve checkout URL.");
            }
        } catch (error) {
            toast.error(error.message || "Failed to start purchase process.");
            setIsRedirecting(false);
        }
    }

  return (
    <div className="bg-slate-50 rounded-xl overflow-hidden shadow-lg border border-slate-200">
        <div className="grid md:grid-cols-2">
             <div className="p-8 md:p-10 flex flex-col justify-center">
                 <div className="flex items-center gap-3 mb-4">
                    <div className="p-3 bg-blue-100 rounded-lg">
                       <MessageCircle className="w-6 h-6 text-blue-600"/>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">Unlock HeroText</h2>
                 </div>

                <p className="text-slate-600 mb-6">
                    Enable powerful SMS & MMS messaging to engage your community. Send bulk announcements, automate follow-ups, and enable text-to-give campaigns, all for just $19/month.
                </p>
                <ul className="space-y-2 text-slate-700 mb-8">
                    <li className="flex items-center gap-2">✓ 10DLC Brand Registration Included</li>
                    <li className="flex items-center gap-2">✓ Bulk Messaging & Automations</li>
                    <li className="flex items-center gap-2">✓ Text-to-Give & Visitor Follow-up</li>
                </ul>
                <Button size="lg" className="w-full md:w-auto bg-blue-600 hover:bg-blue-700" onClick={handlePurchase} disabled={isRedirecting}>
                    {isRedirecting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ArrowRight className="w-4 h-4 mr-2"/>}
                    Purchase Add-on
                </Button>
             </div>
             <div className="bg-slate-100 p-8 flex items-center justify-center min-h-[300px]">
                {/* Phone Mockup */}
                <div className="relative mx-auto border-gray-800 bg-gray-800 border-[8px] rounded-[2.5rem] h-[450px] w-[220px] shadow-xl">
                    <div className="w-[80px] h-[18px] bg-gray-800 top-0 rounded-b-lg absolute left-1/2 -translate-x-1/2"></div>
                    <div className="h-[32px] w-[3px] bg-gray-800 absolute -left-[10px] top-[72px] rounded-l-lg"></div>
                    <div className="h-[32px] w-[3px] bg-gray-800 absolute -left-[10px] top-[124px] rounded-l-lg"></div>
                    <div className="h-[48px] w-[3px] bg-gray-800 absolute -right-[10px] top-[100px] rounded-r-lg"></div>
                    <div className="rounded-[2rem] overflow-hidden w-full h-full bg-white">
                        <div className="p-2 h-full flex flex-col">
                            <div className="flex-grow space-y-3 overflow-y-auto pr-1">
                                <AnimatePresence>
                                {messages.map((msg, index) => (
                                    <MessageBubble key={`${visibleMessages}-${index}`} {...msg} isVisible={index < visibleMessages} />
                                ))}
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>
                </div>
             </div>
        </div>
    </div>
  );
}