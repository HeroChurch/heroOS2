import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Calendar, UserPlus, Heart } from 'lucide-react';

export default function WidgetPreview({ config }) {
    // This is a static preview and does not need to be functional.
    // It uses the config prop to style itself.

    return (
        <Card className="w-full max-w-sm mx-auto shadow-lg">
             {config.video_url && (
                <div className="aspect-video bg-black rounded-t-lg flex items-center justify-center">
                   <p className="text-white text-sm">Video Preview</p>
                </div>
            )}
            <CardHeader className="text-center" style={{ backgroundColor: config.primary_color, color: 'white' }}>
                 {config.logo_url && <img src={config.logo_url} alt="Logo" className="h-12 mx-auto mb-2 object-contain" />}
                <CardTitle>{config.title || 'Plan Your Visit'}</CardTitle>
                <CardDescription className="text-white/80">{config.description || "We'd love to have you visit us!"}</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
                {/* Render blocks based on config */}
                {(config.blocks || []).map(block => (
                    <div key={block.id}>
                        {block.type === 'text' && <p className="text-sm text-center" style={{color: block.color || 'inherit'}}>{block.content || "Placeholder text block."}</p>}
                        {block.type === 'divider' && <hr />}
                    </div>
                ))}

                {/* Example of what the form might look like */}
                <div className="space-y-2">
                    <p className="text-sm font-medium text-center text-slate-600">Let us know you're coming!</p>
                    <div className="p-3 bg-slate-100 rounded-md text-slate-400 text-sm">Full Name</div>
                    <div className="p-3 bg-slate-100 rounded-md text-slate-400 text-sm">Email Address</div>
                     <div className="p-3 bg-slate-100 rounded-md text-slate-400 text-sm">Select a Service...</div>
                </div>

                <Button className="w-full" style={{ backgroundColor: config.accent_color }}>
                    {config.button_text || 'Schedule Visit'}
                </Button>
            </CardContent>
        </Card>
    );
}