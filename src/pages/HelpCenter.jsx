import React, { useState, useEffect } from 'react';
import { HelpArticle } from '@/api/entities';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Loader2, Search, BookOpen, Gift } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function HelpCenterPage() {
    const [articles, setArticles] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const loadArticles = async () => {
            setIsLoading(true);
            try {
                const articlesData = await HelpArticle.list();
                setArticles(articlesData);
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


    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-bold">Help Center</h1>
                <p className="text-slate-500 mt-2">Find guides and tutorials to get the most out of heroOS.</p>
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

            {isLoading ? (
                <div className="flex justify-center items-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin" />
                </div>
            ) : (
                <div className="space-y-8">
                    {Object.entries(articlesByCategory).map(([category, articles]) => (
                        <Card key={category}>
                            <CardHeader>
                                <CardTitle>{category}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2">
                                    {articles.map(article => (
                                        <li key={article.id}>
                                            <Link to={createPageUrl(`HelpArticle?slug=${article.slug}`)} className="block p-3 rounded-md hover:bg-slate-50">
                                                <h3 className="font-semibold text-blue-600">{article.title}</h3>
                                                <p className="text-sm text-slate-600 line-clamp-2">{article.content.substring(0, 150)}...</p>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}