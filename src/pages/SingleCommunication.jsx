import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Mail, MessageSquare } from 'lucide-react';
import SingleEmailSender from '../components/communications/SingleEmailSender';
import SingleSMSSender from '../components/communications/SingleSMSSender';

export default function SingleCommunicationPage() {
    return (
        <div className="p-6 max-w-4xl mx-auto">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900">Single Communication</h1>
                <p className="text-slate-600 mt-1">
                    Send a one-off email or SMS message to an individual.
                </p>
            </header>

            <Tabs defaultValue="email" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="email">
                        <Mail className="w-4 h-4 mr-2" />
                        Email
                    </TabsTrigger>
                    <TabsTrigger value="sms">
                        <MessageSquare className="w-4 h-4 mr-2" />
                        SMS
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="email">
                    <Card>
                        <CardHeader>
                            <CardTitle>Compose Email</CardTitle>
                            <CardDescription>
                                Send a single email to any recipient. You can use a template to get started.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <SingleEmailSender />
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="sms">
                    <Card>
                        <CardHeader>
                            <CardTitle>Compose SMS</CardTitle>
                            <CardDescription>
                                Send a single SMS message. Note that standard messaging rates apply.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <SingleSMSSender />
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}