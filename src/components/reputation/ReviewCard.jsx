import React, { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, MessageSquare, ThumbsUp, ThumbsDown, CornerUpRight, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Textarea } from '@/components/ui/textarea';
import AgentRunner from '../ai/AgentRunner';

const platformColors = {
    google_my_business: 'bg-blue-100 text-blue-800',
    yelp: 'bg-red-100 text-red-800',
    facebook: 'bg-sky-100 text-sky-800',
    default: 'bg-slate-100 text-slate-800'
};

const RatingStars = ({ rating }) => {
    if (!rating) return <div className="text-sm text-slate-500">No rating</div>;
    return (
        <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
                <Star
                    key={i}
                    className={`w-5 h-5 ${i < rating ? 'text-yellow-400 fill-current' : 'text-slate-300'}`}
                />
            ))}
        </div>
    );
};

export default function ReviewCard({ review }) {
    const [showReply, setShowReply] = useState(false);
    const [replyText, setReplyText] = useState('');
    
    const platform = review.account_id?.platform || 'unknown';
    const badgeColor = platformColors[platform] || platformColors.default;

    const agentContext = {
        review_content: review.content,
        rating: review.rating,
        reviewer_name: review.sender_name
    };

    return (
        <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-start justify-between">
                <div className="flex items-center gap-4">
                     <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden">
                        {review.sender_profile_pic_url ? (
                            <img src={review.sender_profile_pic_url} alt={review.sender_name} className="w-full h-full object-cover"/>
                        ) : (
                             <div className="flex items-center justify-center w-full h-full text-lg font-bold text-slate-500 bg-slate-300">
                                {review.sender_name?.charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>
                    <div>
                        <CardTitle className="text-base">{review.sender_name}</CardTitle>
                        <p className="text-sm text-slate-500">
                            {formatDistanceToNow(new Date(review.timestamp), { addSuffix: true })}
                        </p>
                    </div>
                </div>
                <Badge variant="outline" className={badgeColor}>{platform.replace(/_/g, ' ')}</Badge>
            </CardHeader>
            <CardContent>
                <div className="flex items-center mb-2">
                    <RatingStars rating={review.rating} />
                </div>
                <p className="text-slate-700">{review.content}</p>
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-4">
                {showReply && (
                    <div className="w-full space-y-2">
                        <Textarea 
                            placeholder="Write your reply..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                        />
                         <div className="flex justify-between items-center">
                            <AgentRunner 
                                agentName="review_responder"
                                contextData={agentContext}
                                buttonText="Generate with AI"
                                onResult={(result) => setReplyText(result.reply_text)}
                                size="sm"
                            />
                            <Button size="sm" disabled={!replyText}>
                                <Send className="w-4 h-4 mr-2"/>
                                Post Reply
                            </Button>
                        </div>
                    </div>
                )}
                {!showReply && (
                    <Button variant="outline" size="sm" onClick={() => setShowReply(true)}>
                        <CornerUpRight className="w-4 h-4 mr-2" />
                        Reply
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
}