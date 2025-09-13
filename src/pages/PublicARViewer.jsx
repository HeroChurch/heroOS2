
import React, { useState, useEffect } from 'react';
import { ARExperience } from '@/api/entities';
import { Loader2, Box } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PublicARViewerPage() {
    const [experience, setExperience] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const id = params.get('id');
        if (id) {
            const loadExperience = async () => {
                try {
                    const expData = await ARExperience.get(id);
                    setExperience(expData);
                } catch (err) {
                    setError("Could not find the requested AR experience.");
                    console.error(err);
                } finally {
                    setIsLoading(false);
                }
            };
            loadExperience();
        } else {
            setError("No AR Experience ID provided.");
            setIsLoading(false);
        }
    }, []);

    // Dynamically load the model-viewer script
    useEffect(() => {
        const script = document.createElement('script');
        script.type = 'module';
        script.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js';
        document.head.appendChild(script);
        return () => {
            document.head.removeChild(script);
        };
    }, []);
    
    if (isLoading) {
        return <div className="w-full h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }
    
    if (error) {
        return <div className="w-full h-screen flex items-center justify-center text-red-500">{error}</div>;
    }

    return (
        <div className="w-full h-screen relative">
            <model-viewer
                src={experience.glb_asset_url}
                ios-src={experience.usdz_asset_url}
                alt={experience.name}
                ar
                ar-modes="webxr scene-viewer quick-look"
                camera-controls
                poster={experience.thumbnail_url}
                shadow-intensity="1"
                style={{ width: '100%', height: '100%', '--poster-color': '#f1f5f9' }}
            >
                <Button slot="ar-button" className="absolute bottom-4 left-1/2 -translate-x-1/2 gap-2">
                    <Box className="w-5 h-5" />
                    View in your space
                </Button>
            </model-viewer>
        </div>
    );
}
