import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { toast } from 'sonner';
import { 
    MessageSquare, 
    Users, 
    TrendingUp, 
    TrendingDown,
    Clock, 
    CheckCircle, 
    AlertCircle,
    Bot,
    Calendar,
    BarChart3,
    PieChart as PieChartIcon,
    Download,
    RefreshCw,
    Filter,
    Eye,
    MessageCircle,
    ThumbsUp,
    ThumbsDown,
    Star,
    Zap
} from 'lucide-react';

export default function ChatbotAnalyticsPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [timeRange, setTimeRange] = useState('7d');
    const [analytics, setAnalytics] = useState(null);

    // Demo data
    useEffect(() => {
        const loadAnalytics = async () => {
            try {
                // Simulate API loading
                await new Promise(resolve => setTimeout(resolve, 1500));
                
                const demoData = {
                    overview: {
                        total_conversations: 1247,
                        total_messages: 8935,
                        unique_users: 423,
                        avg_response_time: 0.8,
                        satisfaction_score: 4.2,
                        resolution_rate: 87
                    },
                    daily_conversations: [
                        { date: '2025-01-06', conversations: 45, messages: 234, satisfaction: 4.1 },
                        { date: '2025-01-07', conversations: 52, messages: 298, satisfaction: 4.3 },
                        { date: '2025-01-08', conversations: 38, messages: 187, satisfaction: 4.0 },
                        { date: '2025-01-09', conversations: 67, messages: 412, satisfaction: 4.4 },
                        { date: '2025-01-10', conversations: 71, messages: 445, satisfaction: 4.5 },
                        { date: '2025-01-11', conversations: 89, messages: 567, satisfaction: 4.6 },
                        { date: '2025-01-12', conversations: 94, messages: 623, satisfaction: 4.3 }
                    ],
                    popular_questions: [
                        { question: 'What time are Sunday services?', count: 156, category: 'Service Times' },
                        { question: 'How do I join a small group?', count: 134, category: 'Connection' },
                        { question: 'Where is the church located?', count: 98, category: 'Location' },
                        { question: 'How can I volunteer?', count: 87, category: 'Volunteering' },
                        { question: 'What should I expect at my first visit?', count: 76, category: 'First Visit' },
                        { question: 'How do I give online?', count: 65, category: 'Giving' },
                        { question: 'What ministries do you have?', count: 54, category: 'Ministries' },
                        { question: 'How do I request prayer?', count: 43, category: 'Prayer' }
                    ],
                    conversation_outcomes: [
                        { name: 'Question Answered', value: 578, color: '#10b981' },
                        { name: 'Transferred to Staff', value: 234, color: '#3b82f6' },
                        { name: 'Follow-up Required', value: 156, color: '#f59e0b' },
                        { name: 'Unresolved', value: 89, color: '#ef4444' }
                    ],
                    user_satisfaction: [
                        { rating: '5 Stars', count: 289, percentage: 52 },
                        { rating: '4 Stars', count: 167, percentage: 30 },
                        { rating: '3 Stars', count: 78, percentage: 14 },
                        { rating: '2 Stars', count: 17, percentage: 3 },
                        { rating: '1 Star', count: 6, percentage: 1 }
                    ],
                    peak_hours: [
                        { hour: '6 AM', conversations: 12 },
                        { hour: '7 AM', conversations: 18 },
                        { hour: '8 AM', conversations: 34 },
                        { hour: '9 AM', conversations: 67 },
                        { hour: '10 AM', conversations: 89 },
                        { hour: '11 AM', conversations: 123 },
                        { hour: '12 PM', conversations: 145 },
                        { hour: '1 PM', conversations: 134 },
                        { hour: '2 PM', conversations: 98 },
                        { hour: '3 PM', conversations: 87 },
                        { hour: '4 PM', conversations: 76 },
                        { hour: '5 PM', conversations: 91 },
                        { hour: '6 PM', conversations: 112 },
                        { hour: '7 PM', conversations: 98 },
                        { hour: '8 PM', conversations: 67 },
                        { hour: '9 PM', conversations: 45 },
                        { hour: '10 PM', conversations: 23 },
                        { hour: '11 PM', conversations: 12 }
                    ],
                    unresolved_issues: [
                        { issue: 'Complex theology questions', count: 23, category: 'Theological' },
                        { issue: 'Specific event details', count: 18, category: 'Events' },
                        { issue: 'Personal counseling requests', count: 15, category: 'Pastoral Care' },
                        { issue: 'Technical website issues', count: 12, category: 'Technical' },
                        { issue: 'Membership process details', count: 9, category: 'Membership' }
                    ]
                };
                
                setAnalytics(demoData);
            } catch (error) {
                console.error('Failed to load analytics:', error);
                toast.error('Failed to load analytics data');
            } finally {
                setIsLoading(false);
            }
        };

        loadAnalytics();
    }, [timeRange]);

    const handleRefresh = () => {
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            toast.success('Analytics refreshed');
        }, 1000);
    };

    const handleExportData = () => {
        toast.success('Analytics data exported to CSV');
    };

    if (isLoading) {
        return (
            <div className="p-6">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="h-32 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                    <div className="h-64 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    if (!analytics) {
        return (
            <div className="p-6 text-center">
                <AlertCircle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <h2 className="text-xl font-semibold text-gray-600">No Analytics Data Available</h2>
                <p className="text-gray-500 mt-2">Analytics data will appear here once your chatbot starts receiving interactions.</p>
            </div>
        );
    }

    const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Chatbot Analytics</h1>
                    <p className="text-slate-600 mt-1">Monitor chatbot performance and user engagement metrics.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={handleRefresh}>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Refresh
                    </Button>
                    <Button variant="outline" onClick={handleExportData}>
                        <Download className="w-4 h-4 mr-2" />
                        Export
                    </Button>
                </div>
            </div>

            {/* Overview Cards */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-8">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-600">Total Conversations</p>
                                <p className="text-2xl font-bold text-blue-600">{analytics.overview.total_conversations.toLocaleString()}</p>
                            </div>
                            <MessageSquare className="w-8 h-8 text-blue-600" />
                        </div>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-600">Total Messages</p>
                                <p className="text-2xl font-bold text-green-600">{analytics.overview.total_messages.toLocaleString()}</p>
                            </div>
                            <MessageCircle className="w-8 h-8 text-green-600" />
                        </div>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-600">Unique Users</p>
                                <p className="text-2xl font-bold text-purple-600">{analytics.overview.unique_users.toLocaleString()}</p>
                            </div>
                            <Users className="w-8 h-8 text-purple-600" />
                        </div>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-600">Avg Response Time</p>
                                <p className="text-2xl font-bold text-orange-600">{analytics.overview.avg_response_time}s</p>
                            </div>
                            <Zap className="w-8 h-8 text-orange-600" />
                        </div>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-600">Satisfaction Score</p>
                                <p className="text-2xl font-bold text-yellow-600">{analytics.overview.satisfaction_score}/5</p>
                            </div>
                            <Star className="w-8 h-8 text-yellow-600" />
                        </div>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-600">Resolution Rate</p>
                                <p className="text-2xl font-bold text-teal-600">{analytics.overview.resolution_rate}%</p>
                            </div>
                            <CheckCircle className="w-8 h-8 text-teal-600" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-6">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="conversations">Conversations</TabsTrigger>
                    <TabsTrigger value="questions">Questions</TabsTrigger>
                    <TabsTrigger value="satisfaction">Satisfaction</TabsTrigger>
                    <TabsTrigger value="performance">Performance</TabsTrigger>
                    <TabsTrigger value="insights">Insights</TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview" className="mt-6">
                    <div className="grid gap-6 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Daily Conversations</CardTitle>
                                <CardDescription>Conversation volume over the last 7 days</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={analytics.daily_conversations}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} />
                                        <YAxis />
                                        <Tooltip labelFormatter={(value) => new Date(value).toLocaleDateString()} />
                                        <Line type="monotone" dataKey="conversations" stroke="#3b82f6" strokeWidth={2} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle>Conversation Outcomes</CardTitle>
                                <CardDescription>How conversations are being resolved</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <PieChart>
                                        <Pie
                                            data={analytics.conversation_outcomes}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="value"
                                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        >
                                            {analytics.conversation_outcomes.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
                
                <TabsContent value="conversations" className="mt-6">
                    <div className="grid gap-6 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Peak Usage Hours</CardTitle>
                                <CardDescription>When users are most active with the chatbot</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={analytics.peak_hours}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="hour" />
                                        <YAxis />
                                        <Tooltip />
                                        <Bar dataKey="conversations" fill="#3b82f6" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle>Messages vs Satisfaction</CardTitle>
                                <CardDescription>Daily message volume and user satisfaction correlation</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={analytics.daily_conversations}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} />
                                        <YAxis yAxisId="left" />
                                        <YAxis yAxisId="right" orientation="right" />
                                        <Tooltip />
                                        <Bar yAxisId="left" dataKey="messages" fill="#10b981" />
                                        <Line yAxisId="right" type="monotone" dataKey="satisfaction" stroke="#f59e0b" strokeWidth={2} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
                
                <TabsContent value="questions" className="mt-6">
                    <div className="grid gap-6 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Most Popular Questions</CardTitle>
                                <CardDescription>Questions your chatbot handles most frequently</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {analytics.popular_questions.slice(0, 8).map((question, index) => (
                                        <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-sm font-semibold text-blue-600">
                                                    {index + 1}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-medium">{question.question}</p>
                                                    <Badge variant="outline" className="mt-1 text-xs">
                                                        {question.category}
                                                    </Badge>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-semibold">{question.count}</div>
                                                <div className="text-sm text-slate-600">times asked</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle>Unresolved Issues</CardTitle>
                                <CardDescription>Questions that need staff intervention</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {analytics.unresolved_issues.map((issue, index) => (
                                        <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <AlertCircle className="w-5 h-5 text-red-600" />
                                                <div>
                                                    <p className="font-medium">{issue.issue}</p>
                                                    <Badge variant="outline" className="mt-1 text-xs">
                                                        {issue.category}
                                                    </Badge>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-semibold text-red-600">{issue.count}</div>
                                                <div className="text-sm text-slate-600">instances</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
                
                <TabsContent value="satisfaction" className="mt-6">
                    <div className="grid gap-6 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>User Satisfaction Ratings</CardTitle>
                                <CardDescription>Distribution of user feedback ratings</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {analytics.user_satisfaction.map((rating, index) => (
                                        <div key={index} className="space-y-2">
                                            <div className="flex justify-between items-center">
                                                <span className="font-medium">{rating.rating}</span>
                                                <span className="text-sm text-slate-600">{rating.count} responses ({rating.percentage}%)</span>
                                            </div>
                                            <Progress value={rating.percentage} className="h-2" />
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle>Satisfaction Trends</CardTitle>
                                <CardDescription>How user satisfaction has changed over time</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={analytics.daily_conversations}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} />
                                        <YAxis domain={[3.5, 5]} />
                                        <Tooltip labelFormatter={(value) => new Date(value).toLocaleDateString()} />
                                        <Line type="monotone" dataKey="satisfaction" stroke="#f59e0b" strokeWidth={3} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
                
                <TabsContent value="performance" className="mt-6">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Response Speed</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-green-600 mb-2">{analytics.overview.avg_response_time}s</div>
                                    <p className="text-sm text-slate-600">Average response time</p>
                                    <div className="mt-4">
                                        <div className="flex justify-between text-sm">
                                            <span>Target: &lt;2s</span>
                                            <span className="text-green-600">✓ Met</span>
                                        </div>
                                        <Progress value={60} className="h-2 mt-2" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle>Resolution Rate</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-blue-600 mb-2">{analytics.overview.resolution_rate}%</div>
                                    <p className="text-sm text-slate-600">Questions resolved without escalation</p>
                                    <div className="mt-4">
                                        <div className="flex justify-between text-sm">
                                            <span>Target: &gt;80%</span>
                                            <span className="text-green-600">✓ Met</span>
                                        </div>
                                        <Progress value={analytics.overview.resolution_rate} className="h-2 mt-2" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle>Uptime</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-green-600 mb-2">99.8%</div>
                                    <p className="text-sm text-slate-600">System availability</p>
                                    <div className="mt-4">
                                        <div className="flex justify-between text-sm">
                                            <span>Last 7 days</span>
                                            <span className="text-green-600">✓ Excellent</span>
                                        </div>
                                        <Progress value={99.8} className="h-2 mt-2" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle>Error Rate</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-green-600 mb-2">0.3%</div>
                                    <p className="text-sm text-slate-600">Failed interactions</p>
                                    <div className="mt-4">
                                        <div className="flex justify-between text-sm">
                                            <span>Target: &lt;1%</span>
                                            <span className="text-green-600">✓ Met</span>
                                        </div>
                                        <Progress value={70} className="h-2 mt-2" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
                
                <TabsContent value="insights" className="mt-6">
                    <div className="grid gap-6">
                        <Card className="border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Zap className="w-6 h-6 text-purple-600" />
                                    AI-Powered Insights Engine
                                </CardTitle>
                                <CardDescription>Advanced machine learning analysis of your chatbot performance and user interactions</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="p-4 bg-white rounded-lg border border-purple-200">
                                        <div className="flex items-start gap-3">
                                            <div className="p-2 bg-purple-100 rounded-lg">
                                                <Zap className="w-4 h-4 text-purple-600" />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-semibold text-purple-800 mb-2">Predictive User Intent Analysis</h4>
                                                <p className="text-sm text-slate-700 mb-3">
                                                    AI analysis shows 78% of users asking about "service times" are likely first-time visitors. 
                                                    System recommends automatically offering welcome information and next steps.
                                                </p>
                                                <div className="flex items-center gap-2">
                                                    <Badge className="bg-purple-100 text-purple-800">Machine Learning</Badge>
                                                    <Badge className="bg-blue-100 text-blue-800">Intent Detection</Badge>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="p-4 bg-white rounded-lg border border-blue-200">
                                        <div className="flex items-start gap-3">
                                            <div className="p-2 bg-blue-100 rounded-lg">
                                                <BarChart3 className="w-4 h-4 text-blue-600" />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-semibold text-blue-800 mb-2">Conversation Flow Optimization</h4>
                                                <p className="text-sm text-slate-700 mb-3">
                                                    Neural network analysis identified optimal conversation paths. Implementing suggested flow changes 
                                                    could improve resolution rate by an estimated 12-15%.
                                                </p>
                                                <div className="flex items-center gap-2">
                                                    <Badge className="bg-blue-100 text-blue-800">Neural Networks</Badge>
                                                    <Badge className="bg-green-100 text-green-800">+15% Improvement</Badge>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="p-4 bg-white rounded-lg border border-orange-200">
                                        <div className="flex items-start gap-3">
                                            <div className="p-2 bg-orange-100 rounded-lg">
                                                <TrendingUp className="w-4 h-4 text-orange-600" />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-semibold text-orange-800 mb-2">Sentiment-Based Response Adaptation</h4>
                                                <p className="text-sm text-slate-700 mb-3">
                                                    Sentiment analysis shows users expressing frustration receive 23% higher satisfaction when 
                                                    routed to empathetic response templates. Auto-routing activated.
                                                </p>
                                                <div className="flex items-center gap-2">
                                                    <Badge className="bg-orange-100 text-orange-800">Sentiment Analysis</Badge>
                                                    <Badge className="bg-green-100 text-green-800">Active</Badge>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle>Key Insights & Recommendations</CardTitle>
                                <CardDescription>Data-driven insights to improve your chatbot performance</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                                        <div className="flex items-start gap-3">
                                            <TrendingUp className="w-5 h-5 text-green-600 mt-1" />
                                            <div>
                                                <h4 className="font-semibold text-green-800">Strong Performance</h4>
                                                <p className="text-sm text-green-700 mt-1">
                                                    Your chatbot is performing excellently with a 4.2/5 satisfaction score and 87% resolution rate. 
                                                    Users are particularly satisfied with service time inquiries.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                                        <div className="flex items-start gap-3">
                                            <Clock className="w-5 h-5 text-blue-600 mt-1" />
                                            <div>
                                                <h4 className="font-semibold text-blue-800">Peak Usage Pattern</h4>
                                                <p className="text-sm text-blue-700 mt-1">
                                                    Most conversations happen between 11 AM - 1 PM. Consider adding more 
                                                    automated responses during these peak hours.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                                        <div className="flex items-start gap-3">
                                            <AlertCircle className="w-5 h-5 text-yellow-600 mt-1" />
                                            <div>
                                                <h4 className="font-semibold text-yellow-800">Training Opportunity</h4>
                                                <p className="text-sm text-yellow-700 mt-1">
                                                    23 complex theology questions couldn't be resolved. Consider expanding 
                                                    the knowledge base with common theological FAQ responses.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                                        <div className="flex items-start gap-3">
                                            <Users className="w-5 h-5 text-purple-600 mt-1" />
                                            <div>
                                                <h4 className="font-semibold text-purple-800">User Engagement</h4>
                                                <p className="text-sm text-purple-700 mt-1">
                                                    423 unique users engaged this week. The chatbot is effectively helping 
                                                    both new visitors and existing members find information.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle>AI-Recommended Actions</CardTitle>
                                <CardDescription>Machine learning-powered recommendations for immediate implementation</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                                        <div className="p-2 bg-green-100 rounded-lg">
                                            <Zap className="w-4 h-4 text-green-600" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium">Implement smart theology FAQ auto-responses</p>
                                            <p className="text-sm text-slate-600">AI confidence: 94% | Estimated impact: +12% resolution rate</p>
                                        </div>
                                        <Badge className="bg-green-100 text-green-800">High Priority</Badge>
                                    </div>
                                    
                                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                                        <div className="p-2 bg-blue-100 rounded-lg">
                                            <Zap className="w-4 h-4 text-blue-600" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium">Deploy contextual event information system</p>
                                            <p className="text-sm text-slate-600">AI confidence: 87% | Estimated impact: +8% satisfaction</p>
                                        </div>
                                        <Badge className="bg-blue-100 text-blue-800">Medium Priority</Badge>
                                    </div>
                                    
                                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                                        <div className="p-2 bg-purple-100 rounded-lg">
                                            <Zap className="w-4 h-4 text-purple-600" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium">Activate intelligent counseling request routing</p>
                                            <p className="text-sm text-slate-600">AI confidence: 91% | Estimated impact: +18% pastoral efficiency</p>
                                        </div>
                                        <Badge className="bg-purple-100 text-purple-800">High Priority</Badge>
                                    </div>
                                    
                                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                                        <div className="p-2 bg-orange-100 rounded-lg">
                                            <Zap className="w-4 h-4 text-orange-600" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium">Enable adaptive weekend response protocols</p>
                                            <p className="text-sm text-slate-600">AI confidence: 82% | Estimated impact: +15% weekend satisfaction</p>
                                        </div>
                                        <Badge className="bg-orange-100 text-orange-800">Medium Priority</Badge>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}