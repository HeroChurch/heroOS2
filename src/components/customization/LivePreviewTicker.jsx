import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function LivePreviewTicker({ announcements }) {
    const [enabledAnnouncements, setEnabledAnnouncements] = useState([]);

    useEffect(() => {
        setEnabledAnnouncements(announcements.filter(a => a.is_enabled));
    }, [announcements]);

    if (enabledAnnouncements.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Live Preview</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="rounded-lg border bg-slate-50 p-8 text-center text-slate-500">
                        <p>Enable an announcement to see the live preview.</p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    const firstAnn = enabledAnnouncements[0];
    const barStyle = {
        backgroundColor: firstAnn.background_color || '#3B82F6',
        color: firstAnn.text_color || '#FFFFFF',
    };
    const btnStyle = {
        backgroundColor: firstAnn.text_color || '#FFFFFF',
        color: firstAnn.background_color || '#3B82F6',
    };

    const itemsHTML = enabledAnnouncements.map((ann, index) => (
        <div key={index} className="heroos-ticker-item-preview">
            <span>{ann.message || 'Your announcement text...'}</span>
            {ann.link_text && ann.link_url && (
                <span style={btnStyle} className="heroos-announcement-btn-preview">
                    {ann.link_text}
                </span>
            )}
        </div>
    ));

    // Duplicate for smooth animation
    const duplicatedItems = itemsHTML.length > 0 ? [...itemsHTML, ...itemsHTML, ...itemsHTML] : [];

    return (
        <div>
            <style>
                {`
                @keyframes ticker-preview {
                  0% { transform: translateX(100%); }
                  100% { transform: translateX(-100%); }
                }
                .heroos-announcement-bar-preview {
                  padding: 12px 0;
                  overflow: hidden;
                  width: 100%;
                  box-sizing: border-box;
                  border-radius: 0.5rem;
                }
                .heroos-ticker-wrap-preview {
                  width: 100%;
                  overflow: hidden;
                  display: flex;
                  align-items: center;
                }
                .heroos-ticker-move-preview {
                  display: flex;
                  align-items: center;
                  white-space: nowrap;
                  animation: ticker-preview 30s linear infinite;
                }
                .heroos-ticker-item-preview {
                  margin: 0 40px;
                  display: inline-flex;
                  align-items: center;
                  gap: 15px;
                  font-size: 14px;
                }
                .heroos-announcement-btn-preview {
                  padding: 5px 12px;
                  border-radius: 5px;
                  text-decoration: none;
                  font-weight: bold;
                  font-size: 0.9em;
                  white-space: nowrap;
                }
                .heroos-ticker-wrap-preview:hover .heroos-ticker-move-preview {
                  animation-play-state: paused;
                }
                `}
            </style>
            <Card>
                <CardHeader>
                    <CardTitle>Live Preview</CardTitle>
                </CardHeader>
                <CardContent>
                    <div style={barStyle} className="heroos-announcement-bar-preview">
                        <div className="heroos-ticker-wrap-preview">
                            <div className="heroos-ticker-move-preview">
                                {duplicatedItems}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}