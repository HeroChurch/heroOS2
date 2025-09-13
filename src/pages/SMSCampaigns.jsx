import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export default function SMSCampaignsPage() {
    const navigate = useNavigate();

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-6">HeroText SMS Settings</h1>

            <Card>
                <CardHeader>
                    <CardTitle>Get Your Dedicated Phone Number</CardTitle>
                    <CardDescription>
                        To send SMS campaigns and use Text-to-Give, you need to register for 10DLC compliance. This industry standard helps ensure your messages get delivered.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-slate-600">
                        Our team will guide you through the quick, one-time registration process. Once complete, you'll have a dedicated number for all your church's texting needs.
                    </p>
                </CardContent>
                <CardFooter>
                    <Button onClick={() => navigate('/HeroTextOnboarding')}>
                        Start HeroText Setup
                    </Button>
                </CardFooter>
            </Card>

            {/* Future content will go here: list of campaigns, send new campaign button, etc. */}
        </div>
    );
}