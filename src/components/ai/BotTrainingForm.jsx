import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { toast } from 'sonner';
import { TrainingData } from '@/api/entities';
import { Loader2, Sparkles, Church, Clock, HandHelping, HandHeart, BookOpen, Users, Gift, Phone, Building, Link as LinkIcon, Cross, MessageCircleQuestion, HelpCircle } from 'lucide-react';

const trainingSections = [
    { id: 'identity', title: 'Church Identity & Beliefs', icon: Church, fields: [
        { id: 'church_name', label: 'Church Name', type: 'text' },
        { id: 'denomination', label: 'Denomination / Affiliation', type: 'text' },
        { id: 'mission_statement', label: 'Mission Statement', type: 'textarea' },
        { id: 'vision_statement', label: 'Vision Statement', type: 'textarea' },
        { id: 'core_beliefs', label: 'Core Beliefs', type: 'textarea' },
    ]},
    { id: 'campus_info', title: 'Campus Information', icon: Building, fields: [
        { id: 'main_address', label: 'Main Campus Address', type: 'text' },
        { id: 'office_hours', label: 'Office Hours', type: 'text' },
        { id: 'multi_campus_info', label: 'Multi-Campus Details', type: 'textarea', placeholder: 'If you have multiple campuses, list them here. Include Name, Address, Service Times, Phone, and Website for each.' },
        { id: 'google_maps_campus_2', label: 'Google Maps Link (Campus 2)', type: 'text' },
        { id: 'google_maps_campus_3', label: 'Google Maps Link (Campus 3)', type: 'text' },
        { id: 'google_maps_campus_4', label: 'Google Maps Link (Campus 4)', type: 'text' },
    ]},
    { id: 'services', title: 'Services & What to Expect', icon: Clock, fields: [
        { id: 'service_times', label: 'Service Times (e.g., Sundays at 9 AM & 11 AM)', type: 'textarea' },
        { id: 'what_to_expect_link', label: "'What to Expect' Page or Video Link", type: 'text' },
        { id: 'parking_info', label: 'Parking Information', type: 'textarea' },
        { id: 'live_stream_days', label: 'Live Stream Day(s)', type: 'text' },
        { id: 'live_stream_times', label: 'Live Stream Time(s)', type: 'text' },
        { id: 'live_stream_timezone', label: 'Live Stream Time Zone(s)', type: 'text' },
        { id: 'latest_sermon_link', label: 'Where can visitors watch the latest message?', type: 'text' },
    ]},
    { id: 'ministries', title: 'Ministries & Small Groups', icon: Users, fields: [
        { id: 'ministry_details', label: 'Ministries & Programs (with page links)', type: 'textarea', placeholder: 'List each ministry (e.g., Children, Youth) and include a link to its page.'},
        { id: 'kids_ministry_info', label: 'Kids Ministry Details (Ages, Check-in process)', type: 'textarea' },
        { id: 'youth_ministry_info', label: 'Youth Ministry Details', type: 'textarea' },
        { id: 'young_adults_info', label: 'Young Adults Ministry Details', type: 'textarea' },
        { id: 'small_groups_info', label: 'Small Groups Overview & Signup Link', type: 'textarea' },
    ]},
     { id: 'social_media', title: 'Social Media & Important Links', icon: LinkIcon, fields: [
        { id: 'prayer_request_link', label: 'Prayer Request Link', type: 'text' },
        { id: 'meeting_calendar_link', label: 'Meeting Calendar Link', type: 'text' },
        { id: 'mailchimp_signup_link', label: 'Mailing List Signup Link (e.g., Mailchimp)', type: 'text' },
        { id: 'facebook_url', label: 'Facebook URL', type: 'text' },
        { id: 'instagram_url', label: 'Instagram URL', type: 'text' },
        { id: 'twitter_url', label: 'Twitter URL', type: 'text' },
        { id: 'youtube_url', label: 'YouTube URL', type: 'text' },
        { id: 'tiktok_url', label: 'TikTok URL', type: 'text' },
    ]},
    { id: 'outreach', title: 'Volunteering & Outreach', icon: HandHelping, fields: [
        { id: 'volunteer_info', label: 'How to Volunteer & Signup Link', type: 'textarea' },
        { id: 'outreach_programs', label: 'Community Outreach & Partnerships', type: 'textarea' },
    ]},
    { id: 'pastoral', title: 'Pastoral Care & Prayer', icon: HandHeart, fields: [
        { id: 'prayer_request_info', label: 'How to Submit a Prayer Request', type: 'textarea' },
        { id: 'pastoral_care_contact', label: 'Pastoral Care Contact Info/Process', type: 'textarea' },
    ]},
    { id: 'giving', title: 'Giving & Donations', icon: Gift, fields: [
        { id: 'giving_info', label: 'Ways to Give (Online link, text-to-give, etc.)', type: 'textarea' },
    ]},
    { id: 'contact', title: 'Contact Information', icon: Phone, fields: [
        { id: 'leadership_names', label: 'Leadership Names', type: 'textarea' },
        { id: 'main_email', label: 'Main Office Email Address', type: 'email' },
        { id: 'main_phone', label: 'Main Office Phone Number', type: 'text' },
        { id: 'sms_number', label: 'Main SMS Number', type: 'text' },
        { id: 'website_url', label: 'Church Website URL', type: 'text' },
    ]},
    { id: 'theology', title: 'Theology & Doctrinal Questions', icon: Cross, fields: [
        { id: 'about_jesus', label: 'Answer for: Tell me about Jesus', type: 'textarea' },
        { id: 'about_gospel', label: 'Answer for: Tell me about the gospel', type: 'textarea' },
        { id: 'about_bible', label: 'Answer for: Tell me about the Bible', type: 'textarea' },
        { id: 'is_bible_true', label: 'Answer for: Is the Bible true?', type: 'textarea' },
        { id: 'how_know_bible_true', label: 'Answer for: How do you know the Bible is true?', type: 'textarea' },
        { id: 'is_god_real', label: 'Answer for: Is God real?', type: 'textarea' },
        { id: 'why_bad_things_happen', label: 'Answer for: If God loves us, why do bad things happen?', type: 'textarea' },
        { id: 'why_god_allows_bad_things', label: 'Answer for: Why does God allow bad things to happen to us?', type: 'textarea' },
        { id: 'i_hate_god', label: 'Answer for: I hate God', type: 'textarea' },
        { id: 'good_person_heaven', label: "Answer for: I'm a good person, will I get to heaven?", type: 'textarea' },
        { id: 'what_happens_after_death', label: 'Answer for: What happens when we die?', type: 'textarea' },
        { id: 'animals_go_to_heaven', label: 'Answer for: Do animals go to heaven?', type: 'textarea' },
        { id: 'what_is_sin', label: 'Answer for: What is sin?', type: 'textarea' },
        { id: 'how_to_pray', label: 'Answer for: How do I pray?', type: 'textarea' },
        { id: 'what_is_baptism', label: 'Answer for: What is baptism?', type: 'textarea' },
        { id: 'what_is_communion', label: 'Answer for: What is communion?', type: 'textarea' },
    ]},
    { id: 'common_questions', title: 'Common Visitor Questions', icon: HelpCircle, fields: [
        { id: 'how_to_get_saved', label: 'Answer for: How do I get saved?', type: 'textarea' },
        { id: 'how_to_go_to_heaven', label: 'Answer for: How do I go to heaven?', type: 'textarea' },
        { id: 'how_to_join', label: 'Answer for: How do I join this church?', type: 'textarea' },
        { id: 'what_is_membership', label: 'Answer for: What is church membership?', type: 'textarea' },
        { id: 'can_anyone_come', label: 'Answer for: Can anyone come to this church?', type: 'textarea' },
        { id: 'what_to_wear', label: 'Answer for: What should I wear to church?', type: 'textarea' },
        { id: 'do_i_have_to_give', label: 'Answer for: Do I have to give money?', type: 'textarea' },
        { id: 'how_long_is_service', label: 'Answer for: How long is a service?', type: 'textarea' },
        { id: 'is_childcare_available', label: 'Answer for: Do you have childcare?', type: 'textarea' },
        { id: 'believe_in_miracles', label: 'Answer for: Do you believe in miracles?', type: 'textarea' },
        { id: 'bible_translation', label: 'Answer for: What Bible translation do you use/prefer?', type: 'textarea' },
    ]},
];

export default function BotTrainingForm({ client }) {
    const [formData, setFormData] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleInputChange = (sectionId, fieldId, value) => {
        setFormData(prev => ({
            ...prev,
            [sectionId]: {
                ...prev[sectionId],
                [fieldId]: value
            }
        }));
    };

    const handleSubmit = async () => {
        if (!client) {
            toast.error("Client information is missing.");
            return;
        }

        setIsSubmitting(true);
        try {
            const trainingContent = {
                ...formData
            };

            await TrainingData.create({
                client_id: client.id,
                source_type: 'form',
                source_identifier: `Training Form - ${new Date().toISOString()}`,
                content: JSON.stringify(trainingContent),
                status: 'completed'
            });

            toast.success("Training data submitted successfully!");
            setFormData({}); // Clear form on success
        } catch (error) {
            toast.error("Failed to submit training data.");
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-blue-500" /> AI Training Center</CardTitle>
                <CardDescription>Fill out this form to provide your AI with detailed information about your church. The more you provide, the better it can assist your community.</CardDescription>
            </CardHeader>
            <CardContent>
                <Accordion type="multiple" className="w-full space-y-2">
                    {trainingSections.map(section => (
                        <AccordionItem key={section.id} value={section.id}>
                            <AccordionTrigger className="p-3 bg-slate-50 rounded-md hover:bg-slate-100 text-sm font-semibold">
                                <div className="flex items-center gap-3">
                                    <section.icon className="w-5 h-5 text-slate-600"/>
                                    {section.title}
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="p-4 border-t-0 space-y-4">
                                {section.fields.map(field => (
                                    <div key={field.id} className="space-y-1.5">
                                        <Label htmlFor={`${section.id}-${field.id}`}>{field.label}</Label>
                                        {field.type === 'textarea' ? (
                                            <Textarea
                                                id={`${section.id}-${field.id}`}
                                                value={formData[section.id]?.[field.id] || ''}
                                                onChange={(e) => handleInputChange(section.id, field.id, e.target.value)}
                                                rows={4}
                                                placeholder={field.placeholder}
                                            />
                                        ) : (
                                            <Input
                                                id={`${section.id}-${field.id}`}
                                                type={field.type}
                                                value={formData[section.id]?.[field.id] || ''}
                                                onChange={(e) => handleInputChange(section.id, field.id, e.target.value)}
                                                placeholder={field.placeholder}
                                            />
                                        )}
                                    </div>
                                ))}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
                <div className="mt-6 flex justify-end">
                    <Button onClick={handleSubmit} disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Submit Training Data
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}