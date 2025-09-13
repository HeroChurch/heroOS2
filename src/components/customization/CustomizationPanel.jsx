
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { UploadFile } from '@/api/integrations';
import { Ministry, Client } from '@/api/entities';
import {
  Text,
  Type,
  Palette,
  MessageSquare,
  Paintbrush,
  Image as ImageIcon,
  Video,
  Clock,
  Plus,
  Trash2,
  Upload,
  MapPin,
  ChevronsRightLeft, // Added for widget type
  Move, // Added for position
  X, // Added for remove button
  LifeBuoy, // Added for support widget
  GripVertical // Added for drag handle
} from 'lucide-react';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, SortableContext, useSortable, verticalListSortingStrategy } from '@hello-pangea/dnd';

import ColorPicker from './ColorPicker';
import AvailableServiceManager from './AvailableServiceManager';
import SupportWidget from '../support/SupportWidget'; // New import

// Component for editing individual content blocks
const BlockEditor = ({ block, onUpdate, onRemove }) => {
    if (block.type === 'text') {
        return (
            <div className="p-3 border rounded-lg bg-white space-y-2">
                 <div className="flex justify-between items-center">
                    <Label className="font-semibold">Text Block</Label>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onRemove}><Trash2 className="w-4 h-4 text-red-500"/></Button>
                 </div>
                <Textarea
                    value={block.content || ''}
                    onChange={(e) => onUpdate({ ...block, content: e.target.value })}
                    placeholder="Enter your text content here..."
                />
                <div className="flex items-center gap-2">
                    <Label className="text-xs">Color:</Label>
                     <ColorPicker color={block.color || '#000000'} onChange={(color) => onUpdate({ ...block, color })} />
                </div>
            </div>
        );
    }
     if (block.type === 'divider') {
        return (
            <div className="p-3 border rounded-lg bg-white">
                 <div className="flex justify-between items-center">
                    <Label className="font-semibold">Divider</Label>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onRemove}><Trash2 className="w-4 h-4 text-red-500"/></Button>
                 </div>
                 <hr className="my-2 border-t border-gray-300" />
            </div>
        );
    }
    return null;
};

// Component for sortable content blocks using DND
const SortableBlock = ({ block, onUpdate, onRemove }) => {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: block.id });
    const style = {
        transform: transform ? `translate3d(0, ${transform.y}px, 0)` : undefined,
        transition,
    };

    return (
        <div ref={setNodeRef} style={style} className="flex items-center gap-2">
             <span {...attributes} {...listeners} className="cursor-grab text-slate-400 hover:text-slate-600 active:text-slate-800"><GripVertical /></span>
            <div className="flex-grow">
                <BlockEditor block={block} onUpdate={onUpdate} onRemove={onRemove} />
            </div>
        </div>
    );
}

export default function CustomizationPanel({ config, onConfigChange, onSave, client }) {
  // isUploading state remains local for the logo upload
  const [isUploading, setIsUploading] = useState(false);

  // DND sensors for sorting blocks
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor));

  // --- Block Management Functions ---
  const handleBlockChange = (updatedBlock) => {
      onConfigChange('blocks', (config.blocks || []).map(b => b.id === updatedBlock.id ? updatedBlock : b));
  };

  const handleAddBlock = (type) => {
      const newBlock = { id: `block_${Date.now()}`, type };
      onConfigChange('blocks', [...(config.blocks || []), newBlock]);
  };

  const handleRemoveBlock = (id) => {
      onConfigChange('blocks', (config.blocks || []).filter(b => b.id !== id));
  };

  const handleDragEnd = (event) => {
      const { active, over } = event;
      if (active.id !== over.id) {
          const oldIndex = (config.blocks || []).findIndex(b => b.id === active.id);
          const newIndex = (config.blocks || []).findIndex(b => b.id === over.id);
          const newBlocks = [...(config.blocks || [])];
          const [movedItem] = newBlocks.splice(oldIndex, 1);
          newBlocks.splice(newIndex, 0, movedItem);
          onConfigChange('blocks', newBlocks);
      }
  };

  // --- File Upload Function ---
  const handleLogoUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      setIsUploading(true);
      try {
        const { file_url } = await UploadFile({ file });
        onConfigChange('logo_url', file_url);
      } catch (error) {
        console.error('Upload failed:', error);
      } finally {
        setIsUploading(false);
      }
    }
  };

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm sticky top-6">
      <CardHeader className="border-b border-slate-200/60 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-purple-600" />
            Customize Your Widget
          </CardTitle>
          <p className="text-sm text-slate-600 mt-1">
            Personalize the look and feel to match your church's brand
          </p>
        </div>
        <SupportWidget
          size="sm"
          trigger={
            <Button variant="outline" size="sm" className="gap-2">
              <LifeBuoy className="w-3 h-3" />
              Need Help?
            </Button>
          }
        />
      </CardHeader>
      <CardContent className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto"> {/* Adjusted max-height */}
        <Accordion type="single" collapsible defaultValue="widget-type" className="w-full">
            {/* Widget Type Section */}
            <AccordionItem value="widget-type">
                <AccordionTrigger>
                    <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                        <ChevronsRightLeft className="w-4 h-4" /> Widget Type
                    </h3>
                </AccordionTrigger>
                <AccordionContent className="pt-4 space-y-4">
                    <RadioGroup
                        value={config.widget_type || 'inline'}
                        onValueChange={(value) => onConfigChange('widget_type', value)}
                        className="grid grid-cols-2 gap-4"
                    >
                        <Label className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary">
                            <RadioGroupItem value="inline" className="sr-only" />
                            Inline Embed
                            <span className="font-normal text-xs text-slate-500 mt-1">Embeds directly on your page</span>
                        </Label>
                        <Label className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary">
                            <RadioGroupItem value="popup" className="sr-only" />
                            Popup Trigger
                            <span className="font-normal text-xs text-slate-500 mt-1">Opens from your own button</span>
                        </Label>
                    </RadioGroup>
                    {config.widget_type === 'popup' && (
                        <div className="space-y-2">
                            <Label htmlFor="button_position" className="flex items-center gap-2">
                                <Move className="w-4 h-4" /> Button Position
                            </Label>
                            <Select
                                value={config.button_position || 'bottom-right'}
                                onValueChange={(value) => onConfigChange('button_position', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select position..." />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="bottom-right">Bottom Right</SelectItem>
                                    <SelectItem value="bottom-left">Bottom Left</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                </AccordionContent>
            </AccordionItem>

            {/* Basic Text Content & Branding */}
            <AccordionItem value="content">
                <AccordionTrigger>
                    <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                        <Type className="w-4 h-4" /> Basic Content & Branding
                    </h3>
                </AccordionTrigger>
                <AccordionContent className="pt-4 space-y-4">
                    {/* Basic Text Content */}
                    <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input id="title" value={config.title || ''} onChange={(e) => onConfigChange('title', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" value={config.description || ''} onChange={(e) => onConfigChange('description', e.target.value)} rows={2} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="button_text">Button Text</Label>
                        <Input id="button_text" value={config.button_text || ''} onChange={(e) => onConfigChange('button_text', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="success_message">Success Message</Label>
                        <Textarea id="success_message" value={config.success_message || ''} onChange={(e) => onConfigChange('success_message', e.target.value)} rows={2} />
                    </div>

                    {/* Branding */}
                    <div className="space-y-2">
                        <Label htmlFor="logo" className="flex items-center gap-2">
                            <ImageIcon className="w-4 h-4" /> Logo
                        </Label>
                        <div className="flex items-center gap-2">
                            <input
                                id="logo"
                                type="file"
                                accept="image/*"
                                onChange={handleLogoUpload}
                                className="hidden"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => document.getElementById('logo').click()}
                                disabled={isUploading}
                                className="gap-2"
                            >
                                <Upload className="w-4 h-4" />
                                {isUploading ? 'Uploading...' : 'Upload Logo'}
                            </Button>
                            {config.logo_url && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onConfigChange('logo_url', '')}
                                    className="text-red-600 hover:text-red-700"
                                >
                                    Remove
                                </Button>
                            )}
                        </div>
                        {config.logo_url && (
                            <div className="mt-2">
                                <img src={config.logo_url} alt="Logo preview" className="h-12 object-contain bg-slate-50 p-2 rounded border" />
                            </div>
                        )}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="video_url" className="flex items-center gap-2">
                            <Video className="w-4 h-4" /> Video URL
                        </Label>
                        <div className="relative flex items-center">
                            <Input
                                id="video_url"
                                placeholder="YouTube or Vimeo URL"
                                value={config.video_url || ''}
                                onChange={(e) => onConfigChange('video_url', e.target.value)}
                                className={config.video_url ? 'pr-10' : ''}
                            />
                            {config.video_url && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => onConfigChange('video_url', '')}
                                    className="absolute right-0 h-10 w-10 text-slate-500 hover:text-slate-800"
                                >
                                    <X className="w-4 h-4" />
                                </Button>
                            )}
                        </div>
                    </div>
                </AccordionContent>
            </AccordionItem>

            {/* Content Blocks Section */}
            <AccordionItem value="blocks">
                <AccordionTrigger>
                    <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                        <Text className="w-4 h-4" /> Custom Content Blocks
                    </h3>
                </AccordionTrigger>
                <AccordionContent className="pt-4 space-y-4">
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                        <SortableContext items={(config.blocks || []).map(b => b.id)} strategy={verticalListSortingStrategy}>
                            {(config.blocks || []).map(block => (
                                <SortableBlock
                                    key={block.id}
                                    block={block}
                                    onUpdate={handleBlockChange}
                                    onRemove={() => handleRemoveBlock(block.id)}
                                />
                            ))}
                        </SortableContext>
                    </DndContext>
                     <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleAddBlock('text')}>Add Text Block</Button>
                        <Button variant="outline" size="sm" onClick={() => handleAddBlock('divider')}>Add Divider</Button>
                    </div>
                </AccordionContent>
            </AccordionItem>

            {/* Colors Section */}
            <AccordionItem value="appearance">
                <AccordionTrigger>
                    <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                        <Paintbrush className="w-4 h-4" /> Colors
                    </h3>
                </AccordionTrigger>
                <AccordionContent className="pt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Primary Color</Label>
                            <ColorPicker color={config.primary_color || '#3B82F6'} onChange={(color) => onConfigChange('primary_color', color)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Accent Color</Label>
                            <ColorPicker color={config.accent_color || '#10B981'} onChange={(color) => onConfigChange('accent_color', color)} />
                        </div>
                    </div>
                </AccordionContent>
            </AccordionItem>

            {/* Available Services and Campuses Section */}
            <AccordionItem value="services">
                <AccordionTrigger>
                    <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                        <Clock className="w-4 h-4" /> Service Times & Campuses
                    </h3>
                </AccordionTrigger>
                <AccordionContent className="pt-4">
                    <AvailableServiceManager client={client} onUpdate={onSave} />
                </AccordionContent>
            </AccordionItem>
        </Accordion>
      </CardContent>
      <CardFooter className="p-6 border-t border-slate-200/60">
        <Button onClick={onSave} className="w-full bg-gradient-to-r from-blue-600 to-teal-600">
          Save Changes
        </Button>
      </CardFooter>
    </Card>
  );
}
