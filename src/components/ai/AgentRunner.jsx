
import React, { useState, useContext, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Bot, Sparkles } from 'lucide-react';
import AgentChat from './AgentChat';
import { agentSDK } from "@/agents";
import { User } from '@/api/entities';
import ChatbotContext from '../support/ChatbotContext';

const agentConfigs = [
    { name: "visitor_follow_up", title: "Visitor Follow-Up" },
    { name: "new_member_welcome", title: "New Member Welcome" },
    { name: "sermon_to_social", title: "Sermon-to-Social" },
    { name: "event_promotion_copywriter", title: "Event Promotion Copywriter" },
    { name: "newsletter_editor", title: "Newsletter Editor" },
    { name: "website_copy_and_seo", title: "Website Copy & SEO" },
    { name: "crisis_communications", title: "Crisis Communications" },
    { name: "sermon_idea_and_outline", title: "Sermon Idea & Outline" },
    { name: "pastoral_care_assistant", title: "Pastoral Care Assistant" },
    { name: "prayer_request_manager", title: "Prayer Request Manager" },
    { name: "sermon_study_guide_creator", title: "Sermon Study Guide Creator" },
    { name: "childrens_lesson_planner", title: "Children's Lesson Planner" },
    { name: "testimony_and_story_collector", title: "Testimony/Story Collector" },
    { name: "worship_set_planner", title: "Worship Set Planner" },
    { name: "volunteer_coordinator", title: "Volunteer Coordinator" },
    { name: "calendar_and_room_booking", title: "Calendar & Room Booking" },
    { name: "member_data_summary", title: "Member Data Summary" },
    { name: "giving_and_donation_assistant", title: "Giving & Donation Assistant" },
    { name: "fundraising_campaign_writer", title: "Fundraising Campaign Writer" },
    { name: "sponsorship_and_partnership_proposal", title: "Sponsorship Proposal Writer" },
    { name: "legal_and_policy_draft_helper", title: "Legal & Policy Draft Helper" },
    { name: "accessibility_policy_and_training", title: "Accessibility Policy & Training" },
    { name: "youth_ministry_social", title: "Youth Ministry Social" },
    { name: "media_stream_producer", title: "Media Stream Producer" },
    { name: "caption_and_accessibility", title: "Caption & Accessibility Agent" },
    { name: "sermon_transcriber_and_editor", title: "Sermon Transcriber & Editor" },
    { name: "outreach_campaign_builder", title: "Outreach Campaign Builder" },
    { name: "creative_assets_brief_generator", title: "Creative Assets Brief Generator" },
    { name: "photo_and_video_shot_list_generator", title: "Shot List Generator" },
    { name: "podcast_producer", title: "Podcast Producer" },
    { name: "small_group_facilitator", title: "Small Group Facilitator" },
    { name: "pastoral_triage_and_referral", title: "Pastoral Triage & Referral" },
    { name: "volunteer_recruitment_campaign", title: "Volunteer Recruitment Campaign" },
    { name: "language_and_translation", title: "Language & Translation" },
    { name: "analytics_insights", title: "Analytics Insights" },
    { name: "form_builder_assistant", title: "Form Builder Assistant" }
];

export default function AgentRunner({ agentName, buttonText, variant = "outline", contextData = null, agentConfig: propAgentConfig, onSuccess, prompt }) {
    const [isOpen, setIsOpen] = useState(false);
    const [activeConversation, setActiveConversation] = useState(null);
    const [agentConfig, setAgentConfig] = useState(null);
    const [lastSuccessfulResult, setLastSuccessfulResult] = useState(null);
    const { setAgentChatActive } = useContext(ChatbotContext);

    useEffect(() => {
        setAgentChatActive(isOpen);
    }, [isOpen, setAgentChatActive]);

    useEffect(() => {
        if (!activeConversation) return;

        const unsubscribe = agentSDK.subscribeToConversation(activeConversation.id, (data) => {
            // Find the most recent successful tool call from any assistant message
            let mostRecentResult = null;

            // Iterate backwards to find the latest successful tool call with an ID
            for (const message of [...(data.messages || [])].reverse()) {
                if (message.role === 'assistant' && message.tool_calls?.length > 0) {
                    const successfulToolCall = message.tool_calls.find(
                        (tc) => tc.status === 'completed' && tc.results
                    );

                    if (successfulToolCall) {
                        try {
                            const resultObject = typeof successfulToolCall.results === 'string'
                                ? JSON.parse(successfulToolCall.results)
                                : successfulToolCall.results;
                            
                            if (resultObject && resultObject.id) {
                                mostRecentResult = resultObject;
                                break; // Found the most recent one, stop searching
                            }
                        } catch (e) {
                            console.error("Error parsing tool results in AgentRunner", e);
                        }
                    }
                }
            }

            if (mostRecentResult) {
                // To avoid re-setting state unnecessarily if the result is already captured
                setLastSuccessfulResult(prev => JSON.stringify(prev) !== JSON.stringify(mostRecentResult) ? mostRecentResult : prev);
            }
        });

        return () => unsubscribe();
    }, [activeConversation]);

    const handleOpenChange = async (open) => {
        setIsOpen(open);
        if (open && !activeConversation) {
            const config = agentConfigs.find(a => a.name === agentName);
            if (!config) {
                console.error(`Agent config for '${agentName}' not found.`);
                setIsOpen(false);
                return;
            }
            setAgentConfig(config);

            const currentUser = await User.me();

            const newConversation = await agentSDK.createConversation({
                agent_name: agentName,
                agent_config: propAgentConfig,
                context: contextData,
                metadata: {
                    name: `${config.title} Run - ${new Date().toLocaleString()}`,
                    description: `Started by ${currentUser?.email}`,
                }
            });
            
            // If a prompt is provided, send it as the first message
            if (prompt && prompt.trim() !== '') {
                await agentSDK.addMessage(newConversation, {
                    role: 'user',
                    content: prompt,
                });
            }

            setActiveConversation(newConversation);
        } else if (!open) {
            if (onSuccess && lastSuccessfulResult) {
                onSuccess(lastSuccessfulResult);
            }
            setActiveConversation(null);
            setLastSuccessfulResult(null);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button variant={variant} className="gap-2">
                    <Sparkles className="w-4 h-4" />
                    {buttonText || `AI Assist: ${agentConfigs.find(a => a.name === agentName)?.title || agentName}`}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] p-0 h-[80vh] flex flex-col">
                {agentConfig && activeConversation ? (
                     <AgentChat 
                        agent={agentConfig} 
                        conversation={activeConversation}
                        onBack={() => handleOpenChange(false)}
                        isModal={true}
                    />
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <p>Loading Agent...</p>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
