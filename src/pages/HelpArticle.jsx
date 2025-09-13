import React, { useState, useEffect } from 'react';
import { HelpArticle } from '@/api/entities';
import { useLocation } from 'react-router-dom';
import { Loader2, ArrowLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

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
                    const { data: articles } = await HelpArticle.filter({ slug });
                    if (articles.length > 0) {
                        setArticle(articles[0]);
                    }
                } catch (error) {
                    console.error("Failed to load article:", error);
                } finally {
                    setIsLoading(false);
                }
            }
        };
        loadArticle();
    }, [location]);

    if (isLoading) {
        return <div className="flex justify-center items-center h-screen"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }
    
    if (!article) {
        return <div className="text-center py-12">Article not found.</div>;
    }

    return (
        <div className="p-6 max-w-3xl mx-auto">
            <Button asChild variant="ghost" className="mb-4">
                <Link to={createPageUrl('HelpCenter')}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Help Center
                </Link>
            </Button>
            <article className="prose lg:prose-xl">
                <h1>{article.title}</h1>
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
                <ReactMarkdown>{article.content}</ReactMarkdown>
            </article>
        </div>
    );
}