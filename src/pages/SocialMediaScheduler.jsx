
import React, { useState, useEffect, useCallback } from 'react';
import { SocialMediaPost, SocialMediaAccount, SocialMediaTemplate, User, Client } from '@/api/entities';
import { SocialMediaBlackoutDate } from '@/api/entities'; // New Import
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Loader2, Plus, BookOpen, LayoutList, Calendar } from 'lucide-react'; // New Icons
import SocialMediaCalendar from '../components/social/SocialMediaCalendar';
import SocialMediaPostForm from '../components/social/SocialMediaPostForm';
import AccountConnectionManager from '../components/social/AccountConnectionManager';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'; // New Imports

const TemplateBrowser = ({ templates, onSelect }) => (
    <DialogContent className="max-w-3xl">
        <DialogHeader>
            <DialogTitle>Use a Template</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[70vh] overflow-y-auto p-1">
            {templates.map(template => (
                <Card key={template.id} className="cursor-pointer hover:border-blue-600" onClick={() => onSelect(template)}>
                    <CardHeader>
                        <CardTitle className="text-base">{template.name}</CardTitle>
                        <CardDescription>{template.category}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-xs text-muted-foreground line-clamp-3">{template.content_template}</p>
                    </CardContent>
                </Card>
            ))}
        </div>
    </DialogContent>
);

export default function SocialMediaScheduler() { // Renamed from SocialMediaSchedulerPage
    const [posts, setPosts] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [templates, setTemplates] = useState([]);
    const [blackoutDates, setBlackoutDates] = useState([]); // New state
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showPostForm, setShowPostForm] = useState(false); // Renamed from isFormOpen
    const [editingPost, setEditingPost] = useState(null); // Renamed from selectedPost
    const [isTemplateBrowserOpen, setIsTemplateBrowserOpen] = useState(false); // Kept from original

    const loadData = useCallback(async () => { // Wrapped in useCallback
        setIsLoading(true);
        try {
            // Use demo data without authentication requirements
            const demoClient = {
                id: 'demo-client',
                name: 'Demo Church Community',
                church_name: 'Demo Church Community'
            };
            setClient(demoClient);

            // Set demo posts
            const demoPosts = [
                { 
                    id: 'post1', 
                    content: 'Join us this Sunday for worship at 10 AM! Come as you are and experience God\'s love.', 
                    platform: 'facebook', 
                    scheduled_time: new Date(Date.now() + 86400000).toISOString(), 
                    status: 'scheduled',
                    social_media_account_id: 'acc1'
                },
                { 
                    id: 'post2', 
                    content: 'Prayer meeting tonight at 7 PM in the fellowship hall. All are welcome!', 
                    platform: 'instagram', 
                    scheduled_time: new Date(Date.now() + 3600000).toISOString(), 
                    status: 'scheduled',
                    social_media_account_id: 'acc2'
                }
            ];
            setPosts(demoPosts);

            // Set demo accounts
            const demoAccounts = [
                { id: 'acc1', platform: 'facebook', account_name: 'Demo Church Facebook', is_connected: true, is_active: true },
                { id: 'acc2', platform: 'instagram', account_name: 'Demo Church Instagram', is_connected: true, is_active: true }
            ];
            setAccounts(demoAccounts);

            // Set demo templates
            const demoTemplates = [
                { 
                    id: 'temp1', 
                    name: 'Sunday Service', 
                    content_template: 'Join us this Sunday at {time} for {service_type}!', 
                    category: 'worship',
                    is_active: true
                },
                { 
                    id: 'temp2', 
                    name: 'Prayer Request', 
                    content_template: 'Submit your prayer requests at {link}', 
                    category: 'prayer',
                    is_active: true
                }
            ];
            setTemplates(demoTemplates);

            // Set empty blackout dates
            setBlackoutDates([]);

        } catch (error) {
            console.error("Error loading social media data:", error);
            // Set empty data on error
            setPosts([]);
            setAccounts([]);
            setTemplates([]);
            setBlackoutDates([]);
            setClient(null);
        } finally {
            setIsLoading(false);
        }
    }, []); // Empty dependency array for useCallback

    useEffect(() => {
        loadData();
    }, [loadData]); // Added loadData to dependency array for useEffect

    const handleFormSave = () => {
        setShowPostForm(false); // Changed
        setEditingPost(null); // Changed
        loadData();
    };

    const handleEditPost = (post) => { // Renamed from handleSelectPost
        setEditingPost(post); // Changed
        setShowPostForm(true); // Changed
    };

    const handleSelectTemplate = (template) => {
        setEditingPost({ // Changed to editingPost
            content: template.content_template,
            hashtags: template.hashtags || [],
            // You might want to add other template fields like media_assets here if applicable
        });
        setIsTemplateBrowserOpen(false);
        setShowPostForm(true); // Changed
    };

    return (
        <div className="p-6 max-w-7xl mx-auto"> {/* Updated main div styling */}
            <div className="flex justify-between items-center mb-6"> {/* Added mb-6 */}
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Social Media Manager</h1>
                    <p className="text-slate-600 mt-1">Plan, schedule, and automate your church's social media presence.</p>
                </div>
                <div className="flex gap-2">
                    <Dialog open={isTemplateBrowserOpen} onOpenChange={setIsTemplateBrowserOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="gap-2"><BookOpen className="w-4 h-4"/> Use Template</Button>
                        </DialogTrigger>
                        <TemplateBrowser templates={templates} onSelect={handleSelectTemplate} />
                    </Dialog>
                    <Button onClick={() => { setEditingPost(null); setShowPostForm(true); }}><Plus className="w-4 h-4 mr-2"/> Create Post</Button> {/* Updated new post button logic */}
                </div>
            </div>

            {/* Account connection manager can stay here or be moved based on desired layout */}
            <div className="mb-6"> {/* Added margin for spacing */}
                <AccountConnectionManager accounts={accounts} onUpdate={loadData} />
            </div>

            <Tabs defaultValue="calendar" className="w-full"> {/* New Tabs component */}
                <TabsList>
                    <TabsTrigger value="calendar"><Calendar className="w-4 h-4 mr-2"/>Calendar View</TabsTrigger>
                    <TabsTrigger value="list"><LayoutList className="w-4 h-4 mr-2"/>List View</TabsTrigger>
                </TabsList>
                <TabsContent value="calendar" className="mt-4">
                     {isLoading ? (
                         <div className="h-full flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin mx-auto" /></div>
                     ) : (
                        <SocialMediaCalendar
                            posts={posts}
                            blackoutDates={blackoutDates} // New prop
                            onPostSelect={handleEditPost} // Renamed prop
                            onDateSelect={(date) => { // Renamed prop and updated logic
                                setEditingPost({ scheduled_time: date });
                                setShowPostForm(true);
                            }}
                            onAddBlackout={loadData} // New prop
                            client={client} // New prop
                        />
                    )}
                </TabsContent>
                <TabsContent value="list" className="mt-4">
                     <div className="space-y-4">
                        {isLoading ? (
                            <div className="h-32 flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin mx-auto" /></div>
                        ) : posts.length === 0 ? (
                            <p className="text-center text-muted-foreground mt-8">No posts scheduled. Create one!</p>
                        ) : (
                            posts.map(post => (
                                <Card key={post.id} className="p-4 flex items-center justify-between">
                                    <div>
                                        <h3 className="font-semibold text-lg">{post.content ? `${post.content.substring(0, 100)}${post.content.length > 100 ? '...' : ''}` : 'No content'}</h3>
                                        <p className="text-sm text-muted-foreground">
                                            {post.scheduled_time ? new Date(post.scheduled_time).toLocaleString() : 'Not scheduled'}
                                            {post.social_media_account_id && ` on ${accounts.find(acc => acc.id === post.social_media_account_id)?.platform || 'Unknown Platform'}`}
                                        </p>
                                    </div>
                                    <Button variant="outline" onClick={() => handleEditPost(post)}>Edit</Button>
                                </Card>
                            ))
                        )}
                     </div>
                </TabsContent>
            </Tabs>

            <Dialog open={showPostForm} onOpenChange={setShowPostForm}> {/* Changed to showPostForm */}
                <DialogContent className="max-w-2xl">
                     <DialogHeader>
                        <DialogTitle>{editingPost?.id ? 'Edit Post' : 'Create New Post'}</DialogTitle> {/* Changed to editingPost */}
                    </DialogHeader>
                    <SocialMediaPostForm
                        post={editingPost} // Changed to editingPost
                        accounts={accounts}
                        client={client}
                        onSave={handleFormSave}
                        onCancel={() => {
                            setShowPostForm(false); // Changed
                            setEditingPost(null); // Changed
                        }}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
}
