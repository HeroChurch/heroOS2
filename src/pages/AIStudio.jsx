import React, { useState, useEffect } from 'react';
import { Agent, Client, User } from '@/api/entities';
import AgentList from '../components/ai/AgentList';
import BotTrainingForm from '../components/ai/BotTrainingForm';
import { Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AIStudioPage() {
    const [agents, setAgents] = useState([]);
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                // Use demo data for AI Studio without authentication requirements
                const demoAgents = [
                    // Content & Communication Agents
                    { id: 'visitor_follow_up', name: 'Visitor Follow-Up', description: 'Creates warm, welcoming messages for first-time visitors', category: 'Content & Communication', enabled: true },
                    { id: 'new_member_welcome', name: 'New Member Welcome', description: 'Creates comprehensive welcome packages and orientation materials', category: 'Content & Communication', enabled: true },
                    { id: 'sermon_to_social', name: 'Sermon-to-Social', description: 'Transforms sermon content into engaging social media posts', category: 'Content & Communication', enabled: false },
                    { id: 'event_promotion_copywriter', name: 'Event Promotion Copywriter', description: 'Creates compelling copy for church events and activities', category: 'Content & Communication', enabled: true },
                    { id: 'newsletter_editor', name: 'Newsletter Editor', description: 'Creates engaging newsletter content for congregation connection', category: 'Content & Communication', enabled: false },
                    { id: 'website_copy_and_seo', name: 'Website Copy & SEO', description: 'Creates search-optimized web content that attracts visitors', category: 'Content & Communication', enabled: false },
                    { id: 'crisis_communications', name: 'Crisis Communications', description: 'Helps craft sensitive communication during difficult times', category: 'Content & Communication', enabled: false },

                    // Ministry & Pastoral Care Agents
                    { id: 'sermon_idea_and_outline', name: 'Sermon Idea & Outline', description: 'Helps generate sermon ideas and create detailed outlines', category: 'Pastoral & Ministry', enabled: true },
                    { id: 'pastoral_care_assistant', name: 'Pastoral Care Assistant', description: 'Provides guidance for pastoral care situations and counseling', category: 'Pastoral & Ministry', enabled: true },
                    { id: 'prayer_request_manager', name: 'Prayer Request Manager', description: 'Helps organize and respond to prayer requests with care', category: 'Pastoral & Ministry', enabled: true },
                    { id: 'sermon_study_guide_creator', name: 'Sermon Study Guide Creator', description: 'Transforms sermons into small group study guides', category: 'Pastoral & Ministry', enabled: false },
                    { id: 'childrens_lesson_planner', name: 'Children\'s Lesson Planner', description: 'Creates age-appropriate lessons for children\'s ministry', category: 'Pastoral & Ministry', enabled: false },
                    { id: 'testimony_and_story_collector', name: 'Testimony/Story Collector', description: 'Helps gather and prepare personal testimonies and stories', category: 'Pastoral & Ministry', enabled: false },
                    { id: 'pastoral_triage_and_referral', name: 'Pastoral Triage & Referral', description: 'Helps assess pastoral care needs and provide referrals', category: 'Pastoral & Ministry', enabled: false },

                    // Planning & Administration Agents
                    { id: 'worship_set_planner', name: 'Worship Set Planner', description: 'Helps plan cohesive worship services and song selections', category: 'Planning & Admin', enabled: false },
                    { id: 'volunteer_coordinator', name: 'Volunteer Coordinator', description: 'Helps recruit, organize, and communicate with volunteers', category: 'Planning & Admin', enabled: false },
                    { id: 'calendar_and_room_booking', name: 'Calendar & Room Booking', description: 'Helps schedule events and manage facility usage', category: 'Planning & Admin', enabled: false },
                    { id: 'member_data_summary', name: 'Member Data Summary', description: 'Analyzes membership data and provides ministry insights', category: 'Planning & Admin', enabled: false },
                    { id: 'volunteer_recruitment_campaign', name: 'Volunteer Recruitment Campaign', description: 'Creates campaigns to recruit volunteers for ministries', category: 'Planning & Admin', enabled: false },
                    { id: 'form_builder_assistant', name: 'Form Builder Assistant', description: 'Helps create effective forms for church administration', category: 'Planning & Admin', enabled: false },

                    // Finance & Legal Agents
                    { id: 'giving_and_donation_assistant', name: 'Giving & Donation Assistant', description: 'Helps with stewardship campaigns and financial communication', category: 'Finance & Legal', enabled: false },
                    { id: 'fundraising_campaign_writer', name: 'Fundraising Campaign Writer', description: 'Creates compelling materials for building and mission campaigns', category: 'Finance & Legal', enabled: false },
                    { id: 'sponsorship_and_partnership_proposal', name: 'Sponsorship Proposal Writer', description: 'Creates professional proposals for partnerships', category: 'Finance & Legal', enabled: false },
                    { id: 'legal_and_policy_draft_helper', name: 'Legal & Policy Draft Helper', description: 'Helps create church policies and procedures', category: 'Finance & Legal', enabled: false },
                    { id: 'accessibility_policy_and_training', name: 'Accessibility Policy & Training', description: 'Helps create inclusive environments and policies', category: 'Finance & Legal', enabled: false },

                    // Creative & Media Agents
                    { id: 'youth_ministry_social', name: 'Youth Ministry Social', description: 'Creates engaging content for teenagers and youth ministry', category: 'Creative & Media', enabled: false },
                    { id: 'media_stream_producer', name: 'Media Stream Producer', description: 'Helps optimize church live streams and digital media', category: 'Creative & Media', enabled: false },
                    { id: 'caption_and_accessibility', name: 'Caption & Accessibility Agent', description: 'Creates captions and accessibility features for media', category: 'Creative & Media', enabled: false },
                    { id: 'sermon_transcriber_and_editor', name: 'Sermon Transcriber & Editor', description: 'Cleans up transcripts and creates study materials', category: 'Creative & Media', enabled: true },
                    { id: 'creative_assets_brief_generator', name: 'Creative Assets Brief Generator', description: 'Creates detailed briefs for designers and producers', category: 'Creative & Media', enabled: false },
                    { id: 'photo_and_video_shot_list_generator', name: 'Shot List Generator', description: 'Creates comprehensive shot lists for church events', category: 'Creative & Media', enabled: false },
                    { id: 'podcast_producer', name: 'Podcast Producer', description: 'Helps plan and optimize podcast content and distribution', category: 'Creative & Media', enabled: false },

                    // Outreach & Discipleship Agents
                    { id: 'outreach_campaign_builder', name: 'Outreach Campaign Builder', description: 'Creates comprehensive evangelism and outreach campaigns', category: 'Discipleship', enabled: false },
                    { id: 'small_group_facilitator', name: 'Small Group Facilitator', description: 'Helps plan small group meetings and discussion guides', category: 'Discipleship', enabled: false },
                    { id: 'language_and_translation', name: 'Language & Translation', description: 'Helps with multilingual communications and translations', category: 'Discipleship', enabled: false },

                    // Analytics & Insights Agent
                    { id: 'analytics_insights', name: 'Analytics Insights', description: 'Interprets church data and provides actionable insights', category: 'Planning & Admin', enabled: false },

                    // General Assistant
                    { id: 'general_assistant', name: 'General Church Assistant', description: 'Provides biblical, pastoral, and practical guidance for ministry', category: 'Content & Communication', enabled: true }
                ];
                setAgents(demoAgents);

                const demoClient = {
                    id: 'demo-client',
                    name: 'Demo Church Community',
                    ai_settings: {
                        enabled_agents: ['agent1', 'agent2', 'agent4'],
                        safety_filters: true,
                        content_moderation: true
                    }
                };
                setClient(demoClient);
            } catch (error) {
                console.error("Error loading AI Studio data:", error);
                setAgents([]);
                setClient(null);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900">AI Studio</h1>
                <p className="text-slate-600 mt-1">
                    Manage AI agents that power chatbots for your website visitors, bio links, and connection tools.
                </p>
                <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                            <MessageSquare className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-blue-900 mb-1">Third Party User Experience</h3>
                            <p className="text-sm text-blue-700">
                                These AI agents power the chatbots that your website visitors, bio link users, and connection widget users interact with. 
                                Enable relevant agents based on the types of assistance you want to provide to church visitors and community members.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <Tabs defaultValue="agents" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="agents">AI Agents</TabsTrigger>
                    <TabsTrigger value="training">Knowledge Base</TabsTrigger>
                </TabsList>
                <TabsContent value="agents" className="mt-6">
                    <AgentList 
                        agents={agents} 
                        onSelectAgent={(agent) => console.log('Selected agent:', agent)}
                        favorites={[]}
                        onToggleFavorite={(agentName) => console.log('Toggle favorite:', agentName)}
                        enabledAgents={client?.ai_settings?.enabled_agents || []}
                        onToggleAgent={(agentName, enabled) => {
                            console.log('Toggle agent:', agentName, enabled);
                            // In a real app, this would update the client settings
                            setClient(prev => ({
                                ...prev,
                                ai_settings: {
                                    ...prev.ai_settings,
                                    enabled_agents: enabled 
                                        ? [...(prev.ai_settings.enabled_agents || []), agentName]
                                        : (prev.ai_settings.enabled_agents || []).filter(name => name !== agentName)
                                }
                            }));
                        }}
                        userRole="church_admin"
                    />
                </TabsContent>
                <TabsContent value="training" className="mt-6">
                    <BotTrainingForm client={client} />
                </TabsContent>
            </Tabs>
        </div>
    );
}