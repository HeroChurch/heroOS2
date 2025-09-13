
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Client } from "@/api/entities";
import { Visit } from "@/api/entities";
import { Donation } from "@/api/entities";
import { Member } from "@/api/entities";
import { Event } from "@/api/entities";
import { SmallGroup } from "@/api/entities";
import { BaptismSignUp } from "@/api/entities";
import { PrayerRequest } from "@/api/entities";
import { VolunteerInterest } from "@/api/entities";
import { Meeting } from "@/api/entities";
import { SocialMediaInteraction } from "@/api/entities";
import { AttendanceRecord } from "@/api/entities";
import { AutomationLog } from "@/api/entities";
import { Automation } from "@/api/entities";
import { AutomationTriggerDefinition } from "@/api/entities";
import { AutomationActionDefinition } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Calendar,
  Users,
  CheckCircle,
  Clock,
  ArrowRight,
  Heart,
  UserPlus,
  MessageCircle,
  Smartphone,
  QrCode,
  Settings,
} from "lucide-react";
import { format, isToday, isTomorrow, parseISO } from "date-fns";
import { toast } from "sonner";

// Dashboard component imports
import ComprehensiveStats from "../components/dashboard/ComprehensiveStats";
import RecentActivity from "../components/dashboard/RecentActivity";
import UpcomingEvents from "../components/dashboard/UpcomingEvents";
import QuickActions from "../components/dashboard/QuickActions";
import LinkDemoData from "../components/admin/LinkDemoData";
import SupportBanner from "../components/support/SupportBanner";
import AttendanceChart from '../components/dashboard/AttendanceChart';
import AutomationActivityFeed from '../components/dashboard/AutomationActivityFeed';
import ReputationSummary from '../components/dashboard/ReputationSummary';
import { CustomizeDashboardDialog } from '../components/dashboard/CustomizeDashboardDialog';

// Custom widget components
const FocusWidget = ({
  isLoading,
  nextDayVisits,
  nextVisitDayLabel,
  todayMeetings,
  pendingBaptisms,
  pendingPrayers,
  pendingVolunteers,
  unreadSocialComments
}) => (
  <Card className="border-0 shadow-lg bg-card text-card-foreground">
    <CardHeader>
      <CardTitle className="text-xl font-bold flex items-center gap-2">
        <Clock className="w-5 h-5 text-primary" />
        Upcoming Focus
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">
      {isLoading ? (
        <p className="text-muted-foreground">Loading focus items...</p>
      ) : (
        <>
          {nextDayVisits.length > 0 && (
            <Link to={createPageUrl("Visits")} className="block hover:bg-muted p-3 rounded-lg transition-colors">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-blue-600" />
                  <span className="font-medium">{nextDayVisits.length} Confirmed Visit{nextDayVisits.length > 1 ? 's' : ''} {nextVisitDayLabel}</span>
                </div>
                <Button variant="ghost" size="sm" className="text-primary">View All <ArrowRight className="w-4 h-4 ml-1" /></Button>
              </div>
            </Link>
          )}

          {todayMeetings.length > 0 && (
            <Link to={createPageUrl("PastorScheduling")} className="block hover:bg-muted p-3 rounded-lg transition-colors">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-teal-600" />
                  <span className="font-medium">{todayMeetings.length} leadership meeting{todayMeetings.length > 1 ? 's' : ''} scheduled for today</span>
                </div>
                <Button variant="ghost" size="sm" className="text-primary">View Schedule <ArrowRight className="w-4 h-4 ml-1" /></Button>
              </div>
            </Link>
          )}

          {pendingBaptisms.length > 0 && (
            <Link to={createPageUrl("Baptism")} className="block hover:bg-muted p-3 rounded-lg transition-colors">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Heart className="w-5 h-5 text-purple-600" />
                  <span className="font-medium">{pendingBaptisms.length} baptism request{pendingBaptisms.length > 1 ? 's' : ''} to review</span>
                </div>
                <Button variant="ghost" size="sm" className="text-primary">Review <ArrowRight className="w-4 h-4 ml-1" /></Button>
              </div>
            </Link>
          )}

          {pendingPrayers.length > 0 && (
            <Link to={createPageUrl("PrayerRequests")} className="block hover:bg-muted p-3 rounded-lg transition-colors">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Heart className="w-5 h-5 text-green-600" />
                  <span className="font-medium">{pendingPrayers.length} prayer request{pendingPrayers.length > 1 ? 's' : ''} awaiting approval</span>
                </div>
                <Button variant="ghost" size="sm" className="text-primary">Review <ArrowRight className="w-4 h-4 ml-1" /></Button>
              </div>
            </Link>
          )}

          {pendingVolunteers.length > 0 && (
            <Link to={createPageUrl("VolunteerInterest")} className="block hover:bg-muted p-3 rounded-lg transition-colors">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <UserPlus className="w-5 h-5 text-amber-600" />
                  <span className="font-medium">{pendingVolunteers.length} volunteer application{pendingVolunteers.length > 1 ? 's' : ''} to process</span>
                </div>
                <Button variant="ghost" size="sm" className="text-primary">Process <ArrowRight className="w-4 h-4 ml-1" /></Button>
              </div>
            </Link>
          )}

          {unreadSocialComments.length > 0 && (
            <Link to={createPageUrl("SocialMediaScheduler")} className="block hover:bg-muted p-3 rounded-lg transition-colors">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <MessageCircle className="w-5 h-5 text-rose-600" />
                  <span className="font-medium">{unreadSocialComments.length} unread social media interaction{unreadSocialComments.length > 1 ? 's' : ''}</span>
                </div>
                <Button variant="ghost" size="sm" className="text-primary">View Inbox <ArrowRight className="w-4 h-4 ml-1" /></Button>
              </div>
            </Link>
          )}

          {nextDayVisits.length === 0 && todayMeetings.length === 0 && pendingBaptisms.length === 0 && pendingPrayers.length === 0 && pendingVolunteers.length === 0 && unreadSocialComments.length === 0 && (
            <div className="text-center py-6">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
              <p className="text-muted-foreground">All caught up! No urgent items need attention.</p>
            </div>
          )}
        </>
      )}
    </CardContent>
  </Card>
);

const MinistryHealthWidget = ({ dashboardData, isLoading }) => (
  <Card className="border-0 shadow-lg bg-card text-card-foreground">
    <CardHeader>
      <CardTitle className="text-lg font-bold">Ministry Health</CardTitle>
    </CardHeader>
    <CardContent className="space-y-3">
      {isLoading ? (
        <p className="text-muted-foreground">Loading health stats...</p>
      ) : (
        <>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Total Members</span>
            <span className="font-semibold">{Array.isArray(dashboardData.members) ? dashboardData.members.length : 0}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Active Small Groups</span>
            <span className="font-semibold">{Array.isArray(dashboardData.smallGroups) ? dashboardData.smallGroups.filter(g => g.is_open).length : 0}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">This Month's Visitors</span>
            <span className="font-semibold">
              {Array.isArray(dashboardData.visits) ? dashboardData.visits.filter(v => {
                if (!v.created_date) return false;
                try {
                  const visitDate = new Date(v.created_date);
                  if (isNaN(visitDate.getTime())) {
                    return false;
                  }
                  const now = new Date();
                  return visitDate.getMonth() === now.getMonth() && visitDate.getFullYear() === now.getFullYear();
                } catch (e) {
                  return false;
                }
              }).length : 0}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Active Volunteers</span>
            <span className="font-semibold">{Array.isArray(dashboardData.volunteerInterests) ? dashboardData.volunteerInterests.filter(v => v.status === 'approved').length : 0}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Upcoming Meetings</span>
            <span className="font-semibold">{Array.isArray(dashboardData.meetings) ? dashboardData.meetings.filter(m => {
              if (!m.meeting_date) return false;
              try {
                const meetingDate = new Date(m.meeting_date);
                if (isNaN(meetingDate.getTime())) {
                  return false;
                }
                return meetingDate > new Date() && m.status === 'scheduled';
              } catch (e) {
                return false;
              }
            }).length : 0}</span>
          </div>
        </>
      )}
    </CardContent>
  </Card>
);

const availableWidgets = [
    { id: 'stats', name: 'Key Stats', Component: ComprehensiveStats, colSpan: 'md:col-span-4' },
    { id: 'focus', name: 'Upcoming Focus', Component: FocusWidget, colSpan: 'md:col-span-2' },
    { id: 'activity', name: 'Recent Activity', Component: RecentActivity, colSpan: 'md:col-span-2' },
    { id: 'events', name: 'Upcoming Events', Component: UpcomingEvents, colSpan: 'md:col-span-2' },
    { id: 'health', name: 'Ministry Health', Component: MinistryHealthWidget, colSpan: 'md:col-span-2' },
    { id: 'attendance', name: 'Attendance Chart', Component: AttendanceChart, colSpan: 'md:col-span-4' },
    { id: 'automations', name: 'Automation Activity', Component: AutomationActivityFeed, colSpan: 'md:col-span-2' },
    { id: 'reputation', name: 'Reputation Summary', Component: ReputationSummary, colSpan: 'md:col-span-2' },
];

const defaultWidgetLayout = ['stats', 'focus', 'activity', 'events', 'health'];

export default function Dashboard() { // Renamed from DashboardPage to Dashboard
  const [dashboardData, setDashboardData] = useState({
    visits: [],
    events: [],
    smallGroups: [],
    baptismSignUps: [],
    prayerRequests: [],
    members: [],
    volunteerInterests: [],
    meetings: [],
    socialInteractions: [],
    attendanceRecords: [],
    processedAutomationLogs: [],
  });
  const [client, setClient] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showLinker, setShowLinker] = useState(false);
  const [showMobileQR, setShowMobileQR] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [visibleWidgets, setVisibleWidgets] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Try to get user data, but handle authentication errors gracefully
      let userData = null;
      try {
        userData = await User.me();
        setUser(userData);
        setVisibleWidgets(userData.dashboard_widgets || defaultWidgetLayout);
      } catch (authError) {
        console.warn('Authentication required for full dashboard functionality:', authError.message);
        // Set default layout for unauthenticated users
        setVisibleWidgets(defaultWidgetLayout);
        setIsLoading(false);
        return;
      }

      let clientData = null;
      if (userData?.client_id) {
        clientData = await Client.get(userData.client_id);
        // REDIRECT TO SETUP WIZARD IF NOT COMPLETED
        if (clientData && !clientData.setup_completed) {
          window.location.href = createPageUrl('SetupWizard');
          return; // Stop further execution if redirecting
        }
      }

      if (clientData) {
        setShowLinker(false);
        setClient(clientData);

        const filterOptions = { client_id: clientData.id };

        const [
          visitData,
          eventData,
          smallGroupData,
          baptismData,
          prayerData,
          memberData,
          volunteerData,
          meetingData,
          socialData,
          attendanceData,
          logData,
          automationData,
          triggerData,
          actionData
        ] = await Promise.all([
          Visit.filter(filterOptions, "-created_date").catch(() => []),
          Event.filter(filterOptions, "-start_date").catch(() => []),
          SmallGroup.filter(filterOptions, "-created_date").catch(() => []),
          BaptismSignUp.filter(filterOptions, "-created_date").catch(() => [],),
          PrayerRequest.filter(filterOptions, "-created_date").catch(() => [],),
          Member.filter(filterOptions, "-created_date").catch(() => []),
          VolunteerInterest.filter(filterOptions, "-created_date").catch(() => [],),
          Meeting.filter(filterOptions, "-meeting_date").catch(() => []),
          SocialMediaInteraction.filter({ ...filterOptions, status: 'unread' }, '-timestamp').catch(() => [],),
          AttendanceRecord.filter(filterOptions, '-record_date').catch(() => [],),
          AutomationLog.filter({ "automation_id.client_id": clientData.id }, '-start_time', 10).catch(() => [],),
          Automation.filter(filterOptions).catch(() => []),
          AutomationTriggerDefinition.list().catch(() => []),
          AutomationActionDefinition.list().catch(() => []),
        ]);

        let processedLogs = [];
        if (logData.length > 0) {
          const automationMap = automationData.reduce((acc, item) => ({ ...acc, [item.id]: item }), {});
          const triggerMap = triggerData.reduce((acc, item) => ({ ...acc, [item.id]: item }), {});
          const actionMap = actionData.reduce((acc, item) => ({ ...acc, [item.id]: item }), {});

          const visitorIds = logData.map(l => l.trigger_object_id).filter(id => id);
          const [relatedVisits, relatedMembers] = await Promise.all([
            visitorIds.length > 0 ? Visit.filter({ id: { in: visitorIds } }).catch(() => []) : [],
            visitorIds.length > 0 ? Member.filter({ id: { in: visitorIds } }).catch(() => []) : []
          ]);
          const nameMap = [...relatedVisits, ...relatedMembers].reduce((acc, item) => ({
            ...acc,
            [item.id]: item.visitor_name || item.full_name || 'a record'
          }), {});

          processedLogs = logData.map(log => {
            const automation = automationMap[log.automation_id];
            if (!automation) {
              return null;
            }
            const triggerDef = triggerMap[automation.trigger_definition_id];
            if (!triggerDef) {
              return null;
            }

            return {
              ...log,
              automationName: automation.name,
              subjectName: nameMap[log.trigger_object_id] || 'a record',
              triggerName: triggerDef.name,
            };
          }).filter(Boolean);
        }

        setDashboardData({
          visits: Array.isArray(visitData) ? visitData : [],
          events: Array.isArray(eventData) ? eventData : [],
          smallGroups: Array.isArray(smallGroupData) ? smallGroupData : [],
          baptismSignUps: Array.isArray(baptismData) ? baptismData : [],
          prayerRequests: Array.isArray(prayerData) ? prayerData : [],
          members: Array.isArray(memberData) ? memberData : [],
          volunteerInterests: Array.isArray(volunteerData) ? volunteerData : [],
          meetings: Array.isArray(meetingData) ? meetingData : [],
          socialInteractions: Array.isArray(socialData) ? socialData : [],
          attendanceRecords: Array.isArray(attendanceData) ? attendanceData : [],
          processedAutomationLogs: processedLogs,
        });
      } else {
        // This path is taken if userData.client_id is missing or Client.get returns null/undefined
        setShowLinker(true);
        setDashboardData({
          visits: [], events: [], smallGroups: [], baptismSignUps: [], prayerRequests: [],
          members: [], volunteerInterests: [], meetings: [], socialInteractions: [],
          attendanceRecords: [], processedAutomationLogs: [],
        });
        setClient(null);
      }

    } catch (error) {
      console.error("Failed to load dashboard data:", error);
      // This path is taken if User.me() or Client.get throws an error
      setShowLinker(true);
      setClient(null);
      setDashboardData({
        visits: [], events: [], smallGroups: [], baptismSignUps: [], prayerRequests: [],
        members: [], volunteerInterests: [], meetings: [], socialInteractions: [],
        attendanceRecords: [], processedAutomationLogs: [],
      });
    }
    setIsLoading(false);
  };

  const handleDataLinked = () => {
    setShowLinker(false);
    loadData();
  };

  const handleSaveLayout = async (newWidgetIds) => {
      try {
          await User.updateMyUserData({ dashboard_widgets: newWidgetIds });
          toast.success("Dashboard layout saved!");
          setVisibleWidgets(newWidgetIds);
      } catch (error) {
          toast.error("Failed to save layout.");
          console.error(error);
      }
      setIsEditing(false);
  };

  const confirmedUpcomingVisits = (Array.isArray(dashboardData.visits) ? dashboardData.visits : [])
    .filter(visit => {
      if (!visit.visit_date) return false;
      const visitDate = new Date(visit.visit_date);
      return visitDate >= new Date() && visit.status === 'confirmed';
    })
    .sort((a, b) => new Date(a.visit_date).getTime() - new Date(b.visit_date).getTime());

  const nextVisitDayString = confirmedUpcomingVisits[0]?.visit_date;
  const nextDayVisits = nextVisitDayString
    ? confirmedUpcomingVisits.filter(v => {
      try {
        return format(parseISO(v.visit_date), 'yyyy-MM-dd') === format(parseISO(nextVisitDayString), 'yyyy-MM-dd')
      } catch (e) {
        console.warn("Error parsing visit date for nextDayVisits filter:", v, e);
        return false;
      }
    })
    : [];

  let nextVisitDayLabel = '';
  if (nextDayVisits.length > 0) {
    const visitDate = parseISO(nextDayVisits[0].visit_date);
    if (isToday(visitDate)) nextVisitDayLabel = 'Today';
    else if (isTomorrow(visitDate)) nextVisitDayLabel = 'Tomorrow';
    else nextVisitDayLabel = `this ${format(visitDate, 'EEEE')}`;
  }

  const todayMeetings = Array.isArray(dashboardData.meetings)
    ? dashboardData.meetings.filter(meeting => {
      try {
        return isToday(parseISO(meeting.meeting_date)) && meeting.status !== 'cancelled';
      } catch (e) {
        console.warn("Invalid meeting_date encountered for meeting:", meeting, e);
        return false;
      }
    })
    : [];

  const pendingBaptisms = Array.isArray(dashboardData.baptismSignUps)
    ? dashboardData.baptismSignUps.filter(b => b.status === 'submitted')
    : [];

  const pendingPrayers = Array.isArray(dashboardData.prayerRequests)
    ? dashboardData.prayerRequests.filter(p => p.status === 'pending')
    : [];

  const pendingVolunteers = Array.isArray(dashboardData.volunteerInterests)
    ? dashboardData.volunteerInterests.filter(v => v.status === 'submitted')
    : [];

  const unreadSocialComments = Array.isArray(dashboardData.socialInteractions)
    ? dashboardData.socialInteractions.filter(s => s.status === 'unread')
    : [];

  const upcomingEvents = Array.isArray(dashboardData.events)
    ? dashboardData.events.filter(event => {
      if (!event.start_date) return false;
      const eventDate = new Date(event.start_date);
      return eventDate >= new Date() && event.is_active;
    })
    : [];

  const staffMobileUrl = createPageUrl('StaffMobile');
  const staffMobileQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(window.location.origin + staffMobileUrl)}`;

  if (isLoading && !showLinker) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const displayedWidgets = availableWidgets.filter(w => visibleWidgets.includes(w.id));

  return (
    <div className="space-y-8 min-h-screen p-4 sm:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          {client?.branding?.logo_url && (
            <img
              src={client.branding.logo_url}
              alt={`${client.name || ''} logo`}
              className="h-12 w-12 object-contain rounded-lg"
            />
          )}
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Welcome back, {user?.full_name || user?.first_name || 'User'}
            </h1>
            <p className="text-slate-600 mt-1">
              Here's what's happening at {client?.name || 'the church'} today
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
            <QuickActions clientExists={!!client} />
            <Button variant="outline" onClick={() => setIsEditing(true)} className="gap-2">
                <Settings className="w-4 h-4"/>
                Customize
            </Button>
        </div>
      </div>

      <CustomizeDashboardDialog
        open={isEditing}
        onOpenChange={setIsEditing}
        availableWidgets={availableWidgets}
        enabledWidgets={visibleWidgets}
        onSave={handleSaveLayout}
      />

      {showLinker && <LinkDemoData onLinked={handleDataLinked} />}

      {client ? (
        <>
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <Dialog open={showMobileQR} onOpenChange={setShowMobileQR}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Smartphone className="w-4 h-4" /> Staff Mobile Access
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Staff Mobile App Access</DialogTitle>
                  <DialogDescription>
                    Scan this QR code with your phone's camera to open the Staff Mobile App view.
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4 text-center">
                  <img src={staffMobileQrUrl} alt="Staff Mobile App QR Code" className="mx-auto rounded-lg" />
                  <p className="text-sm text-muted-foreground mt-4">
                    You can also save the page to your phone's home screen for quick app-like access.
                  </p>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
            {displayedWidgets.map(({ id, Component, colSpan }) => (
              <div key={id} className={colSpan}>
                 <Component
                  data={dashboardData}
                  dashboardData={dashboardData}
                  isLoading={isLoading}
                  client={client}
                  nextDayVisits={nextDayVisits}
                  nextVisitDayLabel={nextVisitDayLabel}
                  todayMeetings={todayMeetings}
                  pendingBaptisms={pendingBaptisms}
                  pendingPrayers={pendingPrayers}
                  pendingVolunteers={pendingVolunteers}
                  unreadSocialComments={unreadSocialComments}
                  events={upcomingEvents}
                  records={dashboardData.attendanceRecords}
                  processedLogs={dashboardData.processedAutomationLogs}
                  reviews={dashboardData.socialInteractions.filter(s => s.type === 'review')}
                />
              </div>
            ))}
          </div>

          <div className="mt-8">
            <SupportBanner />
          </div>
        </>
      ) : !isLoading && !showLinker ? (
        <Card>
          <CardContent className="p-12 text-center">
            <h3 className="text-xl font-semibold text-foreground">Welcome to heroOS!</h3>
            <p className="text-muted-foreground mt-2">This user account is not connected to a church client. Please contact an administrator.</p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
