
import React, { useState, useEffect, useMemo } from 'react';
import { SocialMediaInteraction, SocialMediaAccount } from '@/api/entities';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Archive,
  Inbox,
  Send,
  User,
  MessageSquare,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  Youtube,
  Hash,
  Loader2,
  Store,
  Star
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const platformIcons = {
  facebook: <Facebook className="w-4 h-4" />,
  instagram: <Instagram className="w-4 h-4" />,
  twitter: <Twitter className="w-4 h-4" />,
  linkedin: <Linkedin className="w-4 h-4" />,
  youtube: <Youtube className="w-4 h-4" />,
  tiktok: <Hash className="w-4 h-4" />,
  google_my_business: <Store className="w-4 h-4" />,
  yelp: <Star className="w-4 h-4" />
};

export default function SocialInbox({ client, accounts }) {
  const [interactions, setInteractions] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [replyContent, setReplyContent] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  useEffect(() => {
    loadInteractions();
  }, [client]);

  const loadInteractions = async () => {
    if (!client?.id) return;
    setIsLoading(true);
    try {
      const interactionData = await SocialMediaInteraction.filter({ client_id: client.id }, '-timestamp');
      setInteractions(interactionData);
    } catch (error) {
      console.error('Failed to load interactions:', error);
    }
    setIsLoading(false);
  };

  const conversations = useMemo(() => {
    const validInteractions = interactions.filter(i => {
        if (!i.timestamp) return false;
        const d = new Date(i.timestamp);
        return !isNaN(d.getTime());
    });

    const groups = validInteractions.reduce((acc, curr) => {
      // For this demo, we group by sender. A real app might group by thread ID.
      const key = curr.sender_platform_id;

      const currentTimestamp = new Date(curr.timestamp);

      if (!acc[key]) {
        acc[key] = {
          id: key,
          sender_name: curr.sender_name,
          sender_profile_pic_url: curr.sender_profile_pic_url,
          messages: [],
          latest_timestamp: new Date(0),
          unread_count: 0,
          platform: accounts.find(a => a.id === curr.account_id)?.platform || 'unknown'
        };
      }
      acc[key].messages.push(curr);
      if (currentTimestamp > acc[key].latest_timestamp) {
        acc[key].latest_timestamp = currentTimestamp;
      }
      if(curr.status === 'unread' && !curr.is_from_us) {
          acc[key].unread_count += 1;
      }
      return acc;
    }, {});
    return Object.values(groups).sort((a,b) => b.latest_timestamp - a.latest_timestamp);
  }, [interactions, accounts]);

  const handleSelectConversation = (conversationId) => {
    const conversation = conversations.find(c => c.id === conversationId);
    if(conversation) {
        const sortedMessages = conversation.messages.sort((a,b) => new Date(a.timestamp) - new Date(b.timestamp));
        setSelectedConversation({...conversation, messages: sortedMessages});
    }
  };

  const handleReply = async () => {
    if (!replyContent.trim() || !selectedConversation) return;
    setIsReplying(true);
    
    const originalMessage = selectedConversation.messages[selectedConversation.messages.length - 1];

    try {
      await SocialMediaInteraction.create({
          client_id: client.id,
          account_id: originalMessage.account_id,
          post_id: originalMessage.post_id,
          platform_interaction_id: `reply_${Date.now()}`, // Fake ID
          parent_interaction_id: originalMessage.platform_interaction_id,
          type: originalMessage.type,
          content: replyContent,
          sender_name: "Your Church",
          sender_platform_id: "church_account",
          timestamp: new Date().toISOString(),
          status: 'read',
          is_from_us: true
      });
      setReplyContent('');
      await loadInteractions();
      // Reselect conversation to show new message
      const updatedConversation = conversations.find(c => c.id === selectedConversation.id);
      if (updatedConversation) {
          handleSelectConversation(updatedConversation.id)
      }

    } catch(error) {
        console.error("Failed to send reply:", error);
        alert("Failed to send reply.");
    }
    setIsReplying(false);
  };
  
  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <Card className="border-0 shadow-sm mt-6">
      <div className="flex h-[calc(100vh-280px)]">
        {/* Conversation List */}
        <div className="w-1/3 border-r overflow-y-auto">
          <div className="p-4 border-b">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Inbox className="w-5 h-5" /> Social Inbox
            </h2>
            <p className="text-sm text-slate-500">{conversations.length} conversations</p>
          </div>
          {isLoading ? (
             <div className="p-4 flex justify-center items-center h-full"><Loader2 className="animate-spin" /></div>
          ) : (
            <div>
              {conversations.map(convo => (
                <div 
                  key={convo.id}
                  className={`p-4 border-b cursor-pointer hover:bg-slate-50 ${selectedConversation?.id === convo.id ? 'bg-slate-100' : ''}`}
                  onClick={() => handleSelectConversation(convo.id)}
                >
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={convo.sender_profile_pic_url} />
                      <AvatarFallback>{getInitials(convo.sender_name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center">
                        <p className="font-semibold truncate">{convo.sender_name}</p>
                        <span className="text-xs text-slate-400">
                          {formatDistanceToNow(convo.latest_timestamp, { addSuffix: true })}
                        </span>
                      </div>
                      <div className="flex justify-between items-start">
                        <p className="text-sm text-slate-600 truncate">
                          {convo.messages[convo.messages.length - 1]?.content}
                        </p>
                        <div className="flex items-center gap-2">
                            {platformIcons[convo.platform]}
                            {convo.unread_count > 0 && <Badge className="h-5">{convo.unread_count}</Badge>}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Selected Conversation */}
        <div className="w-2/3 flex flex-col">
          {selectedConversation ? (
            <>
              <div className="p-4 border-b flex justify-between items-center">
                <div className="flex items-center gap-3">
                   <Avatar>
                      <AvatarImage src={selectedConversation.sender_profile_pic_url} />
                      <AvatarFallback>{getInitials(selectedConversation.sender_name)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-bold">{selectedConversation.sender_name}</h3>
                      <p className="text-sm text-slate-500 flex items-center gap-1">
                        {platformIcons[selectedConversation.platform]}
                        on {selectedConversation.platform}
                      </p>
                    </div>
                </div>
                <Button variant="outline" size="sm" className="gap-2">
                  <Archive className="w-4 h-4" />
                  Archive
                </Button>
              </div>

              <div className="flex-1 p-6 space-y-4 overflow-y-auto bg-slate-50">
                {selectedConversation.messages.map(msg => (
                  <div key={msg.id} className={`flex gap-3 ${msg.is_from_us ? 'justify-end' : ''}`}>
                    {!msg.is_from_us && (
                       <Avatar className="w-8 h-8">
                          <AvatarImage src={msg.sender_profile_pic_url} />
                          <AvatarFallback>{getInitials(msg.sender_name)}</AvatarFallback>
                        </Avatar>
                    )}
                    <div className={`p-3 rounded-lg max-w-lg ${msg.is_from_us ? 'bg-blue-500 text-white' : 'bg-white'}`}>
                      <p>{msg.content}</p>
                      <p className={`text-xs mt-1 ${msg.is_from_us ? 'text-blue-200' : 'text-slate-400'}`}>
                        {formatDistanceToNow(new Date(msg.timestamp), { addSuffix: true })}
                      </p>
                    </div>
                     {msg.is_from_us && (
                       <Avatar className="w-8 h-8">
                          <AvatarFallback>YOU</AvatarFallback>
                        </Avatar>
                    )}
                  </div>
                ))}
              </div>

              <div className="p-4 border-t bg-white">
                <div className="relative">
                  <Textarea
                    placeholder="Write a reply..."
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    className="pr-20"
                    rows={2}
                  />
                  <Button 
                    onClick={handleReply}
                    disabled={isReplying}
                    className="absolute right-2 bottom-2 gap-2"
                  >
                    {isReplying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    Send
                  </Button>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  Note: This is a simulated inbox. Replies will be saved to your database but not sent to the actual platform.
                </p>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 bg-slate-50">
              <MessageSquare className="w-16 h-16 text-slate-300 mb-4" />
              <h3 className="text-lg font-medium">Select a conversation</h3>
              <p>Choose a conversation from the left to see messages and reply.</p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
