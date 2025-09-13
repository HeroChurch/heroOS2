import React, { useState, useEffect } from 'react';
import { BioLinkPage, BioLink } from '@/api/entities';
import { Skeleton } from '@/components/ui/skeleton';
import { Facebook, Instagram, Twitter, Youtube, MessageSquare } from 'lucide-react';
import { createPageUrl } from '@/utils';

// Helper component for social media icons
const SocialIcon = ({ platform, className }) => {
  switch (platform) {
    case 'facebook': return <Facebook className={className} />;
    case 'instagram': return <Instagram className={className} />;
    case 'twitter': return <Twitter className={className} />;
    case 'youtube': return <Youtube className={className} />;
    case 'tiktok': return <MessageSquare className={className} />;
    default: return null;
  }
};

// Helper to parse video URLs
const parseVideoUrl = (url) => {
    if (!url) return null;
    const youtubeRegex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/;
    const vimeoRegex = /(?:https?:\/\/)?(?:www\.)?vimeo\.com\/(?:video\/)?(\d+)/;
    
    const youtubeMatch = url.match(youtubeRegex);
    if (youtubeMatch && youtubeMatch[1]) {
      return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
    }

    const vimeoMatch = url.match(vimeoRegex);
    if (vimeoMatch && vimeoMatch[1]) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    }
    return null;
};

const ARButton = ({ glbUrl, usdzUrl }) => {
    if (!glbUrl || !usdzUrl) return null;
    return (
        <a href={usdzUrl} rel="ar" className="ar-button mt-2 inline-block px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">
            View in your space
        </a>
    )
}

export default function PublicBioLink() {
    const [page, setPage] = useState(null);
    const [links, setLinks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchPageData = async () => {
            try {
                const params = new URLSearchParams(window.location.search);
                const slug = params.get('slug');
                if (!slug) {
                    setError("No page specified.");
                    setIsLoading(false);
                    return;
                }

                const pages = await BioLinkPage.filter({ slug });
                if (pages.length === 0) {
                    setError("Page not found.");
                    setIsLoading(false);
                    return;
                }

                const bioLinkPage = pages[0];
                setPage(bioLinkPage);

                const pageLinks = await BioLink.filter({ bio_link_page_id: bioLinkPage.id }, 'order');
                setLinks(pageLinks);
            } catch (err) {
                setError("Failed to load page data.");
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchPageData();
    }, []);

    const handleLinkClick = async (link) => {
        if(link.type === 'link') {
            await BioLink.update(link.id, { click_count: (link.click_count || 0) + 1 });
        }
    };

    if (isLoading) {
        return (
            <div className="w-full h-screen flex items-center justify-center">
                <Skeleton className="w-full max-w-sm h-[80%]" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full h-screen flex items-center justify-center text-center">
                <h1 className="text-2xl font-bold text-red-600">{error}</h1>
            </div>
        );
    }

    const theme = page.theme_settings || {};
    const cornerRadiusClass = {
        'none': 'rounded-none',
        'md': 'rounded-md',
        'full': 'rounded-full'
    }[theme.button_corner_radius] || 'rounded-full';

    const backgroundStyle = {};
    if (page.background_type === 'image' && page.background_value) {
        backgroundStyle.backgroundImage = `url(${page.background_value})`;
        backgroundStyle.backgroundSize = 'cover';
        backgroundStyle.backgroundPosition = 'center';
        backgroundStyle.backgroundRepeat = 'no-repeat';
    } else if (page.background_type === 'gradient' && page.background_value) {
        backgroundStyle.background = page.background_value;
    } else {
        backgroundStyle.backgroundColor = page.background_value || '#F3F4F6';
    }

    return (
        <div style={backgroundStyle} className="min-h-screen">
            <main className="max-w-2xl mx-auto p-4 md:p-8">
                <div className="text-center mb-8">
                    {page.profile_picture_url && (
                        <img src={page.profile_picture_url} alt={page.title} className="w-24 h-24 rounded-full object-cover shadow-lg mb-4 mx-auto" />
                    )}
                    <h1 className="text-2xl font-bold" style={{ color: theme.text_color }}>{page.title}</h1>
                    {page.bio && <p className="mt-2" style={{ color: theme.text_color }}>{page.bio}</p>}
                    
                    <div className="flex justify-center gap-5 mt-6">
                        {Object.entries(page.social_links || {}).filter(([, url]) => url).map(([platform, url]) => (
                            <a href={url.startsWith('http') ? url : `https://${url}`} key={platform} target="_blank" rel="noopener noreferrer" style={{ color: theme.text_color }} className="hover:opacity-75 transition-opacity">
                                <SocialIcon platform={platform} className="w-6 h-6" />
                            </a>
                        ))}
                    </div>
                </div>

                <div className="space-y-4">
                    {links.map(block => {
                        if (!block.is_active) return null;
                        
                        switch (block.type) {
                            case 'link':
                                return (
                                    <div key={block.id} className="text-center">
                                        <a 
                                            href={block.url.startsWith('http') ? block.url : `https://${block.url}`} 
                                            target="_blank" 
                                            rel="noopener noreferrer" 
                                            onClick={() => handleLinkClick(block)}
                                            className={`block p-4 text-center font-semibold border transition-transform hover:scale-105 ${cornerRadiusClass}`}
                                            style={{
                                                backgroundColor: theme.button_color,
                                                color: theme.button_text_color,
                                                borderColor: theme.button_color,
                                            }}
                                        >
                                            {block.title}
                                        </a>
                                        {block.ar_glb_url && block.ar_usdz_url && (
                                            <a href={block.ar_usdz_url} rel="ar" className="ar-button mt-2 inline-block px-4 py-1 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">
                                                View in AR
                                            </a>
                                        )}
                                    </div>
                                );
                            case 'image':
                                return block.url && <img key={block.id} src={block.url} alt={block.title || ''} className="w-full rounded-lg" />;
                            case 'video':
                                const embedUrl = parseVideoUrl(block.url);
                                return embedUrl ? (
                                    <div key={block.id} className="rounded-lg overflow-hidden shadow-lg">
                                        <div className="relative w-full" style={{ paddingTop: '56.25%' }}>
                                            <iframe src={embedUrl} title={block.title || 'Embedded Video'} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="absolute top-0 left-0 w-full h-full"></iframe>
                                        </div>
                                        {block.title && <h4 className="font-semibold p-3" style={{color: theme.text_color, backgroundColor: theme.button_color}}>{block.title}</h4>}
                                    </div>
                                ) : null;
                            default:
                                return null;
                        }
                    })}
                </div>
            </main>
        </div>
    );
}