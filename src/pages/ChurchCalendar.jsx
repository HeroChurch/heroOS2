import React, { useState, useEffect } from 'react';
import { Client, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Copy } from 'lucide-react';
import { toast } from 'sonner';

export default function ChurchCalendarPage() {
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadClient = async () => {
            try {
                const user = await User.me().catch(() => ({ client_id: "demo_client_123" }));
                if (user.client_id) {
                    const clientData = await Client.get(user.client_id).catch(() => ({ 
                        id: "demo_client_123", 
                        name: "Demo Church" 
                    }));
                    setClient(clientData);
                }
            } catch (error) {
                toast.error("Failed to load client data.");
            } finally {
                setIsLoading(false);
            }
        };
        loadClient();
    }, []);

    const embedCode = `<script src="${window.location.origin}/api/functions/calendarWidgetScript?client_id=${client?.id}" async defer></script>`;

    const copyEmbedCode = () => {
        navigator.clipboard.writeText(embedCode);
        toast.success("Embed code copied to clipboard!");
    };

    if (isLoading) {
        return <div className="p-6 text-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold">Church Calendar Widget</h1>
            
            <Card>
                <CardHeader>
                    <CardTitle>Embed on Your Website</CardTitle>
                    <CardDescription>
                        Copy and paste this single line of code into the &lt;body&gt; section of any page on your website where you want the full church calendar to appear.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="bg-slate-100 p-4 rounded-md">
                        <pre className="text-sm text-slate-800 break-all overflow-x-auto">
                            <code>{embedCode}</code>
                        </pre>
                    </div>
                    <Button onClick={copyEmbedCode} className="mt-4 gap-2">
                        <Copy className="h-4 w-4" /> Copy Code
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Live Preview</CardTitle>
                     <CardDescription>
                        This is a preview of how the calendar widget will look on your site.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div id="calendar-container" className="border rounded-lg p-4 min-h-[600px]">
                        {/* The script will inject the calendar here. We can add a placeholder. */}
                        <p className="text-slate-500">Loading calendar preview...</p>
                    </div>
                     <script src={`${window.location.origin}/api/functions/calendarWidgetScript?client_id=${client?.id}&container_id=calendar-container`} async defer></script>
                </CardContent>
            </Card>
        </div>
    );
}