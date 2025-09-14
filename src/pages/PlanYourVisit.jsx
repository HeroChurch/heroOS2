import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { BioLinkPage, BioLink, Client, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert } from '@/components/ui/alert';
import { 
  Settings, 
  QrCode, 
  Video, 
  Link as LinkIcon, 
  Palette, 
  BarChart2, 
  Eye, 
  Download, 
  Share2,
  Plus,
  Edit,
  Copy,
  Trash2,
  MessageSquare,
  Calendar,
  Users,
  Heart,
  MapPin,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Loader2,
  PlusCircle,
  ClipboardList,
  Globe,
  Smartphone,
  Monitor,
  Image as ImageIcon,
  ArrowRight,
  Star,
  ChevronRight,
  MoreHorizontal,
  Route,
  Target,
  Zap,
  Play,
  Upload,
  Mouse,
  Code,
  Bot,
  User as UserIcon,
  Sliders,
  Save
} from 'lucide-react';
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';
import QRCodeGenerator from '@/components/common/QRCodeGenerator';
import ConversationalFlowRunner from '@/components/flows/ConversationalFlowRunner';
import FlowPreview from '@/components/flows/FlowPreview';
import AvatarCustomization from '@/components/flows/AvatarCustomization';
import MessagingCustomization from '@/components/flows/MessagingCustomization';
import { demoFlows } from '@/data/demoFlows';
import { formatDistanceToNow } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Demo data for the Plan Your Visit system
const demoSystemData = {
  flows: demoFlows.filter(flow => 
    flow.name.toLowerCase().includes('visit') || 
    flow.name.toLowerCase().includes('new member') ||
    flow.name.toLowerCase().includes('volunteer')
  ),
  qrCodes: [
    {
      id: 'qr_visit_main',
      name: 'Main Visit Landing',
      url: 'https://demo-church.com/visit',
      scans: 156,
      created: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      type: 'landing'
    },
    {
      id: 'qr_visit_flow',
      name: 'Plan Your Visit Flow',
      url: 'https://demo-church.com/flow/plan-visit',
      scans: 89,
      created: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      type: 'flow'
    }
  ],
  videos: [
    {
      id: 'video_welcome',
      name: 'Welcome Video',
      url: 'https://youtube.com/watch?v=example1',
      thumbnail: 'https://via.placeholder.com/320x180',
      duration: '2:45',
      views: 234,
      type: 'welcome'
    },
    {
      id: 'video_tour',
      name: 'Church Tour',
      url: 'https://vimeo.com/example2',
      thumbnail: 'https://via.placeholder.com/320x180',
      duration: '5:12',
      views: 167,
      type: 'tour'
    }
  ],
  widgets: [
    {
      id: 'widget_visit_button',
      name: 'Visit Connection Button',
      type: 'connection_button',
      status: 'active',
      embeds: 12,
      clicks: 89
    },
    {
      id: 'widget_visit_form',
      name: 'Quick Visit Form',
      type: 'form_widget',
      status: 'active',
      embeds: 3,
      clicks: 45
    }
  ],
  bioLinks: [
    {
      id: 'bio_visit',
      name: 'Visit Information Hub',
      url: 'demo-church.com/visit-info',
      clicks: 203,
      links: 8
    }
  ],
  chatbot: {
    avatar: {
      type: 'preset',
      value: 'friendly-guide'
    },
    messagingTone: {
      id: 'friendly',
      name: 'Friendly',
      description: 'Warm and welcoming, like a church greeter'
    },
    customMessages: {
      greeting: "Hi there! I'm so excited to help you plan your visit to our church family.",
      continuePrompt: "I'd love to learn more about you!",
      completion: "Thank you! We can't wait to welcome you with open arms."
    }
  },
  analytics: {
    totalVisitorInteractions: 1247,
    conversionRate: 23.5,
    averageEngagementTime: '3m 42s',
    topPerformingComponent: 'Plan Your Visit Flow'
  }
};

// Quick action cards for the overview
const QuickActionCard = ({ icon: Icon, title, description, onClick, badge }) => (
  <Card className="cursor-pointer hover:shadow-md transition-shadow border-l-4 border-l-blue-500" onClick={onClick}>
    <CardContent className="p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 rounded-lg">
            <Icon className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">{title}</h3>
            <p className="text-xs text-slate-600 mt-1">{description}</p>
          </div>
        </div>
        {badge && <Badge variant="secondary" className="text-xs">{badge}</Badge>}
      </div>
    </CardContent>
  </Card>
);

// Analytics overview component
const AnalyticsOverview = ({ analytics }) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-600" />
          <div>
            <p className="text-xs text-slate-600">Total Interactions</p>
            <p className="text-lg font-bold">{analytics.totalVisitorInteractions.toLocaleString()}</p>
          </div>
        </div>
      </CardContent>
    </Card>
    
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-green-600" />
          <div>
            <p className="text-xs text-slate-600">Conversion Rate</p>
            <p className="text-lg font-bold">{analytics.conversionRate}%</p>
          </div>
        </div>
      </CardContent>
    </Card>
    
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-purple-600" />
          <div>
            <p className="text-xs text-slate-600">Avg. Engagement</p>
            <p className="text-lg font-bold">{analytics.averageEngagementTime}</p>
          </div>
        </div>
      </CardContent>
    </Card>
    
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-yellow-600" />
          <div>
            <p className="text-xs text-slate-600">Top Performer</p>
            <p className="text-sm font-bold truncate">{analytics.topPerformingComponent}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
);

// Enhanced Flow Configuration Template Library
const FlowTemplateLibrary = ({ onSelectTemplate, videos = [] }) => {
  const flowTemplates = [
    {
      id: 'template_visit_basic',
      name: 'Basic Visit Registration',
      description: 'Simple visitor information collection with contact details and visit preferences',
      category: 'Visitor Management',
      fields: 5,
      estimatedTime: '2-3 minutes',
      icon: '👋',
      preview: {
        name: 'Plan Your Visit - Basic',
        header_video: videos.find(v => v.type === 'welcome')?.id || null,
        steps: [
          {
            id: 'step1',
            label: 'Contact Information',
            fields: [
              { id: 'name', label: 'Full Name', inputType: 'text', required: true },
              { id: 'email', label: 'Email', inputType: 'email', required: true },
              { id: 'visit_date', label: 'When would you like to visit?', inputType: 'choice', options: ['This Sunday', 'Next Sunday', 'Other Date'] }
            ]
          }
        ]
      }
    },
    {
      id: 'template_visit_comprehensive',
      name: 'Comprehensive First-Time Visitor',
      description: 'Detailed visitor onboarding with interests, family info, and ministry preferences',
      category: 'Visitor Management',
      fields: 12,
      estimatedTime: '5-7 minutes',
      icon: '🏛️',
      preview: demoFlows[0] // Use the actual demo flow
    },
    {
      id: 'template_visit_family',
      name: 'Family Visit Planning',
      description: 'Family-focused registration with kids ministry and special needs considerations',
      category: 'Family Ministry',
      fields: 8,
      estimatedTime: '3-4 minutes',
      icon: '👨‍👩‍👧‍👦',
      preview: {
        name: 'Family Visit Planning',
        steps: [
          {
            id: 'step1',
            label: 'Family Information',
            fields: [
              { id: 'family_name', label: 'Family Name', inputType: 'text', required: true },
              { id: 'adults', label: 'Number of Adults', inputType: 'number', required: true },
              { id: 'children', label: 'Number of Children', inputType: 'number', required: false },
              { id: 'children_ages', label: 'Children Ages', inputType: 'multi-choice', options: ['0-2 years', '3-5 years', '6-12 years', '13-18 years'] }
            ]
          }
        ]
      }
    }
  ];

  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {flowTemplates.map(template => (
          <Card key={template.id} className="hover:shadow-lg transition-shadow cursor-pointer border-l-4 border-l-blue-500" onClick={() => onSelectTemplate(template)}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="text-2xl">{template.icon}</div>
                <Badge variant="outline" className="text-xs">{template.category}</Badge>
              </div>
              <h4 className="font-semibold text-sm mb-2">{template.name}</h4>
              <p className="text-xs text-slate-600 mb-3 line-clamp-2">{template.description}</p>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{template.fields} fields</span>
                <span>{template.estimatedTime}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

// Enhanced Flow Preview Modal
const FlowPreviewModal = ({ isOpen, onClose, flow, mode = 'traditional', onModeChange, videos = [] }) => {
  // Find the header video if one is configured
  const headerVideo = flow?.header_video ? videos.find(v => v.id === flow.header_video) : null;
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Flow Preview: {flow?.name}
          </DialogTitle>
          <div className="flex items-center gap-2">
            <Button
              variant={mode === 'traditional' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onModeChange?.('traditional')}
            >
              <ClipboardList className="w-4 h-4 mr-2" />
              Traditional Form
            </Button>
            <Button
              variant={mode === 'conversational' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onModeChange?.('conversational')}
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Conversational
            </Button>
          </div>
        </DialogHeader>
        <div className="flex-1 overflow-auto">
          {flow && (
            <div className="h-full p-4">
              {mode === 'conversational' ? (
                <div className="h-full bg-white rounded-lg border shadow-sm">
                  {headerVideo && (
                    <div className="p-4 border-b">
                      <div className="aspect-video bg-slate-100 rounded-lg relative overflow-hidden mb-2">
                        <img 
                          src={headerVideo.thumbnail} 
                          alt={headerVideo.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <Button variant="secondary" size="sm" className="bg-white/90 hover:bg-white">
                            <Play className="w-4 h-4 mr-2" />
                            Play Welcome Video
                          </Button>
                        </div>
                        <Badge className="absolute top-2 left-2 bg-black/60 text-white border-0">
                          {headerVideo.duration}
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-sm text-center">{headerVideo.name}</h3>
                    </div>
                  )}
                  <ConversationalFlowRunner 
                    flow={flow} 
                    client={{ name: 'Demo Church', branding: flow.branding || { primary_color: '#3B82F6' } }} 
                  />
                </div>
              ) : (
                <div className="h-full bg-white rounded-lg border shadow-sm overflow-auto">
                  {headerVideo && (
                    <div className="p-6 border-b bg-slate-50">
                      <div className="max-w-md mx-auto">
                        <div className="aspect-video bg-slate-100 rounded-lg relative overflow-hidden mb-3">
                          <img 
                            src={headerVideo.thumbnail} 
                            alt={headerVideo.name}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <Button variant="secondary" size="sm" className="bg-white/90 hover:bg-white">
                              <Play className="w-4 h-4 mr-2" />
                              Watch Welcome Video
                            </Button>
                          </div>
                          <Badge className="absolute top-2 left-2 bg-black/60 text-white border-0">
                            {headerVideo.duration}
                          </Badge>
                        </div>
                        <h3 className="font-semibold text-center">{headerVideo.name}</h3>
                        <p className="text-sm text-slate-600 text-center mt-1">
                          Welcome to our church! Watch this video to learn more about what to expect.
                        </p>
                      </div>
                    </div>
                  )}
                  <FlowPreview flow={flow} />
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Enhanced QR Code Management with Analytics
const QRCodeCard = ({ qr, onEdit, onDownload, onViewAnalytics }) => (
  <Card className="hover:shadow-md transition-shadow">
    <CardContent className="p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 bg-slate-100 rounded-lg flex items-center justify-center">
            <img 
              src={`https://api.qrserver.com/v1/create-qr-code/?size=64x64&data=${encodeURIComponent(qr.url)}`}
              alt="QR Code Preview"
              className="w-12 h-12"
            />
          </div>
          <div>
            <h4 className="font-semibold text-sm">{qr.name}</h4>
            <p className="text-xs text-slate-600 truncate max-w-[200px]">{qr.url}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="outline" className="text-xs">
                <BarChart2 className="w-3 h-3 mr-1" />
                {qr.scans} scans
              </Badge>
              <Badge variant={qr.type === 'flow' ? 'default' : 'secondary'} className="text-xs">
                {qr.type}
              </Badge>
              <span className="text-xs text-slate-500">
                {formatDistanceToNow(qr.created)} ago
              </span>
            </div>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => onViewAnalytics(qr)}>
              <BarChart2 className="w-4 h-4 mr-2" />
              View Analytics
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDownload(qr)}>
              <Download className="w-4 h-4 mr-2" />
              Download QR Code
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(qr)}>
              <Edit className="w-4 h-4 mr-2" />
              Edit QR Code
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Share2 className="w-4 h-4 mr-2" />
              Copy Link
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </CardContent>
  </Card>
);

// Flow management component
const FlowManagement = ({ flows, onCreateFlow, onEditFlow, videos = [] }) => {
  const [showTemplates, setShowTemplates] = useState(false);
  const [previewFlow, setPreviewFlow] = useState(null);
  const [previewMode, setPreviewMode] = useState('traditional');

  const handleSelectTemplate = (template) => {
    setPreviewFlow(template.preview);
    setShowTemplates(false);
  };

  const handlePreviewFlow = (flow) => {
    setPreviewFlow(flow);
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Visitor Flow Configuration</h3>
          <p className="text-sm text-slate-600">Create and manage interactive visitor experiences</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setShowTemplates(!showTemplates)}>
            <ClipboardList className="w-4 h-4 mr-2" />
            {showTemplates ? 'Hide Templates' : 'Browse Templates'}
          </Button>
          <Button onClick={onCreateFlow}>
            <PlusCircle className="w-4 h-4 mr-2" />
            Create Flow
          </Button>
        </div>
      </div>

      {/* Template Library */}
      {showTemplates && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Flow Templates
            </CardTitle>
            <CardDescription>
              Get started quickly with pre-built visitor flow templates
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FlowTemplateLibrary onSelectTemplate={handleSelectTemplate} videos={videos} />
          </CardContent>
        </Card>
      )}

      {/* Active Flows */}
      <div className="grid gap-4">
        {flows.map(flow => (
          <Card key={flow.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 rounded-lg">
                    <ClipboardList className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold">{flow.name}</h4>
                    <p className="text-sm text-slate-600 max-w-md">{flow.description}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <Badge variant="outline">{flow.steps?.length || 0} steps</Badge>
                      <Badge variant="secondary">{flow.submissions || 0} submissions</Badge>
                      <Badge variant="outline" className="text-green-600 border-green-200">
                        {flow.status || 'published'}
                      </Badge>
                      <span className="text-xs text-slate-500">
                        Updated {formatDistanceToNow(new Date(flow.updated_date))} ago
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => handlePreviewFlow(flow)}>
                    <Eye className="w-4 h-4 mr-1" />
                    Preview
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => onEditFlow(flow.id)}>
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem>
                        <QrCode className="w-4 h-4 mr-2" />
                        Generate QR Code
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Copy className="w-4 h-4 mr-2" />
                        Duplicate Flow
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <BarChart2 className="w-4 h-4 mr-2" />
                        View Analytics
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <ExternalLink className="w-4 h-4 mr-2" />
                        View Public Link
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Flow Preview Modal */}
      <FlowPreviewModal 
        isOpen={!!previewFlow}
        onClose={() => setPreviewFlow(null)}
        flow={previewFlow}
        mode={previewMode}
        onModeChange={(newMode) => setPreviewMode(newMode)}
        videos={videos}
      />
    </div>
  );
};

// Enhanced QR Code Templates
const QRCodeTemplates = ({ onSelectTemplate }) => {
  const templates = [
    {
      id: 'template_basic',
      name: 'Basic QR Code',
      description: 'Simple black and white QR code for general use',
      style: { foreground_color: '#000000', background_color: '#FFFFFF', shape: 'square' },
      icon: '⚫'
    },
    {
      id: 'template_branded',
      name: 'Branded QR Code',
      description: 'QR code with church colors and logo',
      style: { foreground_color: '#2563eb', background_color: '#F8FAFC', shape: 'rounded', logo_enabled: true },
      icon: '🏛️'
    },
    {
      id: 'template_colorful',
      name: 'Colorful QR Code',
      description: 'Eye-catching QR code with gradient colors',
      style: { foreground_color: '#059669', background_color: '#ECFDF5', shape: 'rounded' },
      icon: '🌈'
    },
    {
      id: 'template_minimal',
      name: 'Minimal QR Code',
      description: 'Clean, minimal design for modern aesthetics',
      style: { foreground_color: '#374151', background_color: '#FFFFFF', shape: 'dots' },
      icon: '✨'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {templates.map(template => (
        <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow border-l-4 border-l-blue-500" onClick={() => onSelectTemplate(template)}>
          <CardContent className="p-3 text-center">
            <div className="text-2xl mb-2">{template.icon}</div>
            <h4 className="font-semibold text-xs mb-1">{template.name}</h4>
            <p className="text-xs text-slate-600 line-clamp-2">{template.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

// QR Code Analytics Modal
const QRCodeAnalyticsModal = ({ isOpen, onClose, qrCode }) => (
  <Dialog open={isOpen} onOpenChange={onClose}>
    <DialogContent className="max-w-4xl">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <BarChart2 className="w-5 h-5" />
          QR Code Analytics: {qrCode?.name}
        </DialogTitle>
      </DialogHeader>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Scan Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{qrCode?.scans || 0}</p>
                  <p className="text-sm text-slate-600">Total Scans</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">12</p>
                  <p className="text-sm text-slate-600">Today</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-600">45</p>
                  <p className="text-sm text-slate-600">This Week</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-orange-600">87%</p>
                  <p className="text-sm text-slate-600">Success Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { time: '2 minutes ago', device: 'iPhone', location: 'USA' },
                  { time: '15 minutes ago', device: 'Android', location: 'Canada' },
                  { time: '1 hour ago', device: 'iPhone', location: 'UK' },
                  { time: '3 hours ago', device: 'Android', location: 'USA' }
                ].map((scan, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-slate-400" />
                      <span>{scan.device}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <span>{scan.location}</span>
                      <span>•</span>
                      <span>{scan.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">QR Code Preview</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="w-48 h-48 mx-auto bg-slate-100 rounded-lg flex items-center justify-center">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrCode?.url || 'https://demo.com')}`}
                  alt="QR Code"
                  className="w-40 h-40"
                />
              </div>
              <div className="mt-4 space-y-2">
                <Badge variant="outline">{qrCode?.type || 'general'}</Badge>
                <p className="text-sm text-slate-600 break-all">{qrCode?.url}</p>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Download PNG
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Download SVG
            </Button>
            <Button variant="outline" size="sm">
              <Share2 className="w-4 h-4 mr-2" />
              Share Link
            </Button>
            <Button variant="outline" size="sm">
              <Copy className="w-4 h-4 mr-2" />
              Copy URL
            </Button>
          </div>
        </div>
      </div>
    </DialogContent>
  </Dialog>
);

// Enhanced QR Code Creation Modal
const QRCodeCreationModal = ({ isOpen, onClose, onCreateQR, flows = [] }) => {
  const [qrData, setQrData] = useState({
    name: '',
    url: '',
    type: 'general',
    flow_id: '',
    style: {
      foreground_color: '#000000',
      background_color: '#FFFFFF',
      shape: 'square',
      size: 250
    }
  });
  const [activeTab, setActiveTab] = useState('basic');

  const handleCreate = () => {
    // Generate the final URL based on type and flow selection
    let finalUrl = qrData.url;
    if (qrData.type === 'flow' && qrData.flow_id) {
      const selectedFlow = flows.find(f => f.id === qrData.flow_id);
      if (selectedFlow) {
        finalUrl = `${window.location.origin}${createPageUrl(`PublicFlow?id=${qrData.flow_id}`)}`;
      }
    }
    
    const finalQrData = {
      ...qrData,
      url: finalUrl || qrData.url
    };
    
    onCreateQR(finalQrData);
    onClose();
    setQrData({ name: '', url: '', type: 'general', flow_id: '', style: { foreground_color: '#000000', background_color: '#FFFFFF', shape: 'square', size: 250 } });
  };

  // Generate preview URL based on type and flow selection
  let previewUrl = qrData.url || 'https://demo-church.com/visit';
  if (qrData.type === 'flow' && qrData.flow_id) {
    const selectedFlow = flows.find(f => f.id === qrData.flow_id);
    if (selectedFlow) {
      previewUrl = `${window.location.origin}${createPageUrl(`PublicFlow?id=${qrData.flow_id}`)}`;
    }
  }
  
  const qrPreviewUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(previewUrl)}&color=${qrData.style.foreground_color.substring(1)}&bgcolor=${qrData.style.background_color.substring(1)}`;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Create QR Code</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 grid lg:grid-cols-2 gap-6 overflow-hidden">
          <div className="space-y-4 overflow-y-auto">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">Basic</TabsTrigger>
                <TabsTrigger value="style">Style</TabsTrigger>
                <TabsTrigger value="advanced">Advanced</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4">
                <div>
                  <Label htmlFor="qr-name">QR Code Name</Label>
                  <Input 
                    id="qr-name"
                    value={qrData.name}
                    onChange={(e) => setQrData({...qrData, name: e.target.value})}
                    placeholder="e.g., Main Visitor Landing Page"
                  />
                </div>
                <div>
                  <Label htmlFor="qr-url">Target URL</Label>
                  <Input 
                    id="qr-url"
                    value={qrData.url}
                    onChange={(e) => setQrData({...qrData, url: e.target.value})}
                    placeholder="https://your-church.com/visit"
                  />
                </div>
                <div>
                  <Label htmlFor="qr-type">QR Code Type</Label>
                  <Select value={qrData.type} onValueChange={(val) => setQrData({...qrData, type: val, flow_id: ''})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General Purpose</SelectItem>
                      <SelectItem value="flow">Visitor Flow</SelectItem>
                      <SelectItem value="event">Event Registration</SelectItem>
                      <SelectItem value="contact">Contact Information</SelectItem>
                      <SelectItem value="social">Social Media</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {/* Flow Selection - shown when type is 'flow' */}
                {qrData.type === 'flow' && (
                  <div>
                    <Label htmlFor="flow-select">Select Flow</Label>
                    <Select value={qrData.flow_id} onValueChange={(val) => setQrData({...qrData, flow_id: val})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a visitor flow..." />
                      </SelectTrigger>
                      <SelectContent>
                        {flows.map(flow => (
                          <SelectItem key={flow.id} value={flow.id}>
                            <div className="flex items-center gap-2">
                              <ClipboardList className="w-4 h-4" />
                              <div>
                                <div className="font-medium">{flow.name}</div>
                                <div className="text-xs text-slate-500">{flow.steps?.length || 0} steps</div>
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                        {flows.length === 0 && (
                          <SelectItem value="" disabled>
                            No flows available - create one first
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    {qrData.flow_id && (
                      <div className="text-xs text-slate-600 mt-1">
                        QR code will link to: {window.location.origin}{createPageUrl(`PublicFlow?id=${qrData.flow_id}`)}
                      </div>
                    )}
                  </div>
                )}
                
                {/* URL input - hidden when type is 'flow' and flow is selected */}
                {!(qrData.type === 'flow' && qrData.flow_id) && (
                  <div>
                    <Label htmlFor="qr-url">Target URL</Label>
                    <Input 
                      id="qr-url"
                      value={qrData.url}
                      onChange={(e) => setQrData({...qrData, url: e.target.value})}
                      placeholder="https://your-church.com/visit"
                    />
                  </div>
                )}
              </TabsContent>

              <TabsContent value="style" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Foreground Color</Label>
                    <Input 
                      type="color"
                      value={qrData.style.foreground_color}
                      onChange={(e) => setQrData({...qrData, style: {...qrData.style, foreground_color: e.target.value}})}
                    />
                  </div>
                  <div>
                    <Label>Background Color</Label>
                    <Input 
                      type="color"
                      value={qrData.style.background_color}
                      onChange={(e) => setQrData({...qrData, style: {...qrData.style, background_color: e.target.value}})}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>QR Code Size</Label>
                    <Select value={qrData.style.size.toString()} onValueChange={(val) => setQrData({...qrData, style: {...qrData.style, size: parseInt(val)}})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="150">Small (150px)</SelectItem>
                        <SelectItem value="250">Medium (250px)</SelectItem>
                        <SelectItem value="400">Large (400px)</SelectItem>
                        <SelectItem value="600">Extra Large (600px)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>QR Code Shape</Label>
                    <Select value={qrData.style.shape || 'square'} onValueChange={(val) => setQrData({...qrData, style: {...qrData.style, shape: val}})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="square">Square</SelectItem>
                        <SelectItem value="rounded">Rounded</SelectItem>
                        <SelectItem value="dots">Dots</SelectItem>
                        <SelectItem value="circular">Circular</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Logo Upload Section */}
                <div>
                  <Label>Logo (Optional)</Label>
                  <div className="flex items-center gap-4">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 flex-1 text-center hover:border-gray-400 transition-colors">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (e) => {
                              setQrData({...qrData, style: {...qrData.style, logo_url: e.target.result}});
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                        id="logo-upload"
                      />
                      <Label htmlFor="logo-upload" className="cursor-pointer">
                        <div className="flex flex-col items-center">
                          {qrData.style.logo_url ? (
                            <img src={qrData.style.logo_url} alt="Logo preview" className="w-12 h-12 object-contain mb-2" />
                          ) : (
                            <Upload className="w-8 h-8 text-gray-400 mb-2" />
                          )}
                          <div className="text-sm text-gray-600">
                            {qrData.style.logo_url ? 'Click to change logo' : 'Click to upload logo'}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</div>
                        </div>
                      </Label>
                    </div>
                    {qrData.style.logo_url && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setQrData({...qrData, style: {...qrData.style, logo_url: ''}})}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>

                {/* Error Correction Level */}
                <div>
                  <Label>Error Correction</Label>
                  <Select value={qrData.style.error_correction || 'M'} onValueChange={(val) => setQrData({...qrData, style: {...qrData.style, error_correction: val}})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="L">Low (7%)</SelectItem>
                      <SelectItem value="M">Medium (15%)</SelectItem>
                      <SelectItem value="Q">Quartile (25%)</SelectItem>
                      <SelectItem value="H">High (30%)</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="text-xs text-slate-600 mt-1">
                    Higher error correction allows logos but makes QR code denser
                  </div>
                </div>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Quick Templates</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <QRCodeTemplates onSelectTemplate={(template) => setQrData({...qrData, style: {...qrData.style, ...template.style}})} />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="advanced" className="space-y-4">
                <Alert>
                  <AlertCircle className="w-4 h-4" />
                  <div>
                    <p className="font-semibold">Advanced Features</p>
                    <p className="text-sm">Logo embedding, error correction, and bulk generation coming soon!</p>
                  </div>
                </Alert>
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Live Preview</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="w-48 h-48 mx-auto bg-slate-100 rounded-lg flex items-center justify-center">
                  <img 
                    src={qrPreviewUrl}
                    alt="QR Code Preview"
                    className="w-40 h-40"
                  />
                </div>
                <div className="mt-4 space-y-2">
                  <Badge variant="outline">{qrData.type}</Badge>
                  <p className="text-sm text-slate-600 break-all">{previewUrl}</p>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-2">
              <Button onClick={handleCreate} className="flex-1" disabled={!qrData.name || !qrData.url}>
                <PlusCircle className="w-4 h-4 mr-2" />
                Create QR Code
              </Button>
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Enhanced QR Code management component
const QRCodeManagement = ({ qrCodes, onCreateQR, flows = [] }) => {
  const [showCreationModal, setShowCreationModal] = useState(false);
  const [analyticsQR, setAnalyticsQR] = useState(null);
  const [editingQR, setEditingQR] = useState(null);
  const [showQREdit, setShowQREdit] = useState(false);

  const handleCreateQR = (qrData) => {
    const newQR = {
      id: `qr_${Date.now()}`,
      name: qrData.name,
      url: qrData.url,
      type: qrData.type,
      scans: 0,
      created: new Date(),
      style: qrData.style
    };
    onCreateQR(newQR);
    toast.success('QR Code created successfully!');
  };

  const handleDownloadQR = (qr) => {
    const downloadUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(qr.url)}&download=1&color=${qr.style?.foreground_color?.substring(1) || '000000'}&bgcolor=${qr.style?.background_color?.substring(1) || 'FFFFFF'}`;
    window.open(downloadUrl, '_blank');
    toast.success('QR Code download started!');
  };

  const handleShareQR = (qr) => {
    navigator.clipboard.writeText(qr.url);
    toast.success('QR Code URL copied to clipboard!');
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">QR Code Management</h3>
          <p className="text-sm text-slate-600">Generate, customize, and track QR codes for visitor engagement</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <BarChart2 className="w-4 h-4 mr-2" />
            View Analytics
          </Button>
          <Button onClick={() => setShowCreationModal(true)}>
            <PlusCircle className="w-4 h-4 mr-2" />
            Create QR Code
          </Button>
        </div>
      </div>

      {/* QR Code Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {qrCodes.map(qr => (
          <QRCodeCard 
            key={qr.id} 
            qr={qr}
            onEdit={() => { setEditingQR(qr); setShowQREdit(true); }}
            onDownload={() => handleDownloadQR(qr)}
            onViewAnalytics={() => setAnalyticsQR(qr)}
          />
        ))}
      </div>

      {/* Modals */}
      <QRCodeCreationModal 
        isOpen={showCreationModal}
        onClose={() => setShowCreationModal(false)}
        onCreateQR={handleCreateQR}
        flows={flows}
      />
      
      <QRCodeAnalyticsModal 
        isOpen={!!analyticsQR}
        onClose={() => setAnalyticsQR(null)}
        qrCode={analyticsQR}
      />
      
      {/* QR Edit Modal */}
      {editingQR && (
        <Dialog open={showQREdit} onOpenChange={setShowQREdit}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Edit QR Code: {editingQR.name}</DialogTitle>
            </DialogHeader>
            <QRCodeGenerator 
              url={editingQR.url}
              initialSettings={editingQR.style}
              pageId={editingQR.id}
              onSaveSettings={(settings) => {
                // Update the QR code with new settings
                const updatedQR = { ...editingQR, style: settings };
                onCreateQR(updatedQR); // This will update existing QR
                setShowQREdit(false);
                toast.success('QR Code updated successfully!');
              }}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

// Video management component
// Video Upload and Configuration Modal
const VideoUploadModal = ({ isOpen, onClose, onUploadVideo }) => {
  const [uploadData, setUploadData] = useState({
    title: '',
    description: '',
    file: null,
    url: '',
    type: 'upload',
    category: 'welcome',
    settings: { autoplay: false, loop: false, controls: true, muted: false }
  });
  const [activeTab, setActiveTab] = useState('upload');

  const handleUpload = () => {
    const newVideo = {
      id: `video_${Date.now()}`,
      title: uploadData.title,
      name: uploadData.title,
      description: uploadData.description,
      duration: '2:30',
      type: uploadData.category,
      category: uploadData.category,
      url: uploadData.url || `https://demo-video-${Date.now()}.mp4`,
      thumbnail: `https://via.placeholder.com/320x180/e2e8f0/64748b?text=${encodeURIComponent(uploadData.title || 'Video')}`,
      settings: uploadData.settings,
      created: new Date(),
      views: Math.floor(Math.random() * 100)
    };
    onUploadVideo(newVideo);
    onClose();
    setUploadData({ title: '', description: '', file: null, url: '', type: 'upload', category: 'welcome', settings: { autoplay: false, loop: false, controls: true, muted: false } });
    toast.success('Video uploaded successfully!');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Add Video to Library</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 grid lg:grid-cols-2 gap-6 overflow-hidden">
          <div className="space-y-4 overflow-y-auto">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="upload">Upload</TabsTrigger>
                <TabsTrigger value="embed">Embed URL</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>

              <TabsContent value="upload" className="space-y-4">
                <div>
                  <Label htmlFor="video-title">Video Title</Label>
                  <Input 
                    id="video-title"
                    value={uploadData.title}
                    onChange={(e) => setUploadData({...uploadData, title: e.target.value})}
                    placeholder="Welcome to Our Church"
                  />
                </div>
                <div>
                  <Label htmlFor="video-description">Description</Label>
                  <Textarea 
                    id="video-description"
                    value={uploadData.description}
                    onChange={(e) => setUploadData({...uploadData, description: e.target.value})}
                    placeholder="Brief description of the video content..."
                    rows={3}
                  />
                </div>
                <div>
                  <Label>Video File</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <Input
                      type="file"
                      accept="video/*"
                      onChange={(e) => setUploadData({...uploadData, file: e.target.files[0]})}
                      className="hidden"
                      id="video-file"
                    />
                    <Label htmlFor="video-file" className="cursor-pointer">
                      <div className="text-sm text-gray-600">
                        {uploadData.file ? `Selected: ${uploadData.file.name}` : 'Click to upload video file'}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">MP4, MOV, AVI up to 500MB</div>
                    </Label>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="embed" className="space-y-4">
                <div>
                  <Label htmlFor="video-url">Video URL</Label>
                  <Input 
                    id="video-url"
                    value={uploadData.url}
                    onChange={(e) => setUploadData({...uploadData, url: e.target.value, type: 'embed'})}
                    placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                  />
                </div>
              </TabsContent>

              <TabsContent value="settings" className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="autoplay">Auto-play video</Label>
                    <Switch 
                      id="autoplay"
                      checked={uploadData.settings.autoplay}
                      onCheckedChange={(checked) => setUploadData({
                        ...uploadData, 
                        settings: {...uploadData.settings, autoplay: checked}
                      })}
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Video Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-video bg-slate-100 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <Video className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm text-slate-600">Upload or add a URL to preview</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-2">
              <Button onClick={handleUpload} className="flex-1" disabled={!uploadData.title || (!uploadData.file && !uploadData.url)}>
                <Upload className="w-4 h-4 mr-2" />
                Add Video
              </Button>
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Widget Templates
const WidgetTemplates = ({ onSelectTemplate }) => {
  const templates = [
    {
      id: 'template_connection_button',
      name: 'Connection Button',
      description: 'Simple button for visitors to connect',
      type: 'button',
      icon: '🔗',
      preview: { backgroundColor: '#3B82F6', textColor: '#FFFFFF', text: 'Connect With Us', size: 'medium' }
    },
    {
      id: 'template_visitor_form',
      name: 'Visitor Info Form',
      description: 'Quick form to collect visitor details',
      type: 'form',
      icon: '📝',
      preview: { fields: ['name', 'email', 'phone'], backgroundColor: '#F8FAFC', textColor: '#1E293B' }
    },
    {
      id: 'template_event_signup',
      name: 'Event Registration',
      description: 'Widget for event sign-ups',
      type: 'event',
      icon: '🎟️',
      preview: { backgroundColor: '#059669', textColor: '#FFFFFF', eventName: 'Sunday Service' }
    },
    {
      id: 'template_newsletter',
      name: 'Newsletter Signup',
      description: 'Email newsletter subscription widget',
      type: 'newsletter',
      icon: '📧',
      preview: { backgroundColor: '#7C3AED', textColor: '#FFFFFF', placeholder: 'Enter your email' }
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {templates.map(template => (
        <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow border-l-4 border-l-blue-500" onClick={() => onSelectTemplate(template)}>
          <CardContent className="p-3 text-center">
            <div className="text-2xl mb-2">{template.icon}</div>
            <h4 className="font-semibold text-xs mb-1">{template.name}</h4>
            <p className="text-xs text-slate-600 line-clamp-2">{template.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

// Widget Creation Modal
const WidgetCreationModal = ({ isOpen, onClose, onCreateWidget }) => {
  const [widgetData, setWidgetData] = useState({
    name: '',
    type: 'button',
    settings: {
      backgroundColor: '#3B82F6',
      textColor: '#FFFFFF',
      text: 'Connect With Us',
      size: 'medium',
      borderRadius: 6,
      fields: ['name', 'email']
    }
  });
  const [activeTab, setActiveTab] = useState('basic');

  const handleCreate = () => {
    const newWidget = {
      id: `widget_${Date.now()}`,
      name: widgetData.name,
      type: widgetData.type,
      settings: widgetData.settings,
      status: 'active',
      embeds: 0,
      clicks: 0,
      created: new Date()
    };
    onCreateWidget(newWidget);
    onClose();
    setWidgetData({ name: '', type: 'button', settings: { backgroundColor: '#3B82F6', textColor: '#FFFFFF', text: 'Connect With Us', size: 'medium', borderRadius: 6, fields: ['name', 'email'] } });
    toast.success('Widget created successfully!');
  };

  const previewWidget = () => {
    switch (widgetData.type) {
      case 'button':
        return (
          <div 
            className="inline-flex items-center justify-center px-6 py-3 font-medium rounded-lg cursor-pointer transition-opacity hover:opacity-90"
            style={{
              backgroundColor: widgetData.settings.backgroundColor,
              color: widgetData.settings.textColor,
              borderRadius: `${widgetData.settings.borderRadius}px`,
              fontSize: widgetData.settings.size === 'small' ? '14px' : widgetData.settings.size === 'large' ? '18px' : '16px',
              padding: widgetData.settings.size === 'small' ? '8px 16px' : widgetData.settings.size === 'large' ? '16px 32px' : '12px 24px'
            }}
          >
            {widgetData.settings.text}
          </div>
        );
      case 'form':
        return (
          <div className="p-4 bg-white rounded-lg border space-y-3" style={{ backgroundColor: widgetData.settings.backgroundColor }}>
            <h3 className="font-semibold" style={{ color: widgetData.settings.textColor }}>Visitor Information</h3>
            {widgetData.settings.fields.map(field => (
              <Input key={field} placeholder={`Enter your ${field}`} className="text-sm" />
            ))}
            <Button size="sm" style={{ backgroundColor: widgetData.settings.backgroundColor }}>Submit</Button>
          </div>
        );
      default:
        return (
          <div className="p-4 bg-slate-100 rounded-lg text-center text-sm text-slate-600">
            Widget preview will appear here
          </div>
        );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Create Widget</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 grid lg:grid-cols-2 gap-6 overflow-hidden">
          <div className="space-y-4 overflow-y-auto">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">Basic</TabsTrigger>
                <TabsTrigger value="design">Design</TabsTrigger>
                <TabsTrigger value="advanced">Advanced</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4">
                <div>
                  <Label htmlFor="widget-name">Widget Name</Label>
                  <Input 
                    id="widget-name"
                    value={widgetData.name}
                    onChange={(e) => setWidgetData({...widgetData, name: e.target.value})}
                    placeholder="e.g., Main Connection Button"
                  />
                </div>
                <div>
                  <Label htmlFor="widget-type">Widget Type</Label>
                  <Select value={widgetData.type} onValueChange={(val) => setWidgetData({...widgetData, type: val})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="button">Connection Button</SelectItem>
                      <SelectItem value="form">Visitor Form</SelectItem>
                      <SelectItem value="event">Event Registration</SelectItem>
                      <SelectItem value="newsletter">Newsletter Signup</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {widgetData.type === 'button' && (
                  <div>
                    <Label htmlFor="button-text">Button Text</Label>
                    <Input 
                      id="button-text"
                      value={widgetData.settings.text}
                      onChange={(e) => setWidgetData({...widgetData, settings: {...widgetData.settings, text: e.target.value}})}
                      placeholder="Connect With Us"
                    />
                  </div>
                )}
              </TabsContent>

              <TabsContent value="design" className="space-y-4">
                <div>
                  <Label>Background Color</Label>
                  <Input 
                    type="color"
                    value={widgetData.settings.backgroundColor}
                    onChange={(e) => setWidgetData({...widgetData, settings: {...widgetData.settings, backgroundColor: e.target.value}})}
                  />
                </div>
                <div>
                  <Label>Text Color</Label>
                  <Input 
                    type="color"
                    value={widgetData.settings.textColor}
                    onChange={(e) => setWidgetData({...widgetData, settings: {...widgetData.settings, textColor: e.target.value}})}
                  />
                </div>
                <div>
                  <Label>Size</Label>
                  <Select value={widgetData.settings.size} onValueChange={(val) => setWidgetData({...widgetData, settings: {...widgetData.settings, size: val}})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Small</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="large">Large</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Quick Templates</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <WidgetTemplates onSelectTemplate={(template) => setWidgetData({...widgetData, type: template.type, settings: {...widgetData.settings, ...template.preview}})} />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="advanced" className="space-y-4">
                <Alert>
                  <AlertCircle className="w-4 h-4" />
                  <div>
                    <p className="font-semibold">Advanced Features</p>
                    <p className="text-sm">Custom CSS, analytics tracking, and A/B testing coming soon!</p>
                  </div>
                </Alert>
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Live Preview</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="min-h-[200px] flex items-center justify-center bg-slate-50 rounded-lg p-6">
                  {previewWidget()}
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-2">
              <Button onClick={handleCreate} className="flex-1" disabled={!widgetData.name}>
                <PlusCircle className="w-4 h-4 mr-2" />
                Create Widget
              </Button>
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Widget Card Component
const WidgetCard = ({ widget, onEdit, onPreview, onGetEmbed }) => (
  <Card className="hover:shadow-md transition-shadow">
    <CardContent className="p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-50 rounded-lg">
            <Smartphone className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <h4 className="font-semibold text-sm">{widget.name}</h4>
            <p className="text-xs text-slate-600 capitalize">{widget.type} widget</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant={widget.status === 'active' ? 'default' : 'secondary'} className="text-xs">
                {widget.status}
              </Badge>
              <Badge variant="outline" className="text-xs">
                <Mouse className="w-3 h-3 mr-1" />
                {widget.embeds} embeds
              </Badge>
              <Badge variant="outline" className="text-xs">
                <BarChart2 className="w-3 h-3 mr-1" />
                {widget.clicks} clicks
              </Badge>
              <span className="text-xs text-slate-500">
                {formatDistanceToNow(widget.created || new Date())} ago
              </span>
            </div>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => onPreview(widget)}>
              <Eye className="w-4 h-4 mr-2" />
              Preview Widget
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(widget)}>
              <Edit className="w-4 h-4 mr-2" />
              Edit Widget
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onGetEmbed(widget)}>
              <Code className="w-4 h-4 mr-2" />
              Get Embed Code
            </DropdownMenuItem>
            <DropdownMenuItem>
              <BarChart2 className="w-4 h-4 mr-2" />
              View Analytics
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </CardContent>
  </Card>
);

// Enhanced Widget Management Component
const WidgetManagement = ({ widgets, onCreateWidget }) => {
  const [showCreationModal, setShowCreationModal] = useState(false);
  const [selectedType, setSelectedType] = useState('all');

  const handleCreateWidget = (widgetData) => {
    onCreateWidget(widgetData);
  };

  const filteredWidgets = selectedType === 'all' 
    ? widgets 
    : widgets.filter(widget => widget.type === selectedType);

  const widgetTypes = [
    { value: 'all', label: 'All Widgets' },
    { value: 'connection_button', label: 'Connection Buttons' },
    { value: 'form_widget', label: 'Forms' },
    { value: 'event', label: 'Event Registration' },
    { value: 'newsletter', label: 'Newsletter' }
  ];

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Widget Management</h3>
          <p className="text-sm text-slate-600">Create and manage embeddable widgets for your website</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <BarChart2 className="w-4 h-4 mr-2" />
            Widget Analytics
          </Button>
          <Button onClick={() => setShowCreationModal(true)}>
            <PlusCircle className="w-4 h-4 mr-2" />
            Create Widget
          </Button>
        </div>
      </div>

      {/* Filter Section */}
      <div className="flex items-center gap-4">
        <Label htmlFor="type-filter">Filter by type:</Label>
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {widgetTypes.map(type => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Badge variant="outline">{filteredWidgets.length} widgets</Badge>
      </div>

      {/* Widgets Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {filteredWidgets.map(widget => (
          <WidgetCard 
            key={widget.id} 
            widget={widget}
            onEdit={(widget) => console.log('Edit widget:', widget.id)}
            onPreview={(widget) => console.log('Preview widget:', widget.id)}
            onGetEmbed={(widget) => {
              const embedCode = `<iframe src="https://your-church.com/widget/${widget.id}" width="300" height="150" frameborder="0"></iframe>`;
              navigator.clipboard.writeText(embedCode);
              toast.success('Embed code copied to clipboard!');
            }}
          />
        ))}
      </div>

      {filteredWidgets.length === 0 && (
        <div className="text-center py-12">
          <Smartphone className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-600 mb-2">No widgets found</h3>
          <p className="text-slate-500 mb-4">
            {selectedType === 'all' 
              ? 'Start by creating your first widget to engage visitors'
              : `No widgets of type ${widgetTypes.find(t => t.value === selectedType)?.label}`
            }
          </p>
          <Button onClick={() => setShowCreationModal(true)}>
            <PlusCircle className="w-4 h-4 mr-2" />
            Create Your First Widget
          </Button>
        </div>
      )}

      {/* Creation Modal */}
      <WidgetCreationModal 
        isOpen={showCreationModal}
        onClose={() => setShowCreationModal(false)}
        onCreateWidget={handleCreateWidget}
      />
    </div>
  );
};

// Link Creation Modal
const LinkCreationModal = ({ isOpen, onClose, onCreateLink }) => {
  const [linkData, setLinkData] = useState({
    name: '',
    url: '',
    type: 'biolink',
    description: '',
    settings: {
      backgroundColor: '#3B82F6',
      textColor: '#FFFFFF',
      theme: 'modern',
      socialLinks: []
    }
  });
  const [activeTab, setActiveTab] = useState('basic');
  const [isCreating, setIsCreating] = useState(false);
  const [createdPage, setCreatedPage] = useState(null);
  const navigate = useNavigate();

  const handleCreate = async () => {
    if (!linkData.name || !linkData.url) {
      toast.error('Please provide both name and URL slug');
      return;
    }

    // Validate slug format
    const slugRegex = /^[a-z0-9-]+$/;
    if (!slugRegex.test(linkData.url)) {
      toast.error('URL slug can only contain lowercase letters, numbers, and hyphens');
      return;
    }

    setIsCreating(true);
    try {
      // Get current user/client - NO FALLBACK FOR SECURITY
      const user = await User.me();
      if (!user || !user.client_id) {
        toast.error('Authentication required. Please log in to create Bio Link pages.');
        setIsCreating(false);
        return;
      }

      // Check slug uniqueness before creation
      const existingPages = await BioLinkPage.filter({ slug: linkData.url });
      if (existingPages && existingPages.length > 0) {
        toast.error('This URL slug is already taken. Please choose a different one.');
        setIsCreating(false);
        return;
      }

      // Create the BioLinkPage
      const newPage = await BioLinkPage.create({
        client_id: user.client_id,
        title: linkData.name,
        slug: linkData.url,
        bio: linkData.description,
        theme_settings: {
          button_color: linkData.settings.backgroundColor,
          button_text_color: linkData.settings.textColor,
          text_color: '#000000',
          button_corner_radius: 'full'
        },
        background_type: 'color',
        background_value: '#F3F4F6',
        social_links: {}
      });

      // Create an initial welcome link
      if (linkData.type === 'biolink') {
        await BioLink.create({
          bio_link_page_id: newPage.id,
          type: 'link',
          title: 'Welcome to Our Church',
          url: 'https://your-church.com',
          order: 0,
          is_active: true
        });
      }

      setCreatedPage(newPage);
      onCreateLink && onCreateLink(newPage); // Call the parent callback
      toast.success('Bio Link page created successfully!');
    } catch (error) {
      console.error('Failed to create Bio Link page:', error);
      
      // Handle authentication errors specifically
      if (error.message && error.message.includes('authentication')) {
        toast.error('Authentication failed. Please log in to continue.');
      } else if (error.message && error.message.includes('already exists')) {
        toast.error('This URL slug is already taken. Please choose a different one.');
      } else {
        toast.error('Failed to create Bio Link page. Please try again.');
      }
    } finally {
      setIsCreating(false);
    }
  };

  const handleClose = () => {
    onClose();
    setCreatedPage(null);
    setLinkData({ name: '', url: '', type: 'biolink', description: '', settings: { backgroundColor: '#3B82F6', textColor: '#FFFFFF', theme: 'modern', socialLinks: [] } });
    setActiveTab('basic');
  };

  const handleOpenEditor = () => {
    if (createdPage) {
      navigate(createPageUrl(`BioLinkEditor?id=${createdPage.id}`));
    }
  };

  const publicUrl = createdPage ? 
    createPageUrl(`PublicBioLink?slug=${createdPage.slug}`) : '';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Create Bio Link Page</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 grid lg:grid-cols-2 gap-6 overflow-hidden">
          <div className="space-y-4 overflow-y-auto">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">Basic</TabsTrigger>
                <TabsTrigger value="design">Design</TabsTrigger>
                <TabsTrigger value="social">Social</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4">
                <div>
                  <Label htmlFor="link-name">Page Name</Label>
                  <Input 
                    id="link-name"
                    value={linkData.name}
                    onChange={(e) => setLinkData({...linkData, name: e.target.value})}
                    placeholder="e.g., Visit Our Church"
                  />
                </div>
                <div>
                  <Label htmlFor="link-url">URL Slug</Label>
                  <Input 
                    id="link-url"
                    value={linkData.url}
                    onChange={(e) => setLinkData({...linkData, url: e.target.value})}
                    placeholder="e.g., visit-our-church"
                  />
                </div>
                <div>
                  <Label htmlFor="link-description">Description</Label>
                  <Textarea 
                    id="link-description"
                    value={linkData.description}
                    onChange={(e) => setLinkData({...linkData, description: e.target.value})}
                    placeholder="Brief description of this bio link page..."
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="link-type">Page Type</Label>
                  <Select value={linkData.type} onValueChange={(val) => setLinkData({...linkData, type: val})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="biolink">Bio Link Page</SelectItem>
                      <SelectItem value="landing">Landing Page</SelectItem>
                      <SelectItem value="social">Social Hub</SelectItem>
                      <SelectItem value="event">Event Page</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </TabsContent>

              <TabsContent value="design" className="space-y-4">
                <div>
                  <Label>Background Color</Label>
                  <Input 
                    type="color"
                    value={linkData.settings.backgroundColor}
                    onChange={(e) => setLinkData({...linkData, settings: {...linkData.settings, backgroundColor: e.target.value}})}
                  />
                </div>
                <div>
                  <Label>Text Color</Label>
                  <Input 
                    type="color"
                    value={linkData.settings.textColor}
                    onChange={(e) => setLinkData({...linkData, settings: {...linkData.settings, textColor: e.target.value}})}
                  />
                </div>
                <div>
                  <Label>Theme Style</Label>
                  <Select value={linkData.settings.theme} onValueChange={(val) => setLinkData({...linkData, settings: {...linkData.settings, theme: val}})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="modern">Modern</SelectItem>
                      <SelectItem value="classic">Classic</SelectItem>
                      <SelectItem value="minimal">Minimal</SelectItem>
                      <SelectItem value="gradient">Gradient</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </TabsContent>

              <TabsContent value="social" className="space-y-4">
                <Alert>
                  <AlertCircle className="w-4 h-4" />
                  <div>
                    <p className="font-semibold">Social Media Integration</p>
                    <p className="text-sm">Connect social media accounts and links for comprehensive visitor engagement</p>
                  </div>
                </Alert>
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-4">
            {createdPage ? (
              /* Success State */
              <Card className="border-green-200 bg-green-50">
                <CardHeader>
                  <CardTitle className="text-base text-green-900 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Bio Link Page Created!
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-green-700">Your page is now live and ready to share.</p>
                  
                  {/* Share URL */}
                  <div>
                    <Label className="text-xs font-medium text-slate-700">Share URL</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input 
                        value={window.location.origin + publicUrl} 
                        readOnly 
                        className="text-sm bg-white" 
                      />
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => {
                          navigator.clipboard.writeText(window.location.origin + publicUrl);
                          toast.success('URL copied to clipboard!');
                        }}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {/* QR Code */}
                  <div className="text-center">
                    <QRCodeGenerator 
                      url={window.location.origin + publicUrl}
                      initialSettings={{ size: 150, color: '#000000', backgroundColor: '#FFFFFF' }}
                    />
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Button onClick={() => window.open(window.location.origin + publicUrl, '_blank')} variant="outline" className="flex-1">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      View Page
                    </Button>
                    <Button onClick={handleOpenEditor} className="flex-1">
                      <Edit className="w-4 h-4 mr-2" />
                      Open in Editor
                    </Button>
                  </div>
                  
                  <div className="pt-2 border-t">
                    <Button onClick={handleClose} variant="ghost" className="w-full">
                      Create Another Page
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              /* Live Preview State */
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Link Preview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="min-h-[300px] rounded-lg p-6 text-center" style={{ backgroundColor: linkData.settings.backgroundColor, color: linkData.settings.textColor }}>
                    <h2 className="text-xl font-bold mb-4">{linkData.name || 'Bio Link Page'}</h2>
                    <p className="text-sm opacity-90 mb-6">{linkData.description || 'Your bio link description will appear here'}</p>
                    <div className="space-y-3">
                      <div className="bg-white/20 rounded-lg p-3 text-sm">Welcome to Our Church</div>
                      <div className="bg-white/20 rounded-lg p-3 text-sm">Sample Link 2</div>
                      <div className="bg-white/20 rounded-lg p-3 text-sm">Sample Link 3</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {!createdPage && (
              <div className="flex gap-2">
                <Button onClick={handleCreate} className="flex-1" disabled={!linkData.name || !linkData.url || isCreating}>
                  {isCreating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <PlusCircle className="w-4 h-4 mr-2" />
                      Create Link Page
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Link Card Component
const LinkCard = ({ link, onEdit, onView, onAnalytics }) => (
  <Card className="hover:shadow-md transition-shadow">
    <CardContent className="p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-50 rounded-lg">
            <LinkIcon className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h4 className="font-semibold text-sm">{link.name}</h4>
            <p className="text-xs text-slate-600">{link.url}</p>
            <p className="text-xs text-slate-500 mt-1">{link.description}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="outline" className="text-xs">
                <Mouse className="w-3 h-3 mr-1" />
                {link.clicks} clicks
              </Badge>
              <Badge variant="outline" className="text-xs">
                <LinkIcon className="w-3 h-3 mr-1" />
                {link.links} links
              </Badge>
              <Badge variant={link.status === 'active' ? 'default' : 'secondary'} className="text-xs">
                {link.status}
              </Badge>
              <span className="text-xs text-slate-500">
                {formatDistanceToNow(link.created || new Date())} ago
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => onView(link)}>
            <ExternalLink className="w-4 h-4 mr-1" />
            View
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => onAnalytics(link)}>
                <BarChart2 className="w-4 h-4 mr-2" />
                View Analytics
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(link)}>
                <Edit className="w-4 h-4 mr-2" />
                Edit Page
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Share2 className="w-4 h-4 mr-2" />
                Share Link
              </DropdownMenuItem>
              <DropdownMenuItem>
                <QrCode className="w-4 h-4 mr-2" />
                Generate QR Code
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </CardContent>
  </Card>
);

// Enhanced Bio Link & Linktree Management Component
const LinkManagement = ({ onCreateLink }) => {
  const [showCreationModal, setShowCreationModal] = useState(false);
  const [selectedType, setSelectedType] = useState('all');
  const [bioLinks, setBioLinks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pages');
  const navigate = useNavigate();

  // Enhanced demo data for Linktree features
  const demoLinktreeFeatures = {
    contactMethods: [
      { id: 'phone', type: 'phone', label: 'Call Church Office', value: '+1-555-123-4567', enabled: true },
      { id: 'text', type: 'sms', label: 'Text Prayer Requests', value: '+1-555-123-4567', enabled: true },
      { id: 'email', type: 'email', label: 'Email Pastor', value: 'pastor@church.com', enabled: true }
    ],
    videos: [
      {
        id: 'video_welcome_church',
        name: 'Welcome to Our Church',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
        duration: '3:24',
        views: 1247,
        type: 'welcome',
        enabled: true
      },
      {
        id: 'video_virtual_tour',
        name: 'Virtual Church Tour',
        url: 'https://vimeo.com/123456789',
        thumbnail: 'https://i.vimeocdn.com/video/123456789_640.jpg',
        duration: '4:15',
        views: 892,
        type: 'tour',
        enabled: true
      }
    ],
    chatbotIntegration: {
      enabled: true,
      name: 'Church Assistant',
      description: 'Get answers about services, events, and how to get involved',
      buttonText: 'Chat with Us',
      avatar: { type: 'preset', value: 'friendly-guide' }
    }
  };

  // Fetch real BioLinkPage data
  const fetchBioLinks = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await User.me().catch(() => ({ client_id: "demo_client_123" }));
      if (user.client_id) {
        const pages = await BioLinkPage.filter({ client_id: user.client_id }).catch(() => [
          {
            id: 'demo_biolink_1',
            title: 'Visit Our Church',
            slug: 'visit-our-church',
            bio: 'Everything you need to know for your first visit',
            client_id: 'demo_client_123',
            created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            theme_settings: { button_color: '#3B82F6', button_text_color: '#FFFFFF' }
          },
          {
            id: 'demo_biolink_2',
            title: 'Church Events & Activities',
            slug: 'church-events',
            bio: 'Stay connected with all our upcoming events and activities',
            client_id: 'demo_client_123',
            created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            theme_settings: { button_color: '#10B981', button_text_color: '#FFFFFF' }
          }
        ]);
        
        // Add stats to each page
        const pagesWithStats = await Promise.all(pages.map(async page => {
          const links = await BioLink.filter({ bio_link_page_id: page.id }).catch(() => []);
          const totalClicks = links.reduce((acc, link) => acc + (link.click_count || 0), 0) || Math.floor(Math.random() * 500) + 50;
          return {
            ...page,
            name: page.title,
            url: page.slug,
            type: 'biolink',
            description: page.bio || '',
            clicks: totalClicks,
            links: links.length || Math.floor(Math.random() * 8) + 3,
            status: 'active',
            created: new Date(page.created_at || Date.now())
          };
        }));

        setBioLinks(pagesWithStats);
      }
    } catch (error) {
      console.error('Failed to fetch Bio Link pages:', error);
      toast.error('Failed to load Bio Link pages');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBioLinks();
  }, [fetchBioLinks]);

  const handleCreateLink = (linkData) => {
    fetchBioLinks();
    onCreateLink && onCreateLink(linkData);
  };

  const filteredLinks = selectedType === 'all' 
    ? bioLinks 
    : bioLinks.filter(link => link.type === selectedType);

  const linkTypes = [
    { value: 'all', label: 'All Link Pages' },
    { value: 'biolink', label: 'Bio Link Pages' },
    { value: 'landing', label: 'Landing Pages' },
    { value: 'social', label: 'Social Hubs' },
    { value: 'event', label: 'Event Pages' }
  ];

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <LinkIcon className="w-5 h-5" />
            Linktree & Bio Links
          </h3>
          <p className="text-sm text-slate-600">Create comprehensive visitor experience pages with links, videos, contact info, and chatbot integration</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link to={createPageUrl('BioLinkPages')}>
              <Globe className="w-4 h-4 mr-2" />
              Manage NFC Pages
            </Link>
          </Button>
          <Button onClick={() => setShowCreationModal(true)}>
            <PlusCircle className="w-4 h-4 mr-2" />
            Create Bio Link Page
          </Button>
        </div>
      </div>

      {/* Enhanced Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="pages">Bio Link Pages</TabsTrigger>
          <TabsTrigger value="videos">Videos</TabsTrigger>
          <TabsTrigger value="contact">Contact Methods</TabsTrigger>
          <TabsTrigger value="chatbot">Chatbot</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Bio Link Pages Tab */}
        <TabsContent value="pages" className="space-y-6">
          {/* Filter Section */}
          <div className="flex items-center gap-4">
            <Label htmlFor="type-filter">Filter by type:</Label>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {linkTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Badge variant="outline">{filteredLinks.length} pages</Badge>
          </div>

          {/* Links Grid */}
          {isLoading ? (
            <div className="grid gap-4">
              {[1, 2, 3].map(i => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-slate-200 rounded-lg"></div>
                        <div className="space-y-2">
                          <div className="w-32 h-4 bg-slate-200 rounded"></div>
                          <div className="w-48 h-3 bg-slate-200 rounded"></div>
                          <div className="flex gap-2">
                            <div className="w-16 h-3 bg-slate-200 rounded"></div>
                            <div className="w-16 h-3 bg-slate-200 rounded"></div>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <div className="w-16 h-8 bg-slate-200 rounded"></div>
                        <div className="w-8 h-8 bg-slate-200 rounded"></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredLinks.map(link => (
                <LinkCard 
                  key={link.id} 
                  link={link}
                  onEdit={(link) => navigate(createPageUrl(`BioLinkEditor?id=${link.id}`))}
                  onView={(link) => window.open(window.location.origin + createPageUrl(`PublicBioLink?slug=${link.slug || link.url}`), '_blank')}
                  onAnalytics={(link) => console.log('View analytics for:', link.name)}
                />
              ))}
            </div>
          )}

          {!isLoading && filteredLinks.length === 0 && (
            <div className="text-center py-12">
              <LinkIcon className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-600 mb-2">No link pages found</h3>
              <p className="text-slate-500 mb-4">
                {selectedType === 'all' 
                  ? 'Start by creating your first bio link page for visitors'
                  : `No pages of type ${linkTypes.find(t => t.value === selectedType)?.label}`
                }
              </p>
              <Button onClick={() => setShowCreationModal(true)}>
                <PlusCircle className="w-4 h-4 mr-2" />
                Create Your First Bio Link Page
              </Button>
            </div>
          )}
        </TabsContent>

        {/* Videos Tab */}
        <TabsContent value="videos" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-md font-semibold">Video Integration</h4>
              <p className="text-sm text-slate-600">Add welcome videos and virtual tours to your bio link pages</p>
            </div>
            <Button>
              <PlusCircle className="w-4 h-4 mr-2" />
              Add Video
            </Button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {demoLinktreeFeatures.videos.map(video => (
              <Card key={video.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="aspect-video bg-slate-100 rounded-lg mb-3 relative overflow-hidden">
                    <img 
                      src={video.thumbnail}
                      alt={video.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <Play className="w-8 h-8 text-white" />
                    </div>
                    <Badge className="absolute top-2 right-2 bg-black/60 text-white border-0">
                      {video.duration}
                    </Badge>
                  </div>
                  <h5 className="font-semibold text-sm mb-1">{video.name}</h5>
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>{video.views} views</span>
                    <Badge variant={video.enabled ? 'default' : 'secondary'} className="text-xs">
                      {video.enabled ? 'Active' : 'Disabled'}
                    </Badge>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Edit className="w-3 h-3 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm">
                      <Eye className="w-3 h-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Contact Methods Tab */}
        <TabsContent value="contact" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-md font-semibold">Direct Contact Integration</h4>
              <p className="text-sm text-slate-600">Enable visitors to call, text, or email directly from your bio link pages</p>
            </div>
            <Button>
              <PlusCircle className="w-4 h-4 mr-2" />
              Add Contact Method
            </Button>
          </div>

          <div className="grid gap-4">
            {demoLinktreeFeatures.contactMethods.map(contact => (
              <Card key={contact.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        contact.type === 'phone' ? 'bg-green-50' :
                        contact.type === 'sms' ? 'bg-blue-50' : 'bg-purple-50'
                      }`}>
                        {contact.type === 'phone' ? (
                          <Phone className={`w-5 h-5 ${
                            contact.type === 'phone' ? 'text-green-600' :
                            contact.type === 'sms' ? 'text-blue-600' : 'text-purple-600'
                          }`} />
                        ) : contact.type === 'sms' ? (
                          <MessageSquare className="w-5 h-5 text-blue-600" />
                        ) : (
                          <Mail className="w-5 h-5 text-purple-600" />
                        )}
                      </div>
                      <div>
                        <h5 className="font-semibold text-sm">{contact.label}</h5>
                        <p className="text-xs text-slate-600">{contact.value}</p>
                        <Badge variant={contact.enabled ? 'default' : 'secondary'} className="text-xs mt-1">
                          {contact.enabled ? 'Active' : 'Disabled'}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Switch checked={contact.enabled} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Chatbot Tab */}
        <TabsContent value="chatbot" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-md font-semibold">Church Chatbot for Third Party Users</h4>
              <p className="text-sm text-slate-600">Configure your church's AI chatbot for website visitors, bio links, and connection buttons</p>
            </div>
            <Switch checked={demoLinktreeFeatures.chatbotIntegration.enabled} />
          </div>

          <Card>
            <CardContent className="p-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label>Chatbot Name</Label>
                    <Input value={demoLinktreeFeatures.chatbotIntegration.name} />
                    <p className="text-xs text-slate-500 mt-1">This name appears to website visitors</p>
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea 
                      value={demoLinktreeFeatures.chatbotIntegration.description}
                      rows={3}
                    />
                    <p className="text-xs text-slate-500 mt-1">Shown to visitors when they interact with your chatbot</p>
                  </div>
                  <div>
                    <Label>Button Text</Label>
                    <Input value={demoLinktreeFeatures.chatbotIntegration.buttonText} />
                  </div>
                  <div>
                    <Label>Primary Agent</Label>
                    <Select defaultValue="general_assistant">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general_assistant">General Church Assistant</SelectItem>
                        <SelectItem value="visitor_follow_up">Visitor Follow-Up Specialist</SelectItem>
                        <SelectItem value="pastoral_care_assistant">Pastoral Care Assistant</SelectItem>
                        <SelectItem value="prayer_request_manager">Prayer Request Manager</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-slate-500 mt-1">The main AI agent that will respond to visitor questions</p>
                  </div>
                  <div className="flex gap-2">
                    <Button className="flex-1">
                      <Save className="w-4 h-4 mr-2" />
                      Save Settings
                    </Button>
                    <Button variant="outline">
                      <Eye className="w-4 h-4 mr-2" />
                      Test Chatbot
                    </Button>
                  </div>
                </div>
                <div className="bg-slate-50 rounded-lg p-4">
                  <h5 className="font-semibold mb-3">Visitor Experience Preview</h5>
                  <div className="bg-white rounded-lg border p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <ConversationAvatar 
                        avatar={demoLinktreeFeatures.chatbotIntegration.avatar}
                        name="Assistant"
                        isUser={false}
                      />
                      <div>
                        <p className="font-semibold text-sm">{demoLinktreeFeatures.chatbotIntegration.name}</p>
                        <p className="text-xs text-slate-600">{demoLinktreeFeatures.chatbotIntegration.description}</p>
                      </div>
                    </div>
                    <Button 
                      className="w-full" 
                      style={{ backgroundColor: '#3B82F6', color: '#FFFFFF' }}
                    >
                      <MessageSquare className="w-4 h-4 mr-2" />
                      {demoLinktreeFeatures.chatbotIntegration.buttonText}
                    </Button>
                    <div className="text-xs text-slate-500 space-y-1">
                      <p>• Powered by {client?.ai_settings?.enabled_agents?.length || 8} AI agents</p>
                      <p>• Trained on your church's information</p>
                      <p>• Available on bio links, connection widgets, and website embeds</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Deployment Options</CardTitle>
              <CardDescription>How visitors will access your church chatbot</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <Card className="border-dashed">
                  <CardContent className="p-4 text-center">
                    <Globe className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <h6 className="font-semibold text-sm mb-1">Website Embed</h6>
                    <p className="text-xs text-slate-600 mb-3">Add chatbot to any website page</p>
                    <Button variant="outline" size="sm" className="w-full">
                      <Code className="w-3 h-3 mr-1" />
                      Get Embed Code
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-dashed">
                  <CardContent className="p-4 text-center">
                    <Smartphone className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <h6 className="font-semibold text-sm mb-1">Bio Link Pages</h6>
                    <p className="text-xs text-slate-600 mb-3">Integrated into all bio links</p>
                    <Button variant="outline" size="sm" className="w-full">
                      <LinkIcon className="w-3 h-3 mr-1" />
                      Auto-enabled
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-dashed">
                  <CardContent className="p-4 text-center">
                    <MessageSquare className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                    <h6 className="font-semibold text-sm mb-1">Connection Button</h6>
                    <p className="text-xs text-slate-600 mb-3">QR codes and widgets</p>
                    <Button variant="outline" size="sm" className="w-full">
                      <QrCode className="w-3 h-3 mr-1" />
                      Available
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div>
            <h4 className="text-md font-semibold">Linktree Analytics</h4>
            <p className="text-sm text-slate-600">Track visitor engagement across all your bio link features</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Mouse className="w-4 h-4 text-blue-600" />
                  <div>
                    <p className="text-xs text-slate-600">Total Link Clicks</p>
                    <p className="text-lg font-bold">1,247</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Play className="w-4 h-4 text-purple-600" />
                  <div>
                    <p className="text-xs text-slate-600">Video Plays</p>
                    <p className="text-lg font-bold">589</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-green-600" />
                  <div>
                    <p className="text-xs text-slate-600">Contact Interactions</p>
                    <p className="text-lg font-bold">134</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-orange-600" />
                  <div>
                    <p className="text-xs text-slate-600">Chatbot Sessions</p>
                    <p className="text-lg font-bold">78</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Top Performing Pages</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {bioLinks.slice(0, 3).map((link, index) => (
                  <div key={link.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="w-6 h-6 rounded-full p-0 flex items-center justify-center">
                        {index + 1}
                      </Badge>
                      <div>
                        <p className="font-semibold text-sm">{link.name}</p>
                        <p className="text-xs text-slate-600">{link.url}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-sm">{link.clicks} clicks</p>
                      <p className="text-xs text-slate-600">{link.links} links</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Creation Modal */}
      <LinkCreationModal 
        isOpen={showCreationModal}
        onClose={() => setShowCreationModal(false)}
        onCreateLink={handleCreateLink}
      />
    </div>
  );
};

const VideoManagement = ({ videos, onUploadVideo }) => {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredVideos = selectedCategory === 'all' 
    ? videos 
    : videos.filter(video => (video.category || video.type) === selectedCategory);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Video Library</h3>
          <p className="text-sm text-slate-600">Manage welcome videos and engaging content for visitors</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <BarChart2 className="w-4 h-4 mr-2" />
            Video Analytics
          </Button>
          <Button onClick={() => setShowUploadModal(true)}>
            <PlusCircle className="w-4 h-4 mr-2" />
            Add Video
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredVideos.map(video => (
          <Card key={video.id} className="hover:shadow-md transition-shadow group">
            <div className="aspect-video bg-slate-100 rounded-t-lg relative overflow-hidden">
              <img 
                src={video.thumbnail} 
                alt={video.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button variant="secondary" size="sm" className="bg-white/90 hover:bg-white">
                  <Play className="w-4 h-4 mr-2" />
                  Preview
                </Button>
              </div>
              <Badge className="absolute top-2 left-2 bg-black/60 text-white border-0">
                {video.duration}
              </Badge>
              <Badge variant="outline" className="absolute top-2 right-2 bg-white/90">
                {video.category || video.type}
              </Badge>
            </div>
            <CardContent className="p-4">
              <h4 className="font-semibold text-sm">{video.name}</h4>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">{video.views} views</Badge>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem>
                      <Eye className="w-4 h-4 mr-2" />
                      Preview
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Code className="w-4 h-4 mr-2" />
                      Embed Code
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <VideoUploadModal 
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUploadVideo={onUploadVideo}
      />
    </div>
  );
};

// System Settings Modal Component
const SystemSettingsModal = ({ isOpen, onClose, systemData, onUpdateSettings }) => {
  const [settings, setSettings] = useState({
    autoPublish: true,
    enableAnalytics: true,
    defaultFlowMode: 'conversational',
    requireApproval: false,
    enableNotifications: true,
    maxFileSize: 10,
    allowGuestSubmissions: true,
    retentionPeriod: 365,
    ...systemData?.settings
  });

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    onUpdateSettings(settings);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Plan Your Visit System Settings
          </DialogTitle>
          <DialogDescription>
            Configure global settings for your visitor experience system
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* General Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">General Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Auto-publish new flows</Label>
                  <p className="text-sm text-slate-600">Automatically make new flows public when created</p>
                </div>
                <Switch 
                  checked={settings.autoPublish}
                  onCheckedChange={(value) => handleSettingChange('autoPublish', value)}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <Label>Enable analytics tracking</Label>
                  <p className="text-sm text-slate-600">Track visitor interactions and form submissions</p>
                </div>
                <Switch 
                  checked={settings.enableAnalytics}
                  onCheckedChange={(value) => handleSettingChange('enableAnalytics', value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Default flow mode</Label>
                <Select 
                  value={settings.defaultFlowMode} 
                  onValueChange={(value) => handleSettingChange('defaultFlowMode', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="conversational">Conversational</SelectItem>
                    <SelectItem value="traditional">Traditional Form</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Content Moderation */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Content Moderation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Require approval for submissions</Label>
                  <p className="text-sm text-slate-600">Manual review before processing visitor forms</p>
                </div>
                <Switch 
                  checked={settings.requireApproval}
                  onCheckedChange={(value) => handleSettingChange('requireApproval', value)}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <Label>Allow guest submissions</Label>
                  <p className="text-sm text-slate-600">Accept forms without user registration</p>
                </div>
                <Switch 
                  checked={settings.allowGuestSubmissions}
                  onCheckedChange={(value) => handleSettingChange('allowGuestSubmissions', value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Max file upload size (MB)</Label>
                <Input 
                  type="number" 
                  value={settings.maxFileSize}
                  onChange={(e) => handleSettingChange('maxFileSize', parseInt(e.target.value))}
                  min="1" 
                  max="50"
                />
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Notifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Enable email notifications</Label>
                  <p className="text-sm text-slate-600">Get notified of new submissions and activity</p>
                </div>
                <Switch 
                  checked={settings.enableNotifications}
                  onCheckedChange={(value) => handleSettingChange('enableNotifications', value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Data Management */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Data Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Data retention period (days)</Label>
                <p className="text-sm text-slate-600">How long to keep visitor data before automatic cleanup</p>
                <Select 
                  value={settings.retentionPeriod.toString()} 
                  onValueChange={(value) => handleSettingChange('retentionPeriod', parseInt(value))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 days</SelectItem>
                    <SelectItem value="90">90 days</SelectItem>
                    <SelectItem value="180">6 months</SelectItem>
                    <SelectItem value="365">1 year</SelectItem>
                    <SelectItem value="730">2 years</SelectItem>
                    <SelectItem value="-1">Never delete</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" />
            Save Settings
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default function PlanYourVisit() {
  const [systemData, setSystemData] = useState(demoSystemData);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [qrDialog, setQrDialog] = useState({ open: false, data: null });
  const [showSystemSettings, setShowSystemSettings] = useState(false);
  const navigate = useNavigate();

  const handleCreateFlow = () => {
    navigate('/FlowBuilder');
  };

  const handleEditFlow = (flowId) => {
    navigate(`/FlowBuilder/${flowId}`);
  };

  const handleCreateQR = () => {
    setQrDialog({ open: true, data: null });
  };

  const handleUploadVideo = (videoData) => {
    setSystemData(prev => ({
      ...prev,
      videos: [...prev.videos, videoData]
    }));
  };

  const handleCreateWidget = (widgetData) => {
    setSystemData(prev => ({
      ...prev,
      widgets: [...prev.widgets, widgetData]
    }));
  };

  const handleCreateLink = (linkData) => {
    setSystemData(prev => ({
      ...prev,
      bioLinks: [...prev.bioLinks, linkData]
    }));
  };

  const systemStatus = {
    flows: systemData.flows.length,
    qrCodes: systemData.qrCodes.length,
    videos: systemData.videos.length,
    widgets: systemData.widgets.length,
    bioLinks: systemData.bioLinks.length
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
            <Route className="w-8 h-8 text-blue-600" />
            Plan Your Visit System
          </h1>
          <p className="text-slate-600 mt-1">
            Comprehensive visitor experience management dashboard
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" asChild>
            <Link to={createPageUrl('PublicPlanYourVisit')}>
              <Eye className="w-4 h-4 mr-2" />
              View Public Page
            </Link>
          </Button>
          <Button onClick={() => setShowSystemSettings(true)}>
            <Settings className="w-4 h-4 mr-2" />
            System Settings
          </Button>
        </div>
      </div>

      {/* System Status Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="text-center">
          <CardContent className="p-4">
            <ClipboardList className="w-6 h-6 mx-auto text-blue-600 mb-2" />
            <p className="text-2xl font-bold">{systemStatus.flows}</p>
            <p className="text-xs text-slate-600">Active Flows</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-4">
            <QrCode className="w-6 h-6 mx-auto text-green-600 mb-2" />
            <p className="text-2xl font-bold">{systemStatus.qrCodes}</p>
            <p className="text-xs text-slate-600">QR Codes</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-4">
            <Video className="w-6 h-6 mx-auto text-purple-600 mb-2" />
            <p className="text-2xl font-bold">{systemStatus.videos}</p>
            <p className="text-xs text-slate-600">Videos</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-4">
            <Smartphone className="w-6 h-6 mx-auto text-orange-600 mb-2" />
            <p className="text-2xl font-bold">{systemStatus.widgets}</p>
            <p className="text-xs text-slate-600">Widgets</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-4">
            <LinkIcon className="w-6 h-6 mx-auto text-red-600 mb-2" />
            <p className="text-2xl font-bold">{systemStatus.bioLinks}</p>
            <p className="text-xs text-slate-600">Bio Links</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-7">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="flows">Flows</TabsTrigger>
          <TabsTrigger value="qrcodes">QR Codes</TabsTrigger>
          <TabsTrigger value="videos">Videos</TabsTrigger>
          <TabsTrigger value="chatbot">Chatbot</TabsTrigger>
          <TabsTrigger value="widgets">Widgets</TabsTrigger>
          <TabsTrigger value="links">Links</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart2 className="w-5 h-5" />
                Analytics Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AnalyticsOverview analytics={systemData.analytics} />
            </CardContent>
          </Card>

          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common tasks and shortcuts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <QuickActionCard
                  icon={PlusCircle}
                  title="Create New Flow"
                  description="Build a new visitor interaction flow"
                  onClick={handleCreateFlow}
                />
                <QuickActionCard
                  icon={QrCode}
                  title="Generate QR Code"
                  description="Create QR codes for visitor engagement"
                  onClick={handleCreateQR}
                />
                <QuickActionCard
                  icon={Video}
                  title="Add Welcome Video"
                  description="Upload videos for visitor experience"
                  onClick={handleUploadVideo}
                />
                <QuickActionCard
                  icon={Palette}
                  title="Customize Branding"
                  description="Update visitor experience branding"
                  onClick={() => navigate(createPageUrl('ChurchBranding'))}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest visitor system updates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Plan Your Visit flow updated</p>
                    <p className="text-xs text-slate-600">2 hours ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <QrCode className="w-4 h-4 text-blue-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">New QR code generated</p>
                    <p className="text-xs text-slate-600">5 hours ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <Video className="w-4 h-4 text-purple-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Welcome video uploaded</p>
                    <p className="text-xs text-slate-600">1 day ago</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Flows Tab */}
        <TabsContent value="flows">
          <FlowManagement 
            flows={systemData.flows}
            onCreateFlow={handleCreateFlow}
            onEditFlow={handleEditFlow}
            videos={systemData.videos}
          />
        </TabsContent>

        {/* QR Codes Tab */}
        <TabsContent value="qrcodes">
          <QRCodeManagement 
            qrCodes={systemData.qrCodes}
            onCreateQR={handleCreateQR}
            flows={systemData.flows}
          />
        </TabsContent>

        {/* Videos Tab */}
        <TabsContent value="videos">
          <VideoManagement 
            videos={systemData.videos}
            onUploadVideo={handleUploadVideo}
          />
        </TabsContent>

        {/* Chatbot Tab */}
        <TabsContent value="chatbot" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="w-5 h-5" />
                Plan Your Visit Chatbot Customization
              </CardTitle>
              <CardDescription>
                Customize the avatar and messaging for your Plan Your Visit chatbot experience
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Avatar Customization Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <UserIcon className="w-5 h-5" />
                  Chatbot Avatar & Logo
                </h3>
                <AvatarCustomization 
                  selectedAvatar={systemData.chatbot?.avatar}
                  onSelect={(avatar) => {
                    setSystemData(prev => ({
                      ...prev,
                      chatbot: {
                        ...(prev.chatbot || {}),
                        avatar: avatar
                      }
                    }));
                    toast.success('Chatbot avatar updated!');
                  }}
                />
              </div>

              <Separator />

              {/* Messaging Customization Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Messaging & Tone
                </h3>
                <MessagingCustomization 
                  selectedTone={systemData.chatbot?.messagingTone}
                  customMessages={systemData.chatbot?.customMessages}
                  onToneSelect={(tone) => {
                    setSystemData(prev => ({
                      ...prev,
                      chatbot: {
                        ...(prev.chatbot || {}),
                        messagingTone: tone
                      }
                    }));
                    toast.success('Chatbot messaging tone updated!');
                  }}
                  onCustomMessageUpdate={(messages) => {
                    setSystemData(prev => ({
                      ...prev,
                      chatbot: {
                        ...(prev.chatbot || {}),
                        customMessages: messages
                      }
                    }));
                    toast.success('Custom messages updated!');
                  }}
                />
              </div>

              <Separator />

              {/* Live Preview Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Eye className="w-5 h-5" />
                  Live Preview
                </h3>
                <Card className="bg-slate-50">
                  <CardContent className="p-4">
                    <div className="max-w-md mx-auto">
                      <ConversationalFlowRunner 
                        flow={{
                          id: 'chatbot-preview',
                          name: 'Plan Your Visit - Preview',
                          steps: [
                            {
                              id: 'preview_step',
                              label: 'Welcome Message',
                              message: systemData.chatbot?.customMessages?.greeting || 
                                      systemData.chatbot?.messagingTone?.examples?.greeting ||
                                      "Hi there! I'm excited to help you plan your visit to our church family.",
                              fields: [
                                {
                                  id: 'preview_name',
                                  label: 'What\'s your name?',
                                  inputType: 'text',
                                  required: false,
                                  placeholder: 'Enter your name'
                                }
                              ]
                            }
                          ]
                        }}
                        conversationSettings={{
                          avatar: systemData.chatbot?.avatar,
                          messagingTone: systemData.chatbot?.messagingTone
                        }}
                        isPreview={true}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Widgets Tab */}
        <TabsContent value="widgets">
          <WidgetManagement 
            widgets={systemData.widgets}
            onCreateWidget={handleCreateWidget}
          />
        </TabsContent>

        {/* Links Tab */}
        <TabsContent value="links">
          <LinkManagement 
            onCreateLink={handleCreateLink}
          />
        </TabsContent>
      </Tabs>

      {/* QR Code Dialog */}
      <Dialog open={qrDialog.open} onOpenChange={(open) => setQrDialog({ open, data: null })}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Generate QR Code</DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <QRCodeGenerator 
              url="https://demo-church.com/visit"
              onSaveSettings={(settings) => {
                console.log('QR settings:', settings);
                toast.success('QR code generated successfully!');
                setQrDialog({ open: false, data: null });
              }}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* System Settings Modal */}
      <SystemSettingsModal 
        isOpen={showSystemSettings}
        onClose={() => setShowSystemSettings(false)}
        systemData={systemData}
        onUpdateSettings={(newSettings) => {
          setSystemData(prev => ({
            ...prev,
            settings: { ...prev.settings, ...newSettings }
          }));
          toast.success('System settings updated successfully!');
        }}
      />
    </div>
  );
}