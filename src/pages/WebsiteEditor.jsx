import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Save, Eye, Palette, Edit3, Trash2 } from 'lucide-react';
import ComponentEditorList from '../components/editor/ComponentEditorList';


export default function WebsiteEditorPage() {
    const location = useLocation();
    const [pageTitle, setPageTitle] = useState('My Awesome Page');
    const [components, setComponents] = useState([
        { id: '1', type: 'hero', headline: 'Welcome to the Page Builder', subheadline: 'Build beautiful pages with ease.' },
        { id: '2', type: 'features', headline: 'Our Features', items: [{ title: 'Drag & Drop', description: 'Easily reorder components.' }, { title: 'Live Preview', description: 'See your changes instantly.' }] },
        { id: '3', type: 'cta', headline: 'Ready to Get Started?' }
    ]);

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const prefillData = params.get('prefill');
        const eventName = params.get('eventName');
        if (prefillData) {
            try {
                const data = JSON.parse(decodeURIComponent(prefillData));
                setPageTitle(`${eventName} Landing Page`);
                setComponents([
                    { id: '1', type: 'hero', headline: data.hero_headline, subheadline: data.hero_subheadline },
                    { id: '2', type: 'features', headline: data.features_headline, items: data.features },
                    { id: '3', type: 'cta', headline: data.cta_headline }
                ]);
            } catch (e) {
                console.error("Failed to parse prefill data", e);
            }
        }
    }, [location]);

    const updateComponent = (id, field, value) => {
        setComponents(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c));
    };

    const removeComponent = (id) => {
        if (window.confirm("Are you sure you want to delete this component?")) {
            setComponents(prev => prev.filter(c => c.id !== id));
        }
    };

    const renderComponentEditor = (component) => {
        if (!component) return null;

        switch (component.type) {
            case 'hero':
                return (
                    <div className="space-y-2">
                        <Input value={component.headline} onChange={(e) => updateComponent(component.id, 'headline', e.target.value)} placeholder="Headline" />
                        <Textarea value={component.subheadline} onChange={(e) => updateComponent(component.id, 'subheadline', e.target.value)} placeholder="Subheadline" />
                    </div>
                );
            case 'features':
                return (
                     <div className="space-y-2">
                        <Input value={component.headline} onChange={(e) => updateComponent(component.id, 'headline', e.target.value)} placeholder="Features Headline" />
                        {component.items.map((item, index) => (
                           <div key={index} className="pl-4 border-l-2 space-y-1">
                               <Input value={item.title} onChange={e => {
                                   const newItems = [...component.items];
                                   newItems[index].title = e.target.value;
                                   updateComponent(component.id, 'items', newItems);
                               }} placeholder="Feature Title" />
                               <Textarea value={item.description} onChange={e => {
                                   const newItems = [...component.items];
                                   newItems[index].description = e.target.value;
                                   updateComponent(component.id, 'items', newItems);
                               }} placeholder="Feature Description" />
                           </div>
                        ))}
                    </div>
                );
            case 'cta':
                return <Input value={component.headline} onChange={(e) => updateComponent(component.id, 'headline', e.target.value)} placeholder="Call to Action Headline" />;
            default:
                return null;
        }
    };
    
    const renderComponentPreview = (component) => {
        switch(component.type) {
            case 'hero':
                return (
                    <div className="text-center py-20 bg-slate-100">
                        <h1 className="text-5xl font-bold">{component.headline}</h1>
                        <p className="text-xl mt-4 text-slate-600">{component.subheadline}</p>
                    </div>
                );
            case 'features':
                return (
                    <div className="py-16">
                         <h2 className="text-4xl font-bold text-center mb-12">{component.headline}</h2>
                         <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                            {component.items.map((item, index) => (
                               <div key={index}>
                                   <h3 className="text-2xl font-bold">{item.title}</h3>
                                   <p className="mt-2 text-slate-600">{item.description}</p>
                               </div>
                            ))}
                         </div>
                    </div>
                );
            case 'cta':
                return (
                    <div className="text-center py-20 bg-blue-600 text-white">
                        <h2 className="text-4xl font-bold">{component.headline}</h2>
                        <Button variant="secondary" size="lg" className="mt-6">Get Started Now</Button>
                    </div>
                );
            default: return null;
        }
    };

    return (
        <div className="flex h-screen bg-slate-100">
            {/* Editor Panel */}
            <aside className="w-96 bg-white p-4 overflow-y-auto shadow-lg flex flex-col">
                <h2 className="text-xl font-bold mb-4">Page Builder</h2>
                <div className="mb-4">
                     <label className="block text-sm font-medium mb-1">Page Title</label>
                     <Input value={pageTitle} onChange={(e) => setPageTitle(e.target.value)} />
                </div>
                <div className="flex-1">
                    <ComponentEditorList 
                        components={components}
                        setComponents={setComponents}
                        renderComponentEditor={renderComponentEditor}
                        removeComponent={removeComponent}
                    />
                </div>
                <div className="flex gap-2 mt-4">
                    <Button variant="outline" className="flex-1"><Eye className="w-4 h-4 mr-2"/> Preview</Button>
                    <Button className="flex-1"><Save className="w-4 h-4 mr-2"/> Save Page</Button>
                </div>
            </aside>
            {/* Preview Panel */}
            <main className="flex-1 overflow-y-auto bg-white">
                {components.map(component => (
                    <div key={component.id}>
                       {renderComponentPreview(component)}
                    </div>
                ))}
            </main>
        </div>
    );
}