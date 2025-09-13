
import React, { useState, useEffect, useCallback } from 'react';
import { Client, User, BioLinkPage, BioLink } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { UploadFile } from '@/api/integrations';
import { Link as LinkIcon, Palette, Settings, Plus, QrCode, Download, Save, Loader2, GripVertical, Trash2, Upload, ExternalLink, Image as ImageIcon, Video as VideoIcon, Globe, Share2, ArrowLeft, Orbit, Facebook, Instagram, Twitter, Youtube, Twitch, Linkedin, MessageSquare, ChevronLeft } from 'lucide-react';
import { Label } from '@/components/ui/label';
import ColorPicker from '../components/customization/ColorPicker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';
import CustomDomainInput from '../components/common/CustomDomainInput';

// Custom TikTok Icon to match lucide-react style
const TiktokIcon = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M21 7.5a4.5 4.5 0 0 1-4.5 4.5H12v6.5a2.5 2.5 0 0 0 5 0V16" />
    <path d="M12 7.5a4.5 4.5 0 0 1-4.5 4.5H3" />
  </svg>
);

const socialIcons = {
    facebook: Facebook,
    instagram: Instagram,
    twitter: Twitter,
    youtube: Youtube,
    twitch: Twitch,
    tiktok: TiktokIcon,
    linkedin: Linkedin,
};

// Helper component for social media icons (now uses the map for consistency)
const SocialIcon = ({ platform, className }) => {
  const IconComponent = socialIcons[platform];
  return IconComponent ? <IconComponent className={className} /> : null;
};

// New SocialLinkInput component
const SocialLinkInput = ({ platform, value, onChange }) => {
  const Icon = socialIcons[platform];
  const placeholderMap = {
    facebook: 'facebook.com/username',
    instagram: 'instagram.com/username',
    twitter: 'twitter.com/username',
    youtube: 'youtube.com/channel/...',
    twitch: 'twitch.tv/username',
    tiktok: 'tiktok.com/@username',
    linkedin: 'linkedin.com/in/username',
  };
  const labelMap = {
    facebook: 'Facebook',
    instagram: 'Instagram',
    twitter: 'Twitter / X',
    youtube: 'YouTube',
    twitch: 'Twitch',
    tiktok: 'TikTok',
    linkedin: 'LinkedIn',
  };

  return (
    <div className="flex items-center gap-2">
      <Label htmlFor={`social-${platform}`} className="text-sm text-slate-500 w-24 capitalize">
        {Icon && <Icon className="inline-block w-4 h-4 mr-1 text-slate-600" />} {labelMap[platform]}
      </Label>
      <Input 
        id={`social-${platform}`}
        placeholder={placeholderMap[platform] || `Enter ${platform} URL`} 
        value={value} 
        onChange={e => onChange(platform, e.target.value)} 
      />
    </div>
  );
};

const BlockEditor = ({ block, onUpdate, onRemove }) => {
  const [localBlock, setLocalBlock] = useState(block);
  const [isUploading, setIsUploading] = useState(false);

  const handleChange = (field, value) => {
    const updatedBlock = { ...localBlock, [field]: value };
    setLocalBlock(updatedBlock);
    onUpdate(updatedBlock);
  };
  
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setIsUploading(true);
      try {
        const { file_url } = await UploadFile({ file });
        handleChange('url', file_url);
      } catch (error) {
        console.error("Image upload failed:", error);
        toast.error("Image upload failed.");
      } finally {
        setIsUploading(false);
      }
    }
  };

  return (
    <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-slate-800 capitalize">{block.type} Block</h4>
        <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" onClick={() => onRemove(block.id)}>
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      <div className="space-y-2">
        {block.type === 'link' && (
          <>
            <Input 
              placeholder="Link Title (e.g., 'Our Website')" 
              value={localBlock.title || ''}
              onChange={(e) => handleChange('title', e.target.value)}
            />
            <Input 
              placeholder="URL (e.g., 'https://...')" 
              value={localBlock.url || ''}
              onChange={(e) => handleChange('url', e.target.value)}
            />
            <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="ar-settings">
                    <AccordionTrigger className="text-sm py-2">
                        <div className="flex items-center gap-2">
                            <Orbit className="w-4 h-4" />
                            Augmented Reality (Optional)
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="pt-2 space-y-2">
                        <p className="text-xs text-slate-500">Add 3D model URLs to allow users to view this item in AR.</p>
                        <div>
                            <Label htmlFor={`ar_glb_url-${block.id}`} className="text-xs font-medium">.glb URL (for Android/Web)</Label>
                            <Input 
                                id={`ar_glb_url-${block.id}`}
                                placeholder="https://.../model.glb" 
                                value={localBlock.ar_glb_url || ''}
                                onChange={(e) => handleChange('ar_glb_url', e.target.value)}
                            />
                        </div>
                        <div>
                            <Label htmlFor={`ar_usdz_url-${block.id}`} className="text-xs font-medium">.usdz URL (for iOS)</Label>
                            <Input 
                                id={`ar_usdz_url-${block.id}`}
                                placeholder="https://.../model.usdz" 
                                value={localBlock.ar_usdz_url || ''}
                                onChange={(e) => handleChange('ar_usdz_url', e.target.value)}
                            />
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
          </>
        )}
        {block.type === 'image' && (
           <>
             <div className="flex items-center gap-2">
                <input type="file" id={`block-img-upload-${block.id}`} className="hidden" onChange={handleImageUpload} accept="image/*" />
                <Button variant="outline" size="sm" onClick={() => document.getElementById(`block-img-upload-${block.id}`).click()} disabled={isUploading}>
                  {isUploading ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Upload Image'}
                </Button>
                 {localBlock.url && <img src={localBlock.url} alt="thumbnail" className="w-10 h-10 object-cover rounded-md border"/>}
              </div>
              <Input
                placeholder="Image Alt Text (for accessibility)"
                value={localBlock.title || ''}
                onChange={(e) => handleChange('title', e.target.value)}
              />
           </>
        )}
        {block.type === 'video' && (
            <>
              <Input
                placeholder="YouTube or Vimeo URL"
                value={localBlock.url || ''}
                onChange={(e) => handleChange('url', e.target.value)}
              />
              <Input
                placeholder="Video Title"
                value={localBlock.title || ''}
                onChange={(e) => handleChange('title', e.target.value)}
              />
               <Textarea
                placeholder="Video description (optional)"
                value={localBlock.description || ''}
                onChange={(e) => handleChange('description', e.target.value)}
              />
            </>
        )}
      </div>
    </div>
  );
};

const LinksEditor = ({ links, onLinksChange }) => {
  const [localLinks, setLocalLinks] = useState(links);

  useEffect(() => {
    setLocalLinks(links);
  }, [links]);

  const handleBlockUpdate = useCallback((updatedBlock) => {
    const newLinks = localLinks.map(b => b.id === updatedBlock.id ? updatedBlock : b);
    setLocalLinks(newLinks);
    onLinksChange(newLinks);
  }, [localLinks, onLinksChange]);

  const addNewBlock = (type) => {
    const newBlock = {
      id: `temp-${Date.now()}`, // Temporary ID
      type: type,
      title: '',
      url: '',
      description: '',
      order: localLinks.length,
      is_active: true
    };
    // Initialize AR specific fields for link type
    if (type === 'link') {
        newBlock.ar_glb_url = '';
        newBlock.ar_usdz_url = '';
    }
    const newLinks = [...localLinks, newBlock];
    setLocalLinks(newLinks);
    onLinksChange(newLinks);
  };

  const removeBlock = useCallback((id) => {
    const newLinks = localLinks.filter(b => b.id !== id);
    setLocalLinks(newLinks);
    onLinksChange(newLinks);
  }, [localLinks, onLinksChange]);
  
  const onDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(localLinks);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    
    const updatedLinks = items.map((block, index) => ({ ...block, order: index }));
    setLocalLinks(updatedLinks);
    onLinksChange(updatedLinks);
  };

  return (
    <div className="space-y-3">
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="blocks">
          {(provided) => (
            <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
              {localLinks.sort((a, b) => a.order - b.order).map((block, index) => (
                <Draggable key={block.id} draggableId={String(block.id)} index={index}>
                  {(provided) => (
                    <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} className="flex items-center gap-2">
                      <GripVertical className="text-slate-400" />
                      <div className="flex-grow">
                        <BlockEditor block={block} onUpdate={handleBlockUpdate} onRemove={removeBlock} />
                      </div>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            Add New Block
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownMenuItem onClick={() => addNewBlock('link')}>
            <LinkIcon className="mr-2 h-4 w-4" />
            <span>Add Link</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => addNewBlock('image')}>
            <ImageIcon className="mr-2 h-4 w-4" />
            <span>Add Image</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => addNewBlock('video')}>
            <VideoIcon className="mr-2 h-4 w-4" />
            <span>Add Video</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

// Renamed from SocialLinksEditor and adjusted props
const SocialLinks = ({ page, handleSocialLinkChange }) => {
  const socialLinks = page.social_links || {};

  const handleChange = (platform, value) => {
    handleSocialLinkChange('social_links', { ...socialLinks, [platform]: value });
  };

  return (
    <div className="space-y-2">
        {Object.keys(socialIcons).map(platform => (
            <SocialLinkInput 
                key={platform}
                platform={platform}
                value={socialLinks?.[platform] || ''}
                onChange={handleChange}
            />
        ))}
    </div>
  );
};

const AppearanceEditor = ({ themeSettings, backgroundType, backgroundValue, onThemeChange, onBackgroundChange }) => {
  const [isUploading, setIsUploading] = useState(false);

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      setIsUploading(true);
      try {
        const { file_url } = await UploadFile({ file });
        onBackgroundChange('image', file_url);
        toast.success("Background image uploaded successfully!");
      } catch (error) {
        console.error('Upload failed:', error);
        toast.error("Background image upload failed.");
      } finally {
        setIsUploading(false);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h4 className="font-medium text-slate-800 mb-2">Background</h4>
        <Select value={backgroundType || 'color'} onValueChange={(type) => onBackgroundChange(type, '')}>
          <SelectTrigger>
            <SelectValue placeholder="Select background type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="color">Solid Color</SelectItem>
            <SelectItem value="gradient">Gradient</SelectItem>
            <SelectItem value="image">Image</SelectItem>
          </SelectContent>
        </Select>

        <div className="mt-2">
          {backgroundType === 'color' && (
            <ColorPicker color={backgroundValue || '#F3F4F6'} onChange={(color) => onBackgroundChange('color', color)} />
          )}
          {backgroundType === 'gradient' && (
            <Input 
              value={backgroundValue || ''} 
              onChange={(e) => onBackgroundChange('gradient', e.target.value)}
              placeholder="e.g., linear-gradient(to right, #... , #...)"
            />
          )}
          {backgroundType === 'image' && (
            <div>
              <div className="mt-2 flex items-center gap-4">
                {backgroundValue ? (
                  <img src={backgroundValue} alt="Background Preview" className="w-24 h-16 object-cover rounded-md border" />
                ) : (
                  <div className="w-24 h-16 rounded-md bg-slate-200 flex items-center justify-center">
                    <ImageIcon className="w-6 h-6 text-slate-500"/>
                  </div>
                )}
                <input type="file" id="bg-upload" className="hidden" onChange={handleImageUpload} accept="image/*" />
                <div className="flex flex-col gap-2">
                  <Button variant="outline" onClick={() => document.getElementById('bg-upload').click()} disabled={isUploading}>
                    {isUploading ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Upload Image'}
                  </Button>
                  {backgroundValue && <Button variant="link" size="sm" className="p-0 h-auto text-red-600" onClick={() => onBackgroundChange('image', '')}>Remove</Button>}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <div>
        <h4 className="font-medium text-slate-800 mb-2">Buttons</h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label>Button Color</Label>
            <ColorPicker color={themeSettings.button_color || '#FFFFFF'} onChange={(color) => onThemeChange('button_color', color)} />
          </div>
          <div className="space-y-1">
            <Label>Button Text Color</Label>
            <ColorPicker color={themeSettings.button_text_color || '#1F2937'} onChange={(color) => onThemeChange('button_text_color', color)} />
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Button Corners</Label>
            <Select value={themeSettings.button_corner_radius || 'full'} onValueChange={(radius) => onThemeChange('button_corner_radius', radius)}>
              <SelectTrigger><SelectValue/></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sharp</SelectItem>
                <SelectItem value="md">Rounded</SelectItem>
                <SelectItem value="full">Pill</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
       <div>
        <h4 className="font-medium text-slate-800 mb-2">Page Text</h4>
        <div className="space-y-1">
            <Label>Text Color</Label>
            <ColorPicker color={themeSettings.text_color || '#1F2937'} onChange={(color) => onThemeChange('text_color', color)} />
          </div>
      </div>
    </div>
  );
};

// New component AppearanceSettings encapsulating appearance, socials, and advanced settings
function AppearanceSettings({ page, updatePage }) {
  const onThemeChange = (field, value) => {
    updatePage('theme_settings', {
      ...(page.theme_settings || {}),
      [field]: value
    });
  };

  const onBackgroundChange = (type, value) => {
    updatePage('background_type', type);
    updatePage('background_value', value);
  };

  return (
    <Accordion type="multiple" defaultValue={["appearance"]} className="w-full">
      <AccordionItem value="appearance">
        <AccordionTrigger>Appearance Settings</AccordionTrigger>
        <AccordionContent>
          <AppearanceEditor
            themeSettings={page.theme_settings || {}}
            backgroundType={page.background_type}
            backgroundValue={page.background_value}
            onThemeChange={onThemeChange}
            onBackgroundChange={onBackgroundChange}
          />
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="socials">
        <AccordionTrigger>Social Media Links</AccordionTrigger>
        <AccordionContent>
          <SocialLinks page={page} handleSocialLinkChange={updatePage} />
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="advanced">
        <AccordionTrigger>Advanced Settings</AccordionTrigger>
        <AccordionContent>
          <CustomDomainInput
            value={page.custom_domain}
            onChange={(e) => updatePage('custom_domain', e.target.value)}
          />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}


const BioLinkPreview = ({ page }) => {
  const cornerRadiusClass = {
    'none': 'rounded-none',
    'md': 'rounded-md',
    'full': 'rounded-full'
  }[page.theme_settings?.button_corner_radius] || 'rounded-full';
  
  const backgroundStyle = {};
  if (page.background_type === 'image') {
    backgroundStyle.backgroundImage = `url(${page.background_value})`;
    backgroundStyle.backgroundSize = 'cover';
    backgroundStyle.backgroundPosition = 'center';
    backgroundStyle.backgroundRepeat = 'no-repeat';
  } else if (page.background_type === 'gradient') {
    backgroundStyle.background = page.background_value;
  } else {
    backgroundStyle.backgroundColor = page.background_value || '#F3F4F6';
  }

  // Helper to parse video URLs, keeping it simple for preview.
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

  return (
    <div className="w-full h-[700px] bg-slate-800 rounded-3xl p-4 overflow-hidden">
      <div 
        style={backgroundStyle}
        className="w-full h-full rounded-2xl overflow-y-auto"
      >
        <div className="p-6 text-center flex flex-col items-center">
          {page.profile_picture_url && (
            <img src={page.profile_picture_url} alt="Profile" className="w-24 h-24 rounded-full object-cover shadow-lg mb-4" />
          )}
          <h1 className="text-xl font-bold" style={{color: page.theme_settings?.text_color}}>{page.title}</h1>
          <p className="text-sm mt-1" style={{color: page.theme_settings?.text_color}}>{page.bio}</p>

          <div className="flex gap-4 mt-4">
            {Object.entries(page.social_links || {}).filter(([, url]) => url).map(([platform, url]) => (
                <a href={url} key={platform} target="_blank" rel="noopener noreferrer" style={{color: page.theme_settings?.text_color}}>
                    <SocialIcon platform={platform} className="w-5 h-5" />
                </a>
            ))}
          </div>

          <div className="space-y-3 mt-6 w-full max-w-xs mx-auto">
            {(page.links || []).sort((a,b) => a.order - b.order).map(block => {
              switch(block.type) {
                case 'link':
                  return (
                      <a href={block.url || "#"} key={block.id} target="_blank" rel="noopener noreferrer" 
                        className={`w-full block p-3 text-center font-semibold border transition-transform hover:scale-105 ${cornerRadiusClass}`}
                        style={{
                          backgroundColor: page.theme_settings?.button_color,
                          color: page.theme_settings?.button_text_color,
                          borderColor: page.theme_settings?.button_color, // Use button color for border
                        }}
                      >
                        {block.title}
                      </a>
                  );
                case 'image':
                  return (
                    block.url && <img key={block.id} src={block.url} alt={block.title || ''} className="w-full rounded-lg" />
                  );
                case 'video':
                  const embedUrl = parseVideoUrl(block.url);
                  return embedUrl ? (
                    <div key={block.id}>
                      <div className="relative w-full" style={{paddingBottom: '56.25%', height: 0}}>
                        <iframe src={embedUrl} title={block.title || 'Embedded Video'} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="absolute top-0 left-0 w-full h-full rounded-lg overflow-hidden"></iframe>
                      </div>
                      {block.title && <h4 className="font-semibold mt-2" style={{color: page.theme_settings?.text_color}}>{block.title}</h4>}
                      {block.description && <p className="text-sm mt-1" style={{color: page.theme_settings?.text_color}}>{block.description}</p>}
                    </div>
                  ) : null;
                default:
                  return null;
              }
            })}
          </div>
        </div>
      </div>
    </div>
  );
};


export default function BioLinkEditor() {
  const { id } = useParams(); // Get page ID from URL parameters
  const navigate = useNavigate();

  const [page, setPage] = useState(null);
  const [links, setLinks] = useState([]);
  const [allPages, setAllPages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('links');
  const [showLinkForm, setShowLinkForm] = useState(false); // New state
  const [editingLink, setEditingLink] = useState(null); // New state
  const [client, setClient] = useState(null); // New state

  const loadPageData = useCallback(async () => {
    setIsLoading(true);
    try {
      const pageData = await BioLinkPage.get(id);
      setPage(pageData);
      const linkData = await BioLink.filter({ bio_link_page_id: id }, 'order');
      setLinks(linkData);

      // Fetch client data to get default social links
      const user = await User.me();
      if (user.client_id) {
          const clientData = await Client.get(user.client_id);
          setClient(clientData);
          // If the BioLinkPage has no social links set, use the client's defaults
          if (!pageData.social_links && clientData.social_media_settings) {
              setPage(prev => ({
                  ...prev,
                  social_links: clientData.social_media_settings
              }));
          }
      }
    } catch (error) {
      console.error("Failed to load Bio Link data:", error);
      toast.error("Failed to load Bio Link page.");
      setPage(null);
      setLinks([]);
    } finally {
      setIsLoading(false);
    }
  }, [id]); // Depend on 'id' from useParams

  useEffect(() => {
    const fetchAllAndLoadCurrentPage = async () => {
      setIsLoading(true);
      try {
        const pages = await BioLinkPage.list(); 
        setAllPages(pages);
        
        let currentPageId = id; // ID from URL parameter

        if (pages.length > 0) {
            // If no ID in URL, or invalid ID, use the first page
            if (!currentPageId || !pages.some(p => p.id === currentPageId)) {
                currentPageId = pages[0].id;
                // Redirect to the URL with the first page's ID
                navigate(createPageUrl("BioLinkEditor", {id: currentPageId}), {replace: true});
                return; // Exit early, the navigation will trigger a new useEffect call
            }
            // If ID is valid, proceed to load its data
            await loadPageData();
        } else {
            // No pages available at all
            setPage(null);
            setLinks([]);
            setIsLoading(false);
        }
      } catch (error) {
          console.error("Failed to fetch all pages or initial page:", error);
          toast.error("Failed to load Bio Link pages.");
          setIsLoading(false);
      }
    };
    fetchAllAndLoadCurrentPage();
  }, [id, loadPageData, navigate]); // Depend on id, loadPageData, and navigate
  
  // Generic page change handler
  const onPageChange = (field, value) => {
    setPage(prev => ({ ...prev, [field]: value }));
  };

  const onLinksChange = (newLinks) => {
    setLinks(newLinks);
  };
  
  const saveAll = async () => {
    setIsSaving(true);
    try {
      const { id, links: currentLinks, ...pageData } = page;
      const updatedPage = await BioLinkPage.update(id, pageData);
      setPage(updatedPage);
      
      const originalLinks = await BioLink.filter({ bio_link_page_id: page.id });
      const currentLinkIds = links.map(l => l.id);

      const savePromises = links.map(link => {
        const { id: linkId, ...linkData } = link;
        if (String(linkId).startsWith('temp-')) {
          return BioLink.create({ ...linkData, bio_link_page_id: page.id });
        } else {
          return BioLink.update(linkId, linkData);
        }
      });
      
      const deletedLinks = originalLinks.filter(ol => !currentLinkIds.includes(ol.id));
      const deletePromises = deletedLinks.map(dl => BioLink.delete(dl.id));
      
      await Promise.all([...savePromises, ...deletePromises]);
      
      const pageLinks = await BioLink.filter({ bio_link_page_id: page.id }, 'order');
      setLinks(pageLinks);
      
      toast.success("Bio Link page saved successfully!");
    } catch (error) {
      console.error("Failed to save page:", error);
      toast.error("An error occurred while saving. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleProfilePicUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      setIsLoading(true);
      try {
        const { file_url } = await UploadFile({ file });
        onPageChange('profile_picture_url', file_url);
        toast.success("Profile picture uploaded!");
      } catch (error) {
        console.error("Profile picture upload failed:", error);
        toast.error("Profile picture upload failed.");
      } finally {
        setIsLoading(false);
      }
    }
  };


  if (isLoading) {
    return <div className="p-6 max-w-7xl mx-auto"><Skeleton className="h-96 w-full" /></div>;
  }
  
  if (!page) {
      return (
          <div className="p-6 text-center max-w-7xl mx-auto">
              <h2 className="text-xl font-semibold">Bio Link Page Not Found or No Pages Available</h2>
              <p className="text-slate-500 mt-2">Could not load the page or no Bio Link pages are configured for this account.</p>
              <Link to={createPageUrl("BioLinkPages")}>
                <Button variant="outline" className="mt-4"><ArrowLeft className="w-4 h-4 mr-2" />Back to All Pages</Button>
              </Link>
          </div>
      )
  }

  return (
    <div className="flex h-full min-h-screen bg-slate-50">
        {/* Main Content Area: Header + Editor/Preview */}
        <div className="flex-grow flex flex-col">
            {/* Header */}
            <header className="flex justify-between items-center p-4 border-b bg-white sticky top-0 z-20">
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={() => navigate(createPageUrl('BioLinkPages'))}>
                        <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <h2 className="text-lg font-semibold">Editing: {page.title}</h2>
                </div>
                <div className="flex items-center gap-2">
                    <Button onClick={saveAll} disabled={isSaving}>
                      {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2"/> : <Save className="w-4 h-4 mr-2"/>}
                      Save Changes
                    </Button>
                </div>
            </header>
            <div className="grid lg:grid-cols-3 gap-6 h-full p-6 max-w-7xl mx-auto">
              <div className="lg:col-span-2 bg-white rounded-lg p-6 space-y-6 shadow-sm">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold">Customize Your Bio Link Page</h2>
                  <Select value={page.id} onValueChange={(selectedId) => navigate(createPageUrl("BioLinkEditor", {id: selectedId}))}>
                    <SelectTrigger className="w-64">
                      <SelectValue>{page.title}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {allPages.map(p => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Public URL</Label>
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <span className="bg-slate-100 px-3 py-2 rounded-l-md border border-r-0">{`${window.location.origin}/link/`}</span>
                    <Input className="w-48 rounded-l-none" value={page.slug} onChange={(e) => onPageChange('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} />
                  </div>
                  <p className="text-xs text-slate-500">Customize your shareable link path.</p>
                </div>

                <div className="flex border-b">
                  <button onClick={() => setActiveTab('links')} className={`px-4 py-2 text-sm font-medium ${activeTab === 'links' ? 'border-b-2 border-slate-800 text-slate-800' : 'text-slate-500'}`}>Links</button>
                  <button onClick={() => setActiveTab('appearance')} className={`px-4 py-2 text-sm font-medium ${activeTab === 'appearance' ? 'border-b-2 border-slate-800 text-slate-800' : 'text-slate-500'}`}>Appearance</button>
                  <button onClick={() => setActiveTab('profile')} className={`px-4 py-2 text-sm font-medium ${activeTab === 'profile' ? 'border-b-2 border-slate-800 text-slate-800' : 'text-slate-500'}`}>Profile</button>
                </div>

                <div>
                  {activeTab === 'links' && <LinksEditor links={links} onLinksChange={onLinksChange} />}
                  {activeTab === 'appearance' && (
                    <AppearanceSettings 
                      page={page} 
                      updatePage={onPageChange}
                    />
                  )}
                  {activeTab === 'profile' && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        {page.profile_picture_url ? (
                          <img src={page.profile_picture_url} alt="Profile" className="w-24 h-24 rounded-full object-cover shadow-sm"/>
                        ) : (
                          <div className="w-24 h-24 rounded-full bg-slate-200 flex items-center justify-center">
                            <Upload className="w-8 h-8 text-slate-500"/>
                          </div>
                        )}
                        <div>
                          <Button onClick={() => document.getElementById('pfp-upload').click()} disabled={isLoading}>
                            {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2"/> : 'Upload Picture'}
                          </Button>
                          <input type="file" id="pfp-upload" className="hidden" onChange={handleProfilePicUpload} accept="image/*" />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="title">Title</Label>
                        <Input id="title" value={page.title} onChange={(e) => onPageChange('title', e.target.value)} />
                      </div>
                      <div>
                        <Label htmlFor="bio">Bio</Label>
                        <Textarea id="bio" value={page.bio} onChange={(e) => onPageChange('bio', e.target.value)} />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-1 sticky top-6">
                <BioLinkPreview page={{...page, links}} />
              </div>
            </div>
        </div>
    </div>
  );
}
