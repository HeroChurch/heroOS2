
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clipboard, Check, Zap, Users, CreditCard, Link } from 'lucide-react'; // Added Link import
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function GHL_Integration_Guide() {
    const [copiedSection, setCopiedSection] = useState(null);

    const handleCopy = (text, section) => {
        navigator.clipboard.writeText(text);
        setCopiedSection(section);
        setTimeout(() => setCopiedSection(null), 2000);
    };

    const webhookUrl = "https://heroos.hero.church/api/functions/createClientFromGHL"; // Updated domain
    
    const featureList = [
        "✅ Complete Visitor Management System - Replace expensive check-in solutions",
        "✅ Online Giving Platform with Text-to-Give - Cancel Tithe.ly/Pushpay (~$150/mo savings)",
        "✅ Event Registration & Management - Replace Eventbrite (~$75/mo savings)", 
        "✅ Email & SMS Campaign Tools - Replace Mailchimp (~$50/mo savings)",
        "✅ Social Media Scheduling - Replace Later/Hootsuite (~$40/mo savings)",
        "✅ Live Stream Chat & Prayer Walls - Replace custom solutions (~$30/mo savings)",
        "✅ Small Group & Volunteer Management - Replace separate tools (~$50/mo savings)",
        "✅ Ministry-Specific Connection Cards & Forms",
        "✅ Advanced Analytics & Reporting Dashboard",
        "✅ 15+ Integrations (Planning Center, Zapier, QuickBooks, etc.)",
        "✅ White-Label Branding Options",
        "✅ 24/7 Support & Onboarding"
    ];

    const ghlWebhookPayload = `{
  "email": "{{contact.email}}",
  "firstName": "{{contact.first_name}}",
  "lastName": "{{contact.last_name}}",
  "phone": "{{contact.phone}}",
  "churchName": "{{contact.church_name}}",
  "website": "{{contact.website}}"
}`;

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <div className="max-w-6xl mx-auto space-y-6">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">GHL → heroOS Integration Guide</h1>
                    <p className="text-slate-600">Complete setup for automatically creating church accounts from your GHL funnels</p>
                </div>

                <Tabs defaultValue="features" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="features">Marketing Copy</TabsTrigger>
                        <TabsTrigger value="webhook">Webhook Setup</TabsTrigger>
                        <TabsTrigger value="automation">GHL Automation</TabsTrigger>
                    </TabsList>

                    <TabsContent value="features" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="w-5 h-5 text-blue-600" />
                                    Feature List for Your Sales Pages
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <p className="text-slate-600">Copy this feature list for your GHL landing pages, emails, and sales materials:</p>
                                    
                                    <div className="bg-slate-900 text-slate-100 p-4 rounded-lg font-mono text-sm max-h-96 overflow-y-auto">
                                        {featureList.map((feature, index) => (
                                            <div key={index} className="py-1">{feature}</div>
                                        ))}
                                    </div>
                                    
                                    <Button 
                                        onClick={() => handleCopy(featureList.join('\n'), 'features')} 
                                        className="gap-2"
                                    >
                                        {copiedSection === 'features' ? <Check className="w-4 h-4" /> : <Clipboard className="w-4 h-4" />}
                                        {copiedSection === 'features' ? 'Copied!' : 'Copy Feature List'}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Value Proposition Messaging</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="bg-blue-50 p-4 rounded-lg">
                                        <h3 className="font-semibold text-blue-900 mb-2">Headline Options:</h3>
                                        <ul className="text-sm text-blue-800 space-y-1">
                                            <li>• "Replace 10+ Church Tools with One Platform"</li>
                                            <li>• "Save $400+/Month on Church Software"</li>
                                            <li>• "The Complete Church Management Solution"</li>
                                        </ul>
                                    </div>
                                    <div className="bg-green-50 p-4 rounded-lg">
                                        <h3 className="font-semibold text-green-900 mb-2">Pain Points to Address:</h3>
                                        <ul className="text-sm text-green-800 space-y-1">
                                            <li>• Multiple expensive subscriptions</li>
                                            <li>• Disconnected systems & data</li>
                                            <li>• Complex setup & training</li>
                                            <li>• Poor visitor follow-up</li>
                                        </ul>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="webhook" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Zap className="w-5 h-5 text-purple-600" />
                                    Webhook Configuration
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Webhook URL:</label>
                                    {/* Replaced input with div as per outline, preserving copy button */}
                                    <div className="flex gap-2 items-center">
                                        <div className="flex-1 bg-slate-900 text-green-400 p-4 rounded-md font-mono text-sm break-all">
                                            {webhookUrl}
                                        </div>
                                        <Button 
                                            onClick={() => handleCopy(webhookUrl, 'webhook')}
                                            variant="outline"
                                            size="sm"
                                        >
                                            {copiedSection === 'webhook' ? <Check className="w-4 h-4" /> : <Clipboard className="w-4 h-4" />}
                                        </Button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Required Fields in GHL:</label>
                                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                        <ul className="space-y-1 text-sm">
                                            <li><strong>Email:</strong> contact.email (required)</li>
                                            <li><strong>First Name:</strong> contact.first_name (required)</li>
                                            <li><strong>Last Name:</strong> contact.last_name (required)</li>
                                            <li><strong>Phone:</strong> contact.phone (required)</li>
                                            <li><strong>Church Name:</strong> contact.church_name (required - custom field)</li>
                                            <li><strong>Website:</strong> contact.website (required - custom field)</li>
                                        </ul>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Webhook Payload Template:</label>
                                    <div className="bg-slate-900 text-slate-100 p-4 rounded-lg font-mono text-sm">
                                        <pre>{ghlWebhookPayload}</pre>
                                    </div>
                                    <Button 
                                        onClick={() => handleCopy(ghlWebhookPayload, 'payload')} 
                                        className="mt-2 gap-2"
                                    >
                                        {copiedSection === 'payload' ? <Check className="w-4 h-4" /> : <Clipboard className="w-4 h-4" />}
                                        {copiedSection === 'payload' ? 'Copied!' : 'Copy Payload'}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="automation" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <CreditCard className="w-5 h-5 text-green-600" />
                                    GHL Automation Setup
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold">Step 1: Create Custom Fields</h3>
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                        <p className="text-sm text-blue-800 mb-2">Add these custom fields to your GHL contacts:</p>
                                        <ul className="text-sm space-y-1">
                                            <li>• <strong>church_name</strong> (Text Field)</li>
                                            <li>• <strong>website</strong> (Text Field)</li>
                                        </ul>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold">Step 2: Create Automation Workflow</h3>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="bg-slate-50 border rounded-lg p-4">
                                            <h4 className="font-medium mb-2">Trigger:</h4>
                                            <p className="text-sm text-slate-600">Form submission or Contact created</p>
                                        </div>
                                        <div className="bg-slate-50 border rounded-lg p-4">
                                            <h4 className="font-medium mb-2">Action:</h4>
                                            <p className="text-sm text-slate-600">Send Webhook (POST)</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold">Step 3: What Happens Next</h3>
                                    <div className="space-y-3">
                                        <div className="flex items-start gap-3">
                                            <div className="w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xs font-bold">1</div>
                                            <div>
                                                <p className="font-medium">Account Created</p>
                                                <p className="text-sm text-slate-600">New church client record is automatically created in heroOS</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <div className="w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xs font-bold">2</div>
                                            <div>
                                                <p className="font-medium">Admin User Setup</p>
                                                <p className="text-sm text-slate-600">Admin user account created with full permissions</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <div className="w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xs font-bold">3</div>
                                            <div>
                                                <p className="font-medium">Welcome Email Sent</p>
                                                <p className="text-sm text-slate-600">Automatic welcome email with login instructions</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <div className="w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xs font-bold">4</div>
                                            <div>
                                                <p className="font-medium">14-Day Trial Starts</p>
                                                <p className="text-sm text-slate-600">Full access to all features for 2 weeks</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                    <h4 className="font-semibold text-green-900 mb-2">Pro Tip:</h4>
                                    <p className="text-sm text-green-800">Set up a follow-up sequence in GHL that triggers 3 days after account creation to help with onboarding and feature adoption.</p>
                                </div>

                                {/* New Card with heroOS Key URLs */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Link className="w-5 h-5 text-blue-600" />
                                            heroOS Client Access Links
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-slate-600 mb-2">These are key URLs for your clients to access various heroOS features:</p>
                                        <ul className="text-sm space-y-2">
                                            <li><strong>Dashboard URL:</strong> <a href="https://heroos.hero.church" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">https://heroos.hero.church</a></li>
                                            <li><strong>Widget URLs:</strong> <span className="text-blue-600">https://heroos.hero.church/Widget?client_id=&#123;&#123;client_id&#125;&#125;</span></li>
                                            <li><strong>Connection Card:</strong> <span className="text-blue-600">https://heroos.hero.church/PublicConnectionCard?client_id=&#123;&#123;client_id&#125;&#125;</span></li>
                                            <li><strong>Event Registration:</strong> <span className="text-blue-600">https://heroos.hero.church/PublicEventRegistration?event_id=&#123;&#123;event_id&#125;&#125;</span></li>
                                            <li><strong>Giving Platform:</strong> <span className="text-blue-600">https://heroos.hero.church/PublicGiving?client_id=&#123;&#123;client_id&#125;&#125;</span></li>
                                        </ul>
                                    </CardContent>
                                </Card>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
