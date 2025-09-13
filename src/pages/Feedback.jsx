import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2, Send, Upload } from 'lucide-react';
import { PlatformFeedback, User } from '@/api/entities';
import { UploadFile } from '@/api/integrations';
import { useLocation } from 'react-router-dom';

export default function FeedbackPage() {
    const [feedbackType, setFeedbackType] = useState('');
    const [message, setMessage] = useState('');
    const [screenshot, setScreenshot] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [user, setUser] = useState(null);
    const location = useLocation();

    useEffect(() => {
        User.me().then(setUser);
    }, []);

    const handleFileChange = (e) => {
        setScreenshot(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!feedbackType || !message || !user) {
            toast.error('Please fill out all fields.');
            return;
        }
        setIsSubmitting(true);

        try {
            let screenshotUrl = '';
            if (screenshot) {
                toast.info('Uploading screenshot...');
                const { file_url } = await UploadFile({ file: screenshot });
                screenshotUrl = file_url;
            }

            await PlatformFeedback.create({
                client_id: user.client_id,
                user_email: user.email,
                feedback_type: feedbackType,
                message: message,
                page_url: window.location.origin + location.pathname,
                screenshot_url: screenshotUrl,
            });

            toast.success('Thank you for your feedback! It has been submitted.');
            setFeedbackType('');
            setMessage('');
            setScreenshot(null);
        } catch (error) {
            console.error('Feedback submission error:', error);
            toast.error('Failed to submit feedback. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="p-6 max-w-2xl mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle>Give Feedback</CardTitle>
                    <CardDescription>
                        We'd love to hear from you! Let us know how we can improve heroOS.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="feedback-type">Feedback Type</Label>
                            <Select value={feedbackType} onValueChange={setFeedbackType}>
                                <SelectTrigger id="feedback-type">
                                    <SelectValue placeholder="Select a category..." />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="bug_report">Bug Report</SelectItem>
                                    <SelectItem value="feature_request">Feature Request</SelectItem>
                                    <SelectItem value="suggestion">Suggestion</SelectItem>
                                    <SelectItem value="general_feedback">General Feedback</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="message">Message</Label>
                            <Textarea
                                id="message"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Please provide as much detail as possible..."
                                rows={8}
                                required
                            />
                        </div>
                        
                        <div className="space-y-2">
                             <Label htmlFor="screenshot">Screenshot (Optional)</Label>
                             <div className="flex items-center gap-4">
                                <Input id="screenshot" type="file" onChange={handleFileChange} className="hidden" accept="image/*" />
                                <Button asChild variant="outline" size="sm">
                                    <Label htmlFor="screenshot" className="cursor-pointer gap-2">
                                        <Upload className="w-4 h-4" />
                                        Choose File
                                    </Label>
                                </Button>
                                {screenshot && <span className="text-sm text-slate-500">{screenshot.name}</span>}
                             </div>
                        </div>

                        <Button type="submit" disabled={isSubmitting} className="w-full">
                            {isSubmitting ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Send className="mr-2 h-4 w-4" />
                            )}
                            Submit Feedback
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}