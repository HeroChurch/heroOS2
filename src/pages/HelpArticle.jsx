import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Loader2, ArrowLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { helpArticles } from '@/data/helpArticles';

export default function HelpArticlePage() {
    const [article, setArticle] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const location = useLocation();

    useEffect(() => {
        const loadArticle = async () => {
            const params = new URLSearchParams(location.search);
            const slug = params.get('slug');
            
            if (slug) {
                setIsLoading(true);
                try {
                    // Simulate loading delay for better UX
                    await new Promise(resolve => setTimeout(resolve, 600));
                    
                    // Find article by slug in demo data
                    const foundArticle = helpArticles.find(article => article.slug === slug);
                    if (foundArticle) {
                        setArticle(foundArticle);
                    }
                } catch (error) {
                    console.error("Failed to load article:", error);
                } finally {
                    setIsLoading(false);
                }
            } else {
                setIsLoading(false);
            }
        };
        
        loadArticle();
    }, [location]);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                    <p className="text-slate-600">Loading article...</p>
                </div>
            </div>
        );
    }
    
    if (!article) {
        return (
            <div className="p-6 max-w-3xl mx-auto">
                <Button asChild variant="ghost" className="mb-4">
                    <Link to={createPageUrl('HelpCenter')}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Help Center
                    </Link>
                </Button>
                <div className="text-center py-12">
                    <h1 className="text-2xl font-bold text-slate-900 mb-2">Article not found</h1>
                    <p className="text-slate-600 mb-6">
                        The article you're looking for doesn't exist or may have been moved.
                    </p>
                    <Button asChild>
                        <Link to={createPageUrl('HelpCenter')}>
                            Browse Help Center
                        </Link>
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-3xl mx-auto">
            <Button asChild variant="ghost" className="mb-6">
                <Link to={createPageUrl('HelpCenter')}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Help Center
                </Link>
            </Button>
            
            <article className="prose lg:prose-xl max-w-none">
                <div className="mb-6">
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                        <span>{article.category}</span>
                        {article.tags && article.tags.length > 0 && (
                            <>
                                <span>•</span>
                                <span>{article.tags.slice(0, 2).join(', ')}</span>
                            </>
                        )}
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-4">{article.title}</h1>
                </div>
                
                {article.video_url && (
                    <div className="aspect-w-16 aspect-h-9 my-6">
                        <iframe 
                            src={article.video_url.replace("watch?v=", "embed/")} 
                            frameBorder="0" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowFullScreen
                            className="w-full h-full rounded-lg shadow-lg"
                        ></iframe>
                    </div>
                )}
                
                <div className="prose-content">
                    <ReactMarkdown
                        components={{
                            // Customize rendering for better styling
                            h1: ({ children }) => <h1 className="text-2xl font-bold mb-4 mt-8 text-slate-900">{children}</h1>,
                            h2: ({ children }) => <h2 className="text-xl font-semibold mb-3 mt-6 text-slate-800">{children}</h2>,
                            h3: ({ children }) => <h3 className="text-lg font-medium mb-2 mt-4 text-slate-700">{children}</h3>,
                            p: ({ children }) => <p className="mb-4 text-slate-600 leading-relaxed">{children}</p>,
                            ul: ({ children }) => <ul className="mb-4 pl-6 space-y-1">{children}</ul>,
                            ol: ({ children }) => <ol className="mb-4 pl-6 space-y-1 list-decimal">{children}</ol>,
                            li: ({ children }) => <li className="text-slate-600">{children}</li>,
                            strong: ({ children }) => <strong className="font-semibold text-slate-900">{children}</strong>,
                            code: ({ children }) => <code className="bg-slate-100 text-slate-800 px-1 py-0.5 rounded text-sm">{children}</code>,
                            blockquote: ({ children }) => (
                                <blockquote className="border-l-4 border-blue-500 bg-blue-50 p-4 my-6 italic">
                                    {children}
                                </blockquote>
                            ),
                        }}
                    >
                        {article.content}
                    </ReactMarkdown>
                </div>
            </article>
            
            {/* Related articles or additional navigation could go here */}
            <div className="mt-12 pt-8 border-t border-slate-200">
                <div className="text-center">
                    <p className="text-slate-600 mb-4">Need more help?</p>
                    <div className="flex gap-4 justify-center flex-wrap">
                        <Button variant="outline" asChild>
                            <Link to={createPageUrl('HelpCenter')}>
                                Browse All Articles
                            </Link>
                        </Button>
                        <Button asChild>
                            <a href="mailto:support@hero.church">
                                Contact Support
                            </a>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}