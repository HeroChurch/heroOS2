
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Plus, Trash2, Bot, Sparkles, X } from 'lucide-react';
import { BibleReadingPlan } from '@/api/entities';
import CustomDomainInput from '../common/CustomDomainInput';
import { agentSDK } from '@/agents';
import { toast } from 'sonner';

export default function BiblePlanForm({ plan, onSave, onCancel }) {
    const [currentPlan, setCurrentPlan] = useState(plan || {
        name: '',
        description: '',
        target_age_group: 'all',
        duration_days: 30,
        readings: [],
        theme_settings: {},
        qr_code_settings: {},
        custom_domain: ''
    });
    const [aiPrompt, setAiPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        if (plan) {
            setCurrentPlan(plan);
        }
    }, [plan]);

    const handleGenerateWithAI = async () => {
        if (!aiPrompt) {
            toast.error("Please enter a prompt for the AI.");
            return;
        }
        setIsGenerating(true);
        try {
            const conversation = agentSDK.createConversation({ agent_name: "reading_plan_creator" });
            const response = await agentSDK.addMessage(conversation, {
                role: "user",
                content: `Prompt: "${aiPrompt}". Based on this prompt, generate the JSON for the 'readings' array and also suggest a suitable number for 'duration_days'. Your entire response should be a single minified JSON object with two keys: "readings" and "duration_days".`
            });

            // The agent's response is the last message in the conversation.
            const agentResponse = response.messages[response.messages.length - 1];
            const content = agentResponse.content;
            
            // Clean up the response to get valid JSON
            const jsonString = content.replace(/```json\n|```/g, '').trim();
            const parsedContent = JSON.parse(jsonString);

            if (parsedContent.readings && parsedContent.duration_days) {
                setCurrentPlan(prev => ({
                    ...prev,
                    readings: parsedContent.readings,
                    duration_days: parsedContent.duration_days
                }));
                toast.success("AI generated the reading plan!");
            } else {
                throw new Error("AI response was not in the expected format.");
            }

        } catch (error) {
            console.error("AI Generation Error:", error);
            toast.error("Failed to generate plan with AI. Please check the prompt and try again.");
        } finally {
            setIsGenerating(false);
        }
    };


    const handleChange = (e) => {
        const { name, value } = e.target;
        setCurrentPlan(prev => ({ ...prev, [name]: value }));
    };

    const handleReadingChange = (index, field, value) => {
        const newReadings = [...currentPlan.readings];
        newReadings[index] = { ...newReadings[index], [field]: value };
        setCurrentPlan(prev => ({ ...prev, readings: newReadings }));
    };

    const addReading = () => {
        const dayNumber = currentPlan.readings.length + 1;
        setCurrentPlan(prev => ({
            ...prev,
            readings: [...prev.readings, { day: dayNumber, passages: [{ book: 'Genesis', chapter_start: 1, reference: 'Genesis 1' }], theme: '', reflection_question: '' }]
        }));
    };

    const removeReading = (index) => {
        setCurrentPlan(prev => ({
            ...prev,
            readings: prev.readings.filter((_, i) => i !== index)
        }));
    };

    const handlePassageChange = (readingIndex, passageIndex, field, value) => {
        const newReadings = [...currentPlan.readings];
        const newPassages = [...newReadings[readingIndex].passages];
        newPassages[passageIndex] = { ...newPassages[passageIndex], [field]: value };
        newReadings[readingIndex].passages = newPassages;
        setCurrentPlan(prev => ({ ...prev, readings: newReadings }));
    };

    const addPassage = (readingIndex) => {
        const newReadings = [...currentPlan.readings];
        newReadings[readingIndex].passages.push({ book: 'Genesis', chapter_start: 1, reference: 'Genesis 1' });
        setCurrentPlan(prev => ({ ...prev, readings: newReadings }));
    };

    const removePassage = (readingIndex, passageIndex) => {
        const newReadings = [...currentPlan.readings];
        newReadings[readingIndex].passages = newReadings[readingIndex].passages.filter((_, i) => i !== passageIndex);
        setCurrentPlan(prev => ({ ...prev, readings: newReadings }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        await onSave(currentPlan);
    };

    return (
        <Dialog open={true} onOpenChange={onCancel}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{currentPlan.id ? 'Edit' : 'Create'} Bible Reading Plan</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="p-4 border rounded-lg bg-blue-50 border-blue-200">
                        <h3 className="font-semibold text-blue-900 flex items-center gap-2 mb-2"><Bot className="w-5 h-5"/>Generate with AI</h3>
                        <div className="space-y-2">
                           <Textarea 
                                placeholder="e.g., A 14-day plan on the theme of 'forgiveness'..."
                                value={aiPrompt}
                                onChange={(e) => setAiPrompt(e.target.value)}
                           />
                           <Button type="button" onClick={handleGenerateWithAI} disabled={isGenerating} className="gap-2">
                                {isGenerating ? <Sparkles className="w-4 h-4 animate-ping" /> : <Sparkles className="w-4 h-4" />}
                                {isGenerating ? 'Generating...' : 'Generate Plan'}
                           </Button>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Plan Name</Label>
                                <Input name="name" value={currentPlan.name} onChange={handleChange} required />
                            </div>
                            <div className="space-y-2">
                                <Label>Duration (Days)</Label>
                                <Input name="duration_days" type="number" value={currentPlan.duration_days} onChange={handleChange} required />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Description</Label>
                            <Textarea name="description" value={currentPlan.description} onChange={handleChange} />
                        </div>
                         <div className="space-y-2">
                            <Label>Target Age Group</Label>
                            <Select value={currentPlan.target_age_group} onValueChange={(value) => setCurrentPlan(prev => ({...prev, target_age_group: value}))}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Ages</SelectItem>
                                    <SelectItem value="kids">Kids</SelectItem>
                                    <SelectItem value="teens">Teens</SelectItem>
                                    <SelectItem value="adults">Adults</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                         <CustomDomainInput value={currentPlan.custom_domain} onChange={(e) => handleChange(e)} />
                    </div>

                    <div>
                        <h3 className="font-semibold mb-2">Daily Readings</h3>
                        <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                            {currentPlan.readings.map((reading, rIndex) => (
                                <div key={rIndex} className="p-4 border rounded-md bg-slate-50 space-y-3">
                                    <div className="flex justify-between items-center">
                                        <h4 className="font-medium">Day {reading.day}</h4>
                                        <Button type="button" variant="ghost" size="icon" onClick={() => removeReading(rIndex)}>
                                            <Trash2 className="w-4 h-4 text-red-500" />
                                        </Button>
                                    </div>
                                    {reading.passages.map((passage, pIndex) => (
                                        <div key={pIndex} className="flex items-center gap-2">
                                            <Input 
                                                placeholder="e.g., Genesis 1:1-10"
                                                value={passage.reference}
                                                onChange={(e) => handlePassageChange(rIndex, pIndex, 'reference', e.target.value)}
                                                className="flex-grow"
                                            />
                                            <Button type="button" variant="ghost" size="icon" onClick={() => removePassage(rIndex, pIndex)}>
                                                <X className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    ))}
                                    <Button type="button" variant="outline" size="sm" onClick={() => addPassage(rIndex)}>
                                        <Plus className="w-4 h-4 mr-2"/> Add Passage
                                    </Button>
                                </div>
                            ))}
                        </div>
                        <Button type="button" variant="secondary" onClick={addReading} className="mt-2">
                            <Plus className="w-4 h-4 mr-2" /> Add Day
                        </Button>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
                        <Button type="submit">Save Plan</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
