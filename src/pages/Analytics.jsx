import React from 'react';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, Users, MessageSquare, DollarSign } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className="w-4 h-4 text-slate-500" />
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            <p className="text-xs text-slate-500">+20.1% from last month</p>
        </CardContent>
    </Card>
);

export default function AnalyticsPage() {
    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold">Analytics</h1>
            <p className="text-slate-500">Track your chatbot's performance and gain insights. More detailed analytics are coming soon!</p>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Total Interactions" value="1,234" icon={MessageSquare} />
                <StatCard title="Unique Users" value="587" icon={Users} />
                <StatCard title="Avg. Session" value="2m 15s" icon={BarChart} />
                <StatCard title="Donations Initiated" value="$450" icon={DollarSign} />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Interaction Trends</CardTitle>
                    <CardDescription>A chart showing chatbot interactions over time will be displayed here.</CardDescription>
                </CardHeader>
                <CardContent className="h-64 flex items-center justify-center bg-slate-50 rounded-b-lg">
                    <p className="text-slate-400">Chart coming soon</p>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>Top Intents</CardTitle>
                    <CardDescription>A breakdown of the most common user requests will be displayed here.</CardDescription>
                </CardHeader>
                <CardContent className="h-48 flex items-center justify-center bg-slate-50 rounded-b-lg">
                    <p className="text-slate-400">Intent data coming soon</p>
                </CardContent>
            </Card>
        </div>
    );
}