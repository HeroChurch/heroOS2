import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Loader2, Search, BookOpen, Gift, Users, Calendar, Settings, Video, HelpCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

// Import comprehensive help articles from separate file
import { helpArticles } from '@/data/helpArticles';

export default function HelpCenterPage() {
    const [articles, setArticles] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const loadArticles = async () => {
            setIsLoading(true);
            try {
                // Simulate loading delay for better UX
                await new Promise(resolve => setTimeout(resolve, 800));
                setArticles(helpArticles);
            } catch (error) {
                console.error("Failed to load help articles:", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadArticles();
    }, []);

    const filteredArticles = articles.filter(article => 
        article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const articlesByCategory = filteredArticles.reduce((acc, article) => {
        const category = article.category || 'General';
        if (!acc[category]) {
            acc[category] = [];
        }
        acc[category].push(article);
        return acc;
    }, {});

    const getCategoryIcon = (category) => {
        switch (category) {
            case 'Getting Started': return BookOpen;
            case 'Member Management': return Users;
            case 'Events & Registration': return Calendar;
            case 'Giving & Finance': return Gift;
            case 'Communication Tools': return Search;
            case 'Website Integration': return Settings;
            case 'AI Features': return Video;
            case 'Troubleshooting & FAQ': return HelpCircle;
            default: return BookOpen;
        }
    };

    const getCategoryDescription = (category) => {
        switch (category) {
            case 'Getting Started': return 'Essential guides for new users and initial setup';
            case 'Member Management': return 'Managing your congregation and member database';
            case 'Events & Registration': return 'Creating events and handling registrations';
            case 'Giving & Finance': return 'Donation processing and financial management';
            case 'Communication Tools': return 'Email, SMS, and announcement systems';
            case 'Website Integration': return 'Embed widgets and integrate with your website';
            case 'AI Features': return 'AI-powered content generation and automation';
            case 'Troubleshooting & FAQ': return 'Common issues and frequently asked questions';
            default: return 'General help and information';
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-bold">Help Center</h1>
                <p className="text-slate-500 mt-2">Find guides and tutorials to get the most out of HeroOS.</p>
                <div className="relative mt-4 max-w-lg mx-auto">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input 
                        placeholder="Search for articles..." 
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {searchTerm && (
                <div className="mb-6">
                    <p className="text-slate-600">
                        {filteredArticles.length} article{filteredArticles.length !== 1 ? 's' : ''} found for "{searchTerm}"
                    </p>
                </div>
            )}

            {isLoading ? (
                <div className="flex justify-center items-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin" />
                </div>
            ) : (
                <div className="space-y-8">
                    {Object.entries(articlesByCategory).map(([category, categoryArticles]) => {
                        const IconComponent = getCategoryIcon(category);
                        return (
                            <Card key={category}>
                                <CardHeader>
                                    <div className="flex items-center gap-3">
                                        <IconComponent className="w-6 h-6 text-blue-600" />
                                        <div>
                                            <CardTitle className="text-xl">{category}</CardTitle>
                                            <CardDescription className="mt-1">
                                                {getCategoryDescription(category)}
                                            </CardDescription>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid gap-4">
                                        {categoryArticles.map(article => (
                                            <Link 
                                                key={article.id} 
                                                to={createPageUrl(`HelpArticle?slug=${article.slug}`)} 
                                                className="block p-4 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all duration-200"
                                            >
                                                <div className="flex justify-between items-start gap-4">
                                                    <div className="flex-1">
                                                        <h3 className="font-semibold text-blue-600 hover:text-blue-700 mb-2">
                                                            {article.title}
                                                        </h3>
                                                        <p className="text-sm text-slate-600 line-clamp-2 mb-3">
                                                            {article.content.substring(0, 150)}...
                                                        </p>
                                                        {article.tags && (
                                                            <div className="flex gap-2 flex-wrap">
                                                                {article.tags.slice(0, 3).map(tag => (
                                                                    <Badge key={tag} variant="secondary" className="text-xs">
                                                                        {tag}
                                                                    </Badge>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="text-slate-400">
                                                        <BookOpen className="w-5 h-5" />
                                                    </div>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                    
                    {filteredArticles.length === 0 && !isLoading && (
                        <div className="text-center py-12">
                            <Search className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-slate-900 mb-2">No articles found</h3>
                            <p className="text-slate-500 mb-4">
                                Try different search terms or browse the categories above.
                            </p>
                            <button
                                onClick={() => setSearchTerm('')}
                                className="text-blue-600 hover:text-blue-700 font-medium"
                            >
                                Clear search
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}