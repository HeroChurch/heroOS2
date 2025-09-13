import React from 'react';
import BotTrainingForm from '../components/ai/BotTrainingForm';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BrainCircuit } from 'lucide-react';

export default function ChatbotTrainingPage() {
    // This page is a wrapper for the BotTrainingForm component.
    // It's useful for providing context, titles, and a dedicated navigation route.
    
    return (
        <div className="max-w-4xl mx-auto p-6 space-y-6">
            <div className="flex items-center gap-4">
                <BrainCircuit className="w-10 h-10 text-blue-600" />
                <div>
                    <h1 className="text-3xl font-bold">Chatbot Training Center</h1>
                    <p className="text-slate-500 mt-1">
                        Teach your AI assistant about your church. Provide details below to improve its knowledge and accuracy.
                    </p>
                </div>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Church Information</CardTitle>
                    <CardDescription>
                        Fill out this form with your church's specific details. The more information you provide, the better the AI will be at answering questions from your visitors and members.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <BotTrainingForm />
                </CardContent>
            </Card>
        </div>
    );
}