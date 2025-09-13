import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Bot, ArrowRight, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function AutomationActivityFeed({ processedLogs, isLoading }) {
    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg font-bold">
                        <Bot className="w-5 h-5 text-primary" />
                        Automation Activity
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6 text-center">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" />
                </CardContent>
            </Card>
        );
    }
    
    if (!processedLogs || processedLogs.length === 0) {
        return null; // Don't show the card if there's no activity
    }

    return (
        <Card className="border-0 shadow-lg bg-card text-card-foreground">
            <CardHeader>
                 <div className="flex justify-between items-center">
                    <CardTitle className="flex items-center gap-2 text-lg font-bold">
                        <Bot className="w-5 h-5 text-primary" />
                        Automation Activity
                    </CardTitle>
                     <Link to={createPageUrl("Automations")}>
                        <Button variant="ghost" size="sm" className="text-primary">
                            Manage <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                    </Link>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {processedLogs.slice(0,5).map(log => (
                    <div key={log.id} className="p-3 bg-muted rounded-lg text-sm">
                       <p className="font-medium text-foreground">
                            {log.automationName}
                       </p>
                       <p className="text-muted-foreground">
                           Triggered by "{log.triggerName}" for {log.subjectName}.
                       </p>
                        <p className="text-xs text-muted-foreground/80 mt-1">
                          {formatDistanceToNow(new Date(log.start_time), { addSuffix: true })}
                        </p>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}