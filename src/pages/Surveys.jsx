import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { 
    Plus, 
    FileText, 
    Users, 
    Edit, 
    Trash2, 
    Share2, 
    Calendar,
    CheckCircle,
    Clock,
    Play,
    Pause,
    Copy,
    TrendingUp,
    BarChart3,
    PieChart,
    Download
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart as RechartsPieChart, Pie, Cell } from 'recharts';

export default function SurveysPage() {
    const [surveys, setSurveys] = useState([]);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    // Demo data
    useEffect(() => {
        const loadData = async () => {
            try {
                // Simulate API loading
                await new Promise(resolve => setTimeout(resolve, 1200));
                
                const demoData = [
                    {
                        id: 'survey_1',
                        title: 'Church Programs Feedback Survey',
                        description: 'Help us understand how our programs are meeting your needs and where we can improve.',
                        status: 'active',
                        created_date: '2025-01-05',
                        end_date: '2025-02-05',
                        responses: 34,
                        target_responses: 100,
                        completion_rate: 87,
                        questions: [
                            {
                                id: 'q1',
                                question: 'How satisfied are you with our Sunday worship service?',
                                type: 'rating',
                                required: true
                            },
                            {
                                id: 'q2', 
                                question: 'Which programs have you participated in this year?',
                                type: 'multiple_choice',
                                required: true,
                                options: ['Bible Study', 'Small Groups', 'Youth Ministry', 'Worship Team', 'Volunteer Activities']
                            },
                            {
                                id: 'q3',
                                question: 'What new programs would you like to see?',
                                type: 'text',
                                required: false
                            }
                        ],
                        analytics: {
                            avg_completion_time: '4.2 minutes',
                            drop_off_rate: 13,
                            most_common_response: 'Very Satisfied',
                            satisfaction_score: 4.3
                        }
                    },
                    {
                        id: 'survey_2',
                        title: 'New Member Onboarding Experience',
                        description: 'Survey for members who joined in the last 6 months about their onboarding experience.',
                        status: 'active',
                        created_date: '2025-01-10',
                        end_date: '2025-01-31',
                        responses: 12,
                        target_responses: 25,
                        completion_rate: 92,
                        questions: [
                            {
                                id: 'q1',
                                question: 'How did you first hear about our church?',
                                type: 'multiple_choice',
                                required: true,
                                options: ['Friend/Family', 'Online Search', 'Social Media', 'Community Event', 'Other']
                            },
                            {
                                id: 'q2',
                                question: 'Rate your overall onboarding experience',
                                type: 'rating',
                                required: true
                            },
                            {
                                id: 'q3',
                                question: 'What could we improve about the new member process?',
                                type: 'text',
                                required: false
                            }
                        ],
                        analytics: {
                            avg_completion_time: '3.8 minutes',
                            drop_off_rate: 8,
                            most_common_response: 'Friend/Family',
                            satisfaction_score: 4.6
                        }
                    },
                    {
                        id: 'survey_3',
                        title: 'Annual Ministry Effectiveness Survey',
                        description: 'Comprehensive annual survey to assess the effectiveness of all our ministries.',
                        status: 'draft',
                        created_date: '2025-01-12',
                        end_date: '2025-03-01',
                        responses: 0,
                        target_responses: 200,
                        completion_rate: 0,
                        questions: [
                            {
                                id: 'q1',
                                question: 'Which ministries have you been involved with this year?',
                                type: 'checkbox',
                                required: true,
                                options: ['Children\'s Ministry', 'Youth Ministry', 'Men\'s Ministry', 'Women\'s Ministry', 'Seniors Ministry', 'Worship Team', 'Tech Team']
                            },
                            {
                                id: 'q2',
                                question: 'How would you rate the spiritual growth you\'ve experienced this year?',
                                type: 'rating',
                                required: true
                            }
                        ],
                        analytics: {
                            avg_completion_time: '0 minutes',
                            drop_off_rate: 0,
                            most_common_response: 'N/A',
                            satisfaction_score: 0
                        }
                    }
                ];
                
                setSurveys(demoData);
            } catch (error) {
                console.error('Failed to load surveys:', error);
                toast.error('Failed to load data');
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, []);

    const handleCreateNew = () => {
        setIsCreateDialogOpen(true);
    };

    const handleStatusToggle = (id) => {
        setSurveys(prev => 
            prev.map(survey => 
                survey.id === id 
                    ? { ...survey, status: survey.status === 'active' ? 'paused' : 'active' }
                    : survey
            )
        );
        toast.success('Survey status updated successfully');
    };

    const handleDelete = (id) => {
        setSurveys(prev => prev.filter(survey => survey.id !== id));
        toast.success('Survey deleted successfully');
    };

    const handleShare = (survey) => {
        const shareUrl = `${window.location.origin}/survey/${survey.id}`;
        navigator.clipboard.writeText(shareUrl);
        toast.success('Survey link copied to clipboard');
    };

    const handleExportResults = (survey) => {
        // Simulate CSV export
        const csvData = `Survey: ${survey.title}\nResponses: ${survey.responses}\nCompletion Rate: ${survey.completion_rate}%\n`;
        const blob = new Blob([csvData], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${survey.title.replace(/\s+/g, '_')}_results.csv`;
        a.click();
        toast.success('Results exported successfully');
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            active: { color: 'bg-green-100 text-green-800', icon: Play },
            paused: { color: 'bg-yellow-100 text-yellow-800', icon: Pause },
            draft: { color: 'bg-gray-100 text-gray-800', icon: Edit },
            completed: { color: 'bg-blue-100 text-blue-800', icon: CheckCircle }
        };
        
        const config = statusConfig[status] || statusConfig.draft;
        const Icon = config.icon;
        
        return (
            <Badge className={config.color}>
                <Icon className="w-3 h-3 mr-1" />
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
        );
    };

    const surveyTemplates = [
        {
            id: 'program_feedback',
            name: 'Program Feedback',
            description: 'Gather feedback on church programs and services',
            questions: 8
        },
        {
            id: 'new_member',
            name: 'New Member Experience',
            description: 'Survey for new members about their onboarding',
            questions: 6
        },
        {
            id: 'event_feedback',
            name: 'Event Feedback',
            description: 'Post-event feedback collection',
            questions: 5
        },
        {
            id: 'ministry_effectiveness',
            name: 'Ministry Effectiveness',
            description: 'Annual ministry assessment survey',
            questions: 12
        },
        {
            id: 'custom',
            name: 'Custom Survey',
            description: 'Start from scratch with a blank survey',
            questions: 0
        }
    ];

    if (isLoading) {
        return (
            <div className="p-6">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="h-64 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Surveys</h1>
                    <p className="text-slate-600 mt-1">Create comprehensive surveys to gather detailed feedback from your congregation.</p>
                </div>
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={handleCreateNew}>
                            <Plus className="w-4 h-4 mr-2" />
                            Create Survey
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Create New Survey</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <p className="text-slate-600">Choose a template to get started quickly, or create a custom survey from scratch.</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {surveyTemplates.map((template) => (
                                    <Card 
                                        key={template.id}
                                        className={`cursor-pointer transition-all ${selectedTemplate === template.id ? 'ring-2 ring-blue-500' : ''}`}
                                        onClick={() => setSelectedTemplate(template.id)}
                                    >
                                        <CardContent className="p-4">
                                            <div className="flex items-start justify-between mb-2">
                                                <FileText className="w-5 h-5 text-blue-600 mt-1" />
                                                <Badge variant="outline" className="text-xs">
                                                    {template.questions} {template.questions === 1 ? 'question' : 'questions'}
                                                </Badge>
                                            </div>
                                            <h3 className="font-semibold mb-1">{template.name}</h3>
                                            <p className="text-sm text-slate-600">{template.description}</p>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                            <Button 
                                className="w-full" 
                                disabled={!selectedTemplate}
                                onClick={() => {
                                    if (!selectedTemplate) return;
                                    
                                    const template = surveyTemplates.find(t => t.id === selectedTemplate);
                                    const newSurvey = {
                                        id: `survey_${Date.now()}`,
                                        title: template.name === 'Custom Survey' ? 'New Custom Survey' : `${template.name} Survey`,
                                        description: template.description,
                                        status: 'draft',
                                        created_date: new Date().toISOString().split('T')[0],
                                        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
                                        responses: 0,
                                        target_responses: template.name === 'Custom Survey' ? 50 : 100,
                                        completion_rate: 0,
                                        questions: template.questions > 0 ? Array.from({ length: template.questions }, (_, i) => ({
                                            id: `q${i + 1}`,
                                            question: `Sample question ${i + 1} - please edit`,
                                            type: 'multiple_choice',
                                            required: true
                                        })) : [{
                                            id: 'q1',
                                            question: 'Please edit this question',
                                            type: 'text',
                                            required: true
                                        }],
                                        analytics: {
                                            avg_completion_time: '0 minutes',
                                            drop_off_rate: 0,
                                            most_common_response: 'N/A',
                                            satisfaction_score: 0
                                        }
                                    };
                                    
                                    setSurveys(prev => [newSurvey, ...prev]);
                                    toast.success(`${template.name} created successfully!`);
                                    setIsCreateDialogOpen(false);
                                    setSelectedTemplate('');
                                }}
                            >
                                Create Survey
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <Tabs defaultValue="active" className="w-full">
                <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="active">Active ({surveys.filter(s => s.status === 'active').length})</TabsTrigger>
                    <TabsTrigger value="draft">Drafts ({surveys.filter(s => s.status === 'draft').length})</TabsTrigger>
                    <TabsTrigger value="completed">Completed ({surveys.filter(s => s.status === 'completed').length})</TabsTrigger>
                    <TabsTrigger value="all">All ({surveys.length})</TabsTrigger>
                    <TabsTrigger value="analytics">Analytics</TabsTrigger>
                </TabsList>
                
                <TabsContent value="active" className="mt-6">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {surveys.filter(survey => survey.status === 'active').map((survey) => (
                            <Card key={survey.id} className="hover:shadow-lg transition-shadow">
                                <CardHeader className="pb-3">
                                    <div className="flex justify-between items-start mb-2">
                                        <FileText className="w-5 h-5 text-blue-600" />
                                        {getStatusBadge(survey.status)}
                                    </div>
                                    <CardTitle className="text-lg leading-tight">{survey.title}</CardTitle>
                                    <CardDescription>{survey.description}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-slate-600">Progress</span>
                                            <span className="text-sm font-medium">{survey.responses}/{survey.target_responses}</span>
                                        </div>
                                        <Progress value={(survey.responses / survey.target_responses) * 100} className="h-2" />
                                        
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="text-center">
                                                <div className="text-2xl font-bold text-blue-600">{survey.responses}</div>
                                                <div className="text-sm text-slate-600">Responses</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-2xl font-bold text-green-600">{survey.completion_rate}%</div>
                                                <div className="text-sm text-slate-600">Completion</div>
                                            </div>
                                        </div>
                                        
                                        <div className="text-sm text-slate-600">
                                            <Clock className="w-4 h-4 inline mr-1" />
                                            Ends {new Date(survey.end_date).toLocaleDateString()}
                                        </div>
                                    </div>
                                    
                                    <div className="flex gap-2 mt-4">
                                        <Button variant="outline" size="sm" className="flex-1" onClick={() => handleShare(survey)}>
                                            <Share2 className="w-4 h-4 mr-1" />
                                            Share
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => handleExportResults(survey)}>
                                            <Download className="w-4 h-4" />
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => handleStatusToggle(survey.id)}>
                                            <Pause className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>
                
                <TabsContent value="draft" className="mt-6">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {surveys.filter(survey => survey.status === 'draft').map((survey) => (
                            <Card key={survey.id} className="hover:shadow-lg transition-shadow">
                                <CardHeader className="pb-3">
                                    <div className="flex justify-between items-start mb-2">
                                        <FileText className="w-5 h-5 text-gray-600" />
                                        {getStatusBadge(survey.status)}
                                    </div>
                                    <CardTitle className="text-lg leading-tight">{survey.title}</CardTitle>
                                    <CardDescription>{survey.description}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-gray-600">{survey.questions.length}</div>
                                            <div className="text-sm text-slate-600">Questions</div>
                                        </div>
                                        
                                        <div className="text-sm text-slate-600">
                                            <Calendar className="w-4 h-4 inline mr-1" />
                                            Created {new Date(survey.created_date).toLocaleDateString()}
                                        </div>
                                    </div>
                                    
                                    <div className="flex gap-2 mt-4">
                                        <Button size="sm" className="flex-1">
                                            <Edit className="w-4 h-4 mr-1" />
                                            Edit
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => handleDelete(survey.id)}>
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>
                
                <TabsContent value="completed" className="mt-6">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {surveys.filter(survey => survey.status === 'completed').map((survey) => (
                            <Card key={survey.id} className="hover:shadow-lg transition-shadow">
                                <CardHeader className="pb-3">
                                    <div className="flex justify-between items-start mb-2">
                                        <FileText className="w-5 h-5 text-blue-600" />
                                        {getStatusBadge(survey.status)}
                                    </div>
                                    <CardTitle className="text-lg leading-tight">{survey.title}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-blue-600">{survey.responses}</div>
                                            <div className="text-sm text-slate-600">Final Count</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-green-600">{survey.completion_rate}%</div>
                                            <div className="text-sm text-slate-600">Completion</div>
                                        </div>
                                    </div>
                                    
                                    <Button variant="outline" size="sm" className="w-full" onClick={() => handleExportResults(survey)}>
                                        <Download className="w-4 h-4 mr-2" />
                                        Export Results
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>
                
                <TabsContent value="all" className="mt-6">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {surveys.map((survey) => (
                            <Card key={survey.id} className="hover:shadow-lg transition-shadow">
                                <CardHeader className="pb-3">
                                    <div className="flex justify-between items-start mb-2">
                                        <FileText className="w-5 h-5 text-blue-600" />
                                        {getStatusBadge(survey.status)}
                                    </div>
                                    <CardTitle className="text-lg leading-tight">{survey.title}</CardTitle>
                                    <CardDescription>{survey.description}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-blue-600">{survey.responses}</div>
                                            <div className="text-sm text-slate-600">Responses</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-green-600">{survey.completion_rate}%</div>
                                            <div className="text-sm text-slate-600">Completion</div>
                                        </div>
                                    </div>
                                    
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" className="flex-1" onClick={() => handleShare(survey)}>
                                            <Share2 className="w-4 h-4 mr-1" />
                                            Share
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => handleStatusToggle(survey.id)}>
                                            {survey.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>
                
                <TabsContent value="analytics" className="mt-6">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="w-5 h-5" />
                                    Total Responses
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-blue-600">
                                    {surveys.reduce((sum, survey) => sum + survey.responses, 0)}
                                </div>
                                <p className="text-sm text-slate-600 mt-1">Across all surveys</p>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5" />
                                    Avg Completion Rate
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-green-600">
                                    {Math.round(surveys.reduce((sum, survey) => sum + survey.completion_rate, 0) / surveys.length)}%
                                </div>
                                <p className="text-sm text-slate-600 mt-1">Overall average</p>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Clock className="w-5 h-5" />
                                    Avg Time
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-purple-600">4.1</div>
                                <p className="text-sm text-slate-600 mt-1">Minutes to complete</p>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="w-5 h-5" />
                                    Active Surveys
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-orange-600">
                                    {surveys.filter(s => s.status === 'active').length}
                                </div>
                                <p className="text-sm text-slate-600 mt-1">Currently running</p>
                            </CardContent>
                        </Card>
                    </div>
                    
                    <div className="grid gap-6 lg:grid-cols-2 mt-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Survey Response Trends</CardTitle>
                                <CardDescription>Daily response volume over the past week</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={[
                                        { date: '2025-01-06', responses: 8, completion_rate: 85 },
                                        { date: '2025-01-07', responses: 12, completion_rate: 88 },
                                        { date: '2025-01-08', responses: 6, completion_rate: 92 },
                                        { date: '2025-01-09', responses: 15, completion_rate: 87 },
                                        { date: '2025-01-10', responses: 11, completion_rate: 91 },
                                        { date: '2025-01-11', responses: 14, completion_rate: 89 },
                                        { date: '2025-01-12', responses: 18, completion_rate: 93 }
                                    ]}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} />
                                        <YAxis yAxisId="left" />
                                        <YAxis yAxisId="right" orientation="right" />
                                        <Tooltip labelFormatter={(value) => new Date(value).toLocaleDateString()} />
                                        <Bar yAxisId="left" dataKey="responses" fill="#3b82f6" name="Daily Responses" />
                                        <Line yAxisId="right" type="monotone" dataKey="completion_rate" stroke="#10b981" strokeWidth={2} name="Completion Rate %" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle>Survey Status Distribution</CardTitle>
                                <CardDescription>Current status breakdown of all surveys</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <RechartsPieChart>
                                        <Pie
                                            data={[
                                                { name: 'Active', value: surveys.filter(s => s.status === 'active').length, fill: '#10b981' },
                                                { name: 'Draft', value: surveys.filter(s => s.status === 'draft').length, fill: '#6b7280' },
                                                { name: 'Completed', value: surveys.filter(s => s.status === 'completed').length, fill: '#3b82f6' },
                                                { name: 'Paused', value: surveys.filter(s => s.status === 'paused').length, fill: '#f59e0b' }
                                            ]}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="value"
                                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        />
                                        <Tooltip />
                                    </RechartsPieChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>
                    
                    <Card className="mt-6">
                        <CardHeader>
                            <CardTitle>Survey Performance Insights</CardTitle>
                            <CardDescription>Key metrics and insights from your surveys</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-6 md:grid-cols-2">
                                <div>
                                    <h4 className="font-semibold mb-3">Top Performing Surveys</h4>
                                    <div className="space-y-3">
                                        {surveys
                                            .sort((a, b) => b.completion_rate - a.completion_rate)
                                            .slice(0, 3)
                                            .map((survey, index) => (
                                                <div key={survey.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-sm font-semibold text-blue-600">
                                                            {index + 1}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium">{survey.title}</p>
                                                            <p className="text-sm text-slate-600">{survey.responses} responses</p>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="font-semibold text-green-600">{survey.completion_rate}%</div>
                                                        <div className="text-sm text-slate-600">completion</div>
                                                    </div>
                                                </div>
                                            ))
                                        }
                                    </div>
                                </div>
                                
                                <div>
                                    <h4 className="font-semibold mb-3">Response Trends</h4>
                                    <div className="space-y-3">
                                        <div className="p-3 bg-slate-50 rounded-lg">
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="text-sm font-medium">Program Feedback</span>
                                                <span className="text-sm text-green-600">+15% this month</span>
                                            </div>
                                            <Progress value={75} className="h-2" />
                                        </div>
                                        <div className="p-3 bg-slate-50 rounded-lg">
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="text-sm font-medium">New Member Experience</span>
                                                <span className="text-sm text-green-600">+8% this month</span>
                                            </div>
                                            <Progress value={60} className="h-2" />
                                        </div>
                                        <div className="p-3 bg-slate-50 rounded-lg">
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="text-sm font-medium">Ministry Effectiveness</span>
                                                <span className="text-sm text-slate-600">Draft</span>
                                            </div>
                                            <Progress value={0} className="h-2" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}