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
import { toast } from 'sonner';
import { 
    Plus, 
    BarChart3, 
    MessageSquare, 
    Users, 
    Edit, 
    Trash2, 
    Share2, 
    Calendar,
    CheckCircle,
    XCircle,
    Play,
    Pause,
    Copy,
    Target
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function PollsQuizzesPage() {
    const [pollsQuizzes, setPollsQuizzes] = useState([]);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [selectedType, setSelectedType] = useState('poll');
    const [isLoading, setIsLoading] = useState(true);

    // Demo data
    useEffect(() => {
        const loadData = async () => {
            try {
                // Simulate API loading
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                const demoData = [
                    {
                        id: 'poll_1',
                        title: 'What time should we start Sunday morning service?',
                        type: 'poll',
                        status: 'active',
                        created_date: '2025-01-10',
                        responses: 47,
                        questions: [
                            {
                                question: 'What time should we start Sunday morning service?',
                                type: 'multiple_choice',
                                options: ['8:30 AM', '9:00 AM', '9:30 AM', '10:00 AM'],
                                results: [8, 15, 18, 6]
                            }
                        ]
                    },
                    {
                        id: 'quiz_1', 
                        title: 'Bible Knowledge Quiz - January',
                        type: 'quiz',
                        status: 'active',
                        created_date: '2025-01-08',
                        responses: 23,
                        questions: [
                            {
                                question: 'Who was the first king of Israel?',
                                type: 'multiple_choice',
                                options: ['David', 'Saul', 'Solomon', 'Samuel'],
                                correct_answer: 1,
                                results: [3, 18, 1, 1]
                            },
                            {
                                question: 'How many disciples did Jesus have?',
                                type: 'multiple_choice', 
                                options: ['10', '11', '12', '13'],
                                correct_answer: 2,
                                results: [1, 2, 19, 1]
                            }
                        ]
                    },
                    {
                        id: 'poll_2',
                        title: 'Youth Group Activity Preferences',
                        type: 'poll',
                        status: 'draft',
                        created_date: '2025-01-12',
                        responses: 0,
                        questions: [
                            {
                                question: 'Which activity would you prefer for our next youth event?',
                                type: 'multiple_choice',
                                options: ['Game Night', 'Movie Night', 'Outdoor Adventure', 'Service Project'],
                                results: [0, 0, 0, 0]
                            }
                        ]
                    }
                ];
                
                setPollsQuizzes(demoData);
            } catch (error) {
                console.error('Failed to load polls/quizzes:', error);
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
        setPollsQuizzes(prev => 
            prev.map(item => 
                item.id === id 
                    ? { ...item, status: item.status === 'active' ? 'paused' : 'active' }
                    : item
            )
        );
        toast.success('Status updated successfully');
    };

    const handleDelete = (id) => {
        setPollsQuizzes(prev => prev.filter(item => item.id !== id));
        toast.success('Item deleted successfully');
    };

    const handleShare = (item) => {
        const shareUrl = `${window.location.origin}/poll/${item.id}`;
        navigator.clipboard.writeText(shareUrl);
        toast.success('Share link copied to clipboard');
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

    const calculateAverageScore = (quiz) => {
        if (quiz.type !== 'quiz' || quiz.responses === 0) return null;
        
        const totalQuestions = quiz.questions.length;
        let totalCorrect = 0;
        
        quiz.questions.forEach(question => {
            if (question.results && question.correct_answer !== undefined) {
                totalCorrect += question.results[question.correct_answer] || 0;
            }
        });
        
        const averageScore = (totalCorrect / (quiz.responses * totalQuestions)) * 100;
        return Math.round(averageScore);
    };

    if (isLoading) {
        return (
            <div className="p-6">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="h-48 bg-gray-200 rounded"></div>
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
                    <h1 className="text-3xl font-bold text-slate-900">Polls & Quizzes</h1>
                    <p className="text-slate-600 mt-1">Create interactive polls and quizzes to engage your congregation.</p>
                </div>
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={handleCreateNew}>
                            <Plus className="w-4 h-4 mr-2" />
                            Create New
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Create New Poll or Quiz</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <Card 
                                    className={`cursor-pointer transition-all ${selectedType === 'poll' ? 'ring-2 ring-blue-500' : ''}`}
                                    onClick={() => setSelectedType('poll')}
                                >
                                    <CardContent className="p-4 text-center">
                                        <BarChart3 className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                                        <h3 className="font-semibold">Poll</h3>
                                        <p className="text-sm text-slate-600">Gather opinions from your congregation</p>
                                    </CardContent>
                                </Card>
                                <Card 
                                    className={`cursor-pointer transition-all ${selectedType === 'quiz' ? 'ring-2 ring-blue-500' : ''}`}
                                    onClick={() => setSelectedType('quiz')}
                                >
                                    <CardContent className="p-4 text-center">
                                        <Target className="w-8 h-8 mx-auto mb-2 text-green-600" />
                                        <h3 className="font-semibold">Quiz</h3>
                                        <p className="text-sm text-slate-600">Test knowledge and engagement</p>
                                    </CardContent>
                                </Card>
                            </div>
                            <Button 
                                className="w-full" 
                                onClick={() => {
                                    if (!selectedType) return;
                                    
                                    const newItem = {
                                        id: `${selectedType}_${Date.now()}`,
                                        title: selectedType === 'poll' 
                                            ? 'New Poll - Click to Edit' 
                                            : 'New Quiz - Click to Edit',
                                        type: selectedType,
                                        status: 'draft',
                                        created_date: new Date().toISOString().split('T')[0],
                                        responses: 0,
                                        questions: [{
                                            question: 'Sample question - please edit',
                                            type: 'multiple_choice',
                                            options: ['Option 1', 'Option 2', 'Option 3'],
                                            results: [0, 0, 0]
                                        }]
                                    };
                                    
                                    setPollsQuizzes(prev => [newItem, ...prev]);
                                    toast.success(`${selectedType === 'poll' ? 'Poll' : 'Quiz'} created successfully!`);
                                    setIsCreateDialogOpen(false);
                                    setSelectedType('');
                                }}
                            >
                                Create {selectedType}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <Tabs defaultValue="all" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="all">All ({pollsQuizzes.length})</TabsTrigger>
                    <TabsTrigger value="polls">Polls ({pollsQuizzes.filter(p => p.type === 'poll').length})</TabsTrigger>
                    <TabsTrigger value="quizzes">Quizzes ({pollsQuizzes.filter(p => p.type === 'quiz').length})</TabsTrigger>
                    <TabsTrigger value="analytics">Analytics</TabsTrigger>
                </TabsList>
                
                <TabsContent value="all" className="mt-6">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {pollsQuizzes.map((item) => (
                            <Card key={item.id} className="hover:shadow-lg transition-shadow">
                                <CardHeader className="pb-3">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-2">
                                            {item.type === 'poll' ? (
                                                <BarChart3 className="w-5 h-5 text-blue-600" />
                                            ) : (
                                                <Target className="w-5 h-5 text-green-600" />
                                            )}
                                            <Badge variant="outline" className="text-xs">
                                                {item.type}
                                            </Badge>
                                        </div>
                                        {getStatusBadge(item.status)}
                                    </div>
                                    <CardTitle className="text-lg leading-tight">{item.title}</CardTitle>
                                    <CardDescription>
                                        Created {new Date(item.created_date).toLocaleDateString()}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-blue-600">{item.responses}</div>
                                            <div className="text-sm text-slate-600">Responses</div>
                                        </div>
                                        <div className="text-center">
                                            {item.type === 'quiz' && item.responses > 0 ? (
                                                <>
                                                    <div className="text-2xl font-bold text-green-600">
                                                        {calculateAverageScore(item)}%
                                                    </div>
                                                    <div className="text-sm text-slate-600">Avg Score</div>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="text-2xl font-bold text-purple-600">{item.questions.length}</div>
                                                    <div className="text-sm text-slate-600">Questions</div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" className="flex-1" onClick={() => handleShare(item)}>
                                            <Share2 className="w-4 h-4 mr-1" />
                                            Share
                                        </Button>
                                        <Button 
                                            variant="outline" 
                                            size="sm"
                                            onClick={() => handleStatusToggle(item.id)}
                                        >
                                            {item.status === 'active' ? (
                                                <Pause className="w-4 h-4" />
                                            ) : (
                                                <Play className="w-4 h-4" />
                                            )}
                                        </Button>
                                        <Button 
                                            variant="outline" 
                                            size="sm"
                                            onClick={() => handleDelete(item.id)}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>
                
                <TabsContent value="polls" className="mt-6">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {pollsQuizzes.filter(item => item.type === 'poll').map((item) => (
                            <Card key={item.id} className="hover:shadow-lg transition-shadow">
                                <CardHeader className="pb-3">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-2">
                                            <BarChart3 className="w-5 h-5 text-blue-600" />
                                            <Badge variant="outline" className="text-xs">Poll</Badge>
                                        </div>
                                        {getStatusBadge(item.status)}
                                    </div>
                                    <CardTitle className="text-lg leading-tight">{item.title}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-center mb-4">
                                        <div className="text-3xl font-bold text-blue-600">{item.responses}</div>
                                        <div className="text-sm text-slate-600">Total Responses</div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" className="flex-1" onClick={() => handleShare(item)}>
                                            <Share2 className="w-4 h-4 mr-1" />
                                            Share
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => handleStatusToggle(item.id)}>
                                            {item.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>
                
                <TabsContent value="quizzes" className="mt-6">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {pollsQuizzes.filter(item => item.type === 'quiz').map((item) => (
                            <Card key={item.id} className="hover:shadow-lg transition-shadow">
                                <CardHeader className="pb-3">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-2">
                                            <Target className="w-5 h-5 text-green-600" />
                                            <Badge variant="outline" className="text-xs">Quiz</Badge>
                                        </div>
                                        {getStatusBadge(item.status)}
                                    </div>
                                    <CardTitle className="text-lg leading-tight">{item.title}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-green-600">{item.responses}</div>
                                            <div className="text-sm text-slate-600">Completed</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-blue-600">
                                                {calculateAverageScore(item) || '--'}%
                                            </div>
                                            <div className="text-sm text-slate-600">Avg Score</div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" className="flex-1" onClick={() => handleShare(item)}>
                                            <Share2 className="w-4 h-4 mr-1" />
                                            Share
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => handleStatusToggle(item.id)}>
                                            {item.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>
                
                <TabsContent value="analytics" className="mt-6">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="w-5 h-5" />
                                    Total Responses
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-blue-600">
                                    {pollsQuizzes.reduce((sum, item) => sum + item.responses, 0)}
                                </div>
                                <p className="text-sm text-slate-600 mt-1">Across all polls and quizzes</p>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="w-5 h-5" />
                                    Engagement Rate
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-green-600">73%</div>
                                <p className="text-sm text-slate-600 mt-1">Average completion rate</p>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Target className="w-5 h-5" />
                                    Quiz Average
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-purple-600">82%</div>
                                <p className="text-sm text-slate-600 mt-1">Average quiz score</p>
                            </CardContent>
                        </Card>
                    </div>
                    
                    <div className="grid gap-6 lg:grid-cols-2 mt-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Response Trends</CardTitle>
                                <CardDescription>Daily response activity for the past week</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={[
                                        { date: '2025-01-06', polls: 15, quizzes: 8 },
                                        { date: '2025-01-07', polls: 22, quizzes: 12 },
                                        { date: '2025-01-08', polls: 18, quizzes: 6 },
                                        { date: '2025-01-09', polls: 28, quizzes: 15 },
                                        { date: '2025-01-10', polls: 31, quizzes: 18 },
                                        { date: '2025-01-11', polls: 35, quizzes: 21 },
                                        { date: '2025-01-12', polls: 42, quizzes: 25 }
                                    ]}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} />
                                        <YAxis />
                                        <Tooltip labelFormatter={(value) => new Date(value).toLocaleDateString()} />
                                        <Line type="monotone" dataKey="polls" stroke="#3b82f6" strokeWidth={2} name="Poll Responses" />
                                        <Line type="monotone" dataKey="quizzes" stroke="#10b981" strokeWidth={2} name="Quiz Responses" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle>Response Distribution</CardTitle>
                                <CardDescription>Polls vs Quizzes engagement comparison</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <PieChart>
                                        <Pie
                                            data={[
                                                { name: 'Polls', value: pollsQuizzes.filter(p => p.type === 'poll').reduce((sum, p) => sum + p.responses, 0), fill: '#3b82f6' },
                                                { name: 'Quizzes', value: pollsQuizzes.filter(p => p.type === 'quiz').reduce((sum, p) => sum + p.responses, 0), fill: '#10b981' }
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
                                    </PieChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>
                    
                    <Card className="mt-6">
                        <CardHeader>
                            <CardTitle>Most Popular Questions</CardTitle>
                            <CardDescription>Questions with the highest response rates</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {pollsQuizzes
                                    .filter(item => item.responses > 0)
                                    .sort((a, b) => b.responses - a.responses)
                                    .slice(0, 5)
                                    .map((item, index) => (
                                        <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-sm font-semibold text-blue-600">
                                                    {index + 1}
                                                </div>
                                                <div>
                                                    <p className="font-medium">{item.title}</p>
                                                    <p className="text-sm text-slate-600">{item.type}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-semibold">{item.responses}</div>
                                                <div className="text-sm text-slate-600">responses</div>
                                            </div>
                                        </div>
                                    ))
                                }
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}