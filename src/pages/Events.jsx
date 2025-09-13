
import React, { useState, useEffect, useCallback } from 'react';
import { Event, Client, User, WebsitePage } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription as DialogDescriptionComponent,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Calendar,
  Plus,
  Users,
  BarChart3,
  Edit,
  QrCode,
  AlertTriangle,
  Settings,
  CreditCard,
  Trash2,
  Code,
  Copy,
  Share2,
  MoreVertical,
  Sparkles,
  Wand2,
  Loader2,
  LayoutTemplate,
  FileDown
} from 'lucide-react';
import { format, isPast } from 'date-fns';

import { toast } from 'sonner';
import { InvokeLLM } from '@/api/integrations';
import { agentSDK } from '@/agents';

import EventForm from '../components/events/EventForm';
import EventRegistrationsList from '../components/events/EventRegistrationsList';
import EventAnalytics from '../components/events/EventAnalytics';
import EventShareDialog from '../components/events/EventShareDialog';
import { generateJsonLd } from '@/api/functions';
import AgentRunner from '../components/ai/AgentRunner';
import { Textarea } from '@/components/ui/textarea';

import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [client, setClient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null); // Kept for share/JSON-LD
  // Removed showRegistrations and showAnalytics as they are replaced by specific states
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isJsonLdOpen, setIsJsonLdOpen] = useState(false);
  const [jsonLdContent, setJsonLdContent] = useState('');
  const [selectedEventForAnalytics, setSelectedEventForAnalytics] = useState(null); // New state
  const [selectedEventForRegistrations, setSelectedEventForRegistrations] = useState(null); // New state

  // Effect to load client data separately as per outline
  useEffect(() => {
    const loadClientData = async () => {
      try {
        const currentUser = await User.me();
        if(currentUser.client_id) {
          const clientData = await Client.get(currentUser.client_id);
          setClient(clientData);
        }
      } catch (e) {
        console.error("Failed to load client", e);
      }
    };
    loadClientData();
  }, []);

  // Renamed from loadData to loadEvents, now only loads events
  const loadEvents = useCallback(async () => { // Wrapped in useCallback
    setIsLoading(true);
    try {
      const currentUser = await User.me(); // Still needed for client_id
      if (!currentUser.client_id) {
        setIsLoading(false);
        return;
      }

      // Only fetch events, client is loaded by separate useEffect
      const eventData = await Event.list('-start_date');
      setEvents(eventData);
    } catch (error) {
      console.error('Failed to load events:', error);
    }
    setIsLoading(false);
  }, []); // Updated dependency array from [client] to []

  // Initial load of events
  useEffect(() => {
    loadEvents();
  }, [loadEvents]); // Updated dependencies from [client, loadEvents] to [loadEvents]

  // Renamed from handleEventSuccess to handleSave
  const handleSave = () => {
    setShowEventForm(false);
    setEditingEvent(null);
    loadEvents();
  };

  // Renamed from handleEditEvent to handleEdit
  const handleEdit = (event) => {
    setEditingEvent(event);
    setShowEventForm(true);
  };

  // Renamed from handleDeleteEvent to handleDelete
  const handleDelete = async (eventId) => {
    if (window.confirm("Are you sure you want to delete this event? This will also delete all associated registrations and cannot be undone.")) {
      try {
        await Event.delete(eventId);
        loadEvents();
        toast.success("Event deleted successfully.");
      } catch (error) {
        console.error("Failed to delete event:", error);
        toast.error("Failed to delete event. Please try again.");
      }
    }
  };

  const handleViewRegistrations = (event) => {
    setSelectedEventForRegistrations(event); // Updated state
  };

  const handleViewAnalytics = (event) => {
    setSelectedEventForAnalytics(event); // Updated state
  };

  // Renamed from handleShareEvent to handleShare, and uses isShareOpen
  const handleShare = (event) => {
    setSelectedEvent(event); // Kept selectedEvent for sharing as per outline implied
    setIsShareOpen(true);
  };

  const handleGetJsonLd = async (eventId) => {
    try {
      const { data } = await generateJsonLd({ entity_type: 'Event', entity_id: eventId });
      setJsonLdContent(JSON.stringify(data, null, 2));
      setIsJsonLdOpen(true);
    } catch (error) {
      console.error("Failed to generate JSON-LD:", error);
      toast.error("Failed to generate SEO markup. Please try again.");
    }
  };

  const copyJsonLd = () => {
    navigator.clipboard.writeText(jsonLdContent);
    toast.success('JSON-LD copied to clipboard!');
  };

  const getEventStatus = (event) => {
    if (!event.is_active) return { label: 'Inactive', color: 'bg-gray-100 text-gray-800' };
    if (isPast(new Date(event.start_date))) return { label: 'Past', color: 'bg-gray-100 text-gray-800' };
    if (isPast(new Date(event.registration_deadline || event.start_date))) return { label: 'Registration Closed', color: 'bg-orange-100 text-orange-800' };
    return { label: 'Active', color: 'bg-green-100 text-green-800' };
  };

  const hasPaymentSetup = client?.payment_settings?.paypal_client_id || client?.payment_settings?.stripe_api_key;

  // Separate events by status
  const activeEvents = events.filter(event => new Date(event.start_date) >= new Date() && event.is_active);
  const pastEvents = events.filter(e => isPast(new Date(e.start_date)));
  const draftEvents = events.filter(e => !e.is_active);

  const agentContext = {
      upcoming_events: activeEvents.map(e => ({ name: e.name, date: e.start_date, registrations: e.total_registrations })),
      church_name: client?.name
  };

  const embedCode = client ? `<div id="heroos-calendar-container"></div><script src="${window.location.origin}/api/functions/calendarWidgetScript?client_id=${client.id}" async defer></script>` : "";

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Updated Header Section */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Events & Registrations</h1>
          <p className="text-slate-600 mt-1">Manage all your church events, from Sunday services to special conferences.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to={createPageUrl('CampsAndMissions')}>
            <Button variant="outline">
              Add Camp/Mission
            </Button>
          </Link>
          <Button onClick={() => setShowEventForm(true)} className="gap-2 bg-gradient-to-r from-blue-600 to-teal-600">
            <Plus className="w-4 h-4 mr-2" /> Add Event
          </Button>
        </div>
      </div>
      
      {/* Payment Setup Warning */}
      {!hasPaymentSetup && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-amber-800">Payment Setup Required</h3>
                <p className="text-amber-700 text-sm mt-1">
                  To sell tickets for events, you'll need to configure your PayPal or Stripe settings first.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 text-amber-700 border-amber-300 hover:bg-amber-100"
                  asChild
                >
                  <a href={createPageUrl("PaymentSettings")}>
                    <CreditCard className="w-4 h-4 mr-2" />
                    Configure Payment Settings
                  </a>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Calendar Website Embed */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="w-5 h-5" />
            Calendar Website Embed
          </CardTitle>
          <CardDescription>
            Copy and paste this code into your website to display an interactive church calendar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea value={embedCode} readOnly className="font-mono text-sm" rows={3} />
          <Button variant="outline" size="sm" className="mt-2" onClick={() => navigator.clipboard.writeText(embedCode)}>
            <Copy className="w-4 h-4 mr-2" /> Copy Embed Code
          </Button>
        </CardContent>
      </Card>

      {/* Tabbed Content */}
      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="active" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Active ({activeEvents.length})
          </TabsTrigger>
          <TabsTrigger value="past" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" /> {/* Changed to BarChart3 */}
            Past Events ({pastEvents.length})
          </TabsTrigger>
          <TabsTrigger value="drafts" className="flex items-center gap-2">
            <Edit className="w-4 h-4" />
            Drafts ({draftEvents.length})
          </TabsTrigger>
          <TabsTrigger value="all" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            All Events ({events.length})
          </TabsTrigger>
        </TabsList>

        {/* Active Events Tab */}
        <TabsContent value="active" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-slate-800">Active Events</h2>
            <p className="text-sm text-slate-500">{activeEvents.length} events accepting registrations</p>
          </div>

          {activeEvents.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="p-12 text-center">
                <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No Active Events</h3>
                <p className="text-slate-500 mb-4">
                  Create your first event to start accepting registrations.
                </p>
                <Button onClick={() => setShowEventForm(true)} className="gap-2">
                  <Plus className="w-4 h-4" />
                  Create Your First Event
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {activeEvents.map(event => (
                <EventCard
                  key={event.id}
                  event={event}
                  onEdit={handleEdit}
                  onViewRegistrations={handleViewRegistrations}
                  onViewAnalytics={handleViewAnalytics}
                  onShare={handleShare}
                  onDelete={handleDelete}
                  onGetJsonLd={handleGetJsonLd}
                  getEventStatus={getEventStatus}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Past Events Tab */}
        <TabsContent value="past" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-slate-800">Past Events</h2>
            <p className="text-sm text-slate-500">{pastEvents.length} completed events</p>
          </div>

          {pastEvents.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="p-12 text-center">
                <BarChart3 className="w-12 h-12 text-slate-300 mx-auto mb-4" /> {/* Changed to BarChart3 */}
                <h3 className="text-lg font-medium text-slate-900 mb-2">No Past Events</h3>
                <p className="text-slate-500">Past events will appear here for analytics and review.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {pastEvents.map(event => (
                <EventCard
                  key={event.id}
                  event={event}
                  onEdit={handleEdit}
                  onViewRegistrations={handleViewRegistrations}
                  onViewAnalytics={handleViewAnalytics}
                  onShare={handleShare}
                  onDelete={handleDelete}
                  onGetJsonLd={handleGetJsonLd}
                  getEventStatus={getEventStatus}
                  isPast={true}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Draft Events Tab */}
        <TabsContent value="drafts" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-slate-800">Draft Events</h2>
            <p className="text-sm text-slate-500">{draftEvents.length} unpublished events</p>
          </div>

          {draftEvents.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="p-12 text-center">
                <Edit className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No Draft Events</h3>
                <p className="text-slate-500">Draft events you're working on will appear here.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {draftEvents.map(event => (
                <EventCard
                  key={event.id}
                  event={event}
                  onEdit={handleEdit}
                  onViewRegistrations={handleViewRegistrations}
                  onViewAnalytics={handleViewAnalytics}
                  onShare={handleShare}
                  onDelete={handleDelete}
                  onGetJsonLd={handleGetJsonLd}
                  getEventStatus={getEventStatus}
                  isDraft={true}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* All Events Tab */}
        <TabsContent value="all" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-slate-800">All Events</h2>
            <p className="text-sm text-slate-500">{events.length} total events</p>
          </div>

          <div className="grid gap-4">
            {events.map(event => (
              <EventCard
                key={event.id}
                event={event}
                onEdit={handleEdit}
                onViewRegistrations={handleViewRegistrations}
                onViewAnalytics={handleViewAnalytics}
                onShare={handleShare}
                onDelete={handleDelete}
                onGetJsonLd={handleGetJsonLd}
                getEventStatus={getEventStatus}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Event Form Dialog - Now a proper Dialog component */}
      <Dialog open={showEventForm} onOpenChange={setShowEventForm}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingEvent ? 'Edit Event' : 'Create New Event'}</DialogTitle>
            <DialogDescriptionComponent>
              Fill in the details for your event. Required fields are marked with an asterisk (*).
            </DialogDescriptionComponent>
          </DialogHeader>
          {client?.id ? (
            <EventForm
              event={editingEvent}
              clientId={client.id}
              onSuccess={handleSave}
              onCancel={() => setShowEventForm(false)}
            />
          ) : (
            <div className="p-6 text-center">
              <div className="text-slate-500">Loading client data...</div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Registrations Dialog - Updated to use selectedEventForRegistrations */}
      <Dialog open={!!selectedEventForRegistrations} onOpenChange={() => setSelectedEventForRegistrations(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Event Registrations - {selectedEventForRegistrations?.name}</DialogTitle>
          </DialogHeader>
          {selectedEventForRegistrations && <EventRegistrationsList event={selectedEventForRegistrations} />}
        </DialogContent>
      </Dialog>

      {/* Analytics Dialog - Updated to use selectedEventForAnalytics */}
      <Dialog open={!!selectedEventForAnalytics} onOpenChange={() => setSelectedEventForAnalytics(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Event Analytics - {selectedEventForAnalytics?.name}</DialogTitle>
          </DialogHeader>
          {selectedEventForAnalytics && <EventAnalytics event={selectedEventForAnalytics} />}
        </DialogContent>
      </Dialog>

      {/* Share Dialog - Still uses selectedEvent */}
      <Dialog open={isShareOpen} onOpenChange={setIsShareOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Event - {selectedEvent?.name}</DialogTitle>
          </DialogHeader>
          {selectedEvent && <EventShareDialog event={selectedEvent} />}
        </DialogContent>
      </Dialog>

      {/* JSON-LD Dialog */}
      <Dialog open={isJsonLdOpen} onOpenChange={setIsJsonLdOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Event SEO Markup (JSON-LD)</DialogTitle>
            <DialogDescriptionComponent>
              Copy this code and paste it into the &lt;head&gt; section of your event's webpage for improved SEO.
            </DialogDescriptionComponent>
          </DialogHeader>
          <div className="mt-4 bg-gray-900 text-white p-4 rounded-md max-h-96 overflow-auto">
            <pre><code>{jsonLdContent}</code></pre>
          </div>
          <DialogFooter>
            <Button onClick={copyJsonLd} className="gap-2">
              <Copy className="w-4 h-4" /> Copy Code
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AgentRunner for AI Copywriter */}
      <AgentRunner
        agentName="event_promotion_copywriter"
        buttonText="AI Copywriter"
        contextData={agentContext}
        className="mt-6"
      />
    </div>
  );
}

// Event Card Component
function EventCard({ event, onEdit, onViewRegistrations, onViewAnalytics, onShare, onDelete, onGetJsonLd, getEventStatus, isPast = false, isDraft = false }) {
  const status = getEventStatus(event);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isGeneratingPage, setIsGeneratingPage] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(event.id); // Call the parent's onDelete function
    } finally {
      setIsDeleting(false);
    }
  };

  const generateLandingPage = async () => {
    setIsGeneratingPage(true);
    toast.info("AI is generating your landing page... this may take a moment.");
    try {
      // Use the agent to generate page content
      const conversation = await agentSDK.createConversation({ agent_name: 'page_builder_from_event' });
      const prompt = `Generate landing page JSON content for the event titled '${event.name}'. Event Description: '${event.description}'. Start Date: ${event.start_date}. Location: ${event.location}. ${event.image_url ? `Use the image URL: ${event.image_url}` : ''}`;

      const response = await agentSDK.addMessage(conversation, { role: 'user', content: prompt });
      const agentResponse = response.messages.find(m => m.role === 'assistant');

      let pageContent;
      try {
        // The agent's raw output might be a string that needs parsing
        pageContent = JSON.parse(agentResponse.content);
      } catch (e) {
        console.error("Failed to parse agent response JSON:", agentResponse.content);
        throw new Error("AI returned invalid content format.");
      }

      // Create a new WebsitePage with the generated content
      const newPage = await WebsitePage.create({
        client_id: event.client_id,
        title: `${event.name} Landing Page`,
        slug: `${event.name.toLowerCase().replace(/\s+/g, '-')}-${event.id.substring(0, 4)}`, // Basic slug generation
        content: pageContent,
        event_id: event.id,
        is_published: true // Default to published, can be changed in editor
      });

      toast.success("Landing page created! Redirecting to the editor...");
      window.location.href = createPageUrl(`WebsiteEditor?id=${newPage.id}`);

    } catch (error) {
      console.error("Failed to generate landing page:", error);
      toast.error("Failed to generate landing page. " + (error.message || "Please try again."));
    } finally {
      setIsGeneratingPage(false);
    }
  };


  const locationString = [event.campus, event.location].filter(Boolean).join(' - ');

  return (
    <Card className="border-0 shadow-sm bg-card hover:shadow-lg transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex flex-col lg:flex-row justify-between items-start gap-4">
          <div className="flex-1 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-semibold text-slate-900 mb-1">{event.name}</h3>
                <p className="text-slate-600">{event.description}</p>
              </div>
              <Badge className={`${status.color} border font-medium`}>
                {status.label}
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>{format(new Date(event.start_date), 'MMM d, yyyy h:mm a')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>{event.total_registrations || 0} registered</span>
              </div>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" /> {/* Changed to BarChart3 */}
                <span>${event.total_revenue?.toFixed(2) || '0.00'} revenue</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onViewRegistrations(event)}
                className="gap-2"
              >
                <Users className="w-4 h-4" />
                Registrations ({event.total_registrations || 0})
              </Button>
              {isPast && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onViewAnalytics(event)}
                  className="gap-2"
                >
                  <BarChart3 className="w-4 h-4" /> {/* Changed to BarChart3 */}
                  Analytics
                </Button>
              )}
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete} // Uses internal handleDelete
                disabled={isDeleting}
                className="gap-2"
              >
                {isDeleting ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Trash2 className="w-4 h-4" />}
                {isDeleting ? 'Deleting...' : 'Delete'}
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    More <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onEdit(event)}>
                    <Edit className="mr-2 h-4 w-4" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onGetJsonLd(event.id)}>
                    <Code className="mr-2 h-4 w-4" /> Get SEO Markup
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => { /* Placeholder for ticket config dialog */ console.log("Ticket config clicked"); }}>
                    <CreditCard className="w-4 h-4 mr-2"/>
                    Ticket Configuration
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={generateLandingPage} disabled={isGeneratingPage}>
                    {isGeneratingPage ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <LayoutTemplate className="w-4 h-4 mr-2"/>}
                    {isGeneratingPage ? 'Generating...' : 'Create Landing Page'}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => { /* Placeholder for embed code dialog */ console.log("Embed code clicked"); }}>
                    <Code className="w-4 h-4 mr-2"/>
                    Get Embed Code
                  </DropdownMenuItem>
                  {!isDraft && (
                    <DropdownMenuItem onClick={() => onShare(event)}>
                      <Share2 className="mr-2 h-4 w-4" /> Share & QR
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Ticket Types Preview */}
          {event.ticket_types && event.ticket_types.length > 0 && (
            <div className="w-full lg:w-72 bg-slate-50 rounded-lg p-4">
              <h4 className="font-medium text-slate-700 mb-2">Ticket Types</h4>
              <div className="space-y-2">
                {event.ticket_types.slice(0, 3).map((ticket, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-slate-600">{ticket.name}</span>
                    <span className="font-medium">
                      {ticket.is_free ? 'Free' : `$${ticket.price}`}
                    </span>
                  </div>
                ))}
                {event.ticket_types.length > 3 && (
                  <p className="text-xs text-slate-500">
                    +{event.ticket_types.length - 3} more ticket types
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
