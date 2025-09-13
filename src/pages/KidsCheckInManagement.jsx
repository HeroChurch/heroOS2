
import React, { useState, useEffect, useCallback } from 'react';
import { KidsCheckIn, Client, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UploadFile } from '@/api/integrations';
import {
  Baby,
  Search,
  Filter,
  QrCode,
  CheckCircle,
  Clock,
  AlertTriangle,
  Upload,
  MonitorPlay,
  Users,
  Shield,
  Phone,
  AlertCircle,
  Download,
  Save,
  Palette,
  Printer,
  Loader2,
  X,
  Plus,
  Settings,
  ShieldCheck
} from 'lucide-react';
import { format, isToday, parseISO } from 'date-fns';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';
import CheckInCard from '../components/checkin/CheckInCard';
import ColorPicker from '../components/customization/ColorPicker';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import RoomManager from '../components/checkin/RoomManager';
import AgentRunner from '../components/ai/AgentRunner';

export default function KidsCheckInManagementPage() {
  const [checkIns, setCheckIns] = useState([]);
  const [client, setClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('today');
  const [isLoading, setIsLoading] = useState(true);
  const [config, setConfig] = useState({});
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [canAccess, setCanAccess] = useState(false);
  const [selectedCheckIns, setSelectedCheckIns] = useState([]);
  const [showRoomManager, setShowRoomManager] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (client) {
      const defaultConfig = {
        title: 'Kids Ministry Check-in',
        description: 'Welcome! Please check in your children for a safe and fun experience.',
        success_message: 'Check-in complete! Please keep your pickup tag safe.',
        logo_url: '',
        qr_config: {
          color: '#000000',
          bg_color: '#FFFFFF',
          shape: 'square',
          with_logo: true,
        },
        require_emergency_contact: true,
        show_room_assignment: true,
        auto_print_tags: false,
        send_checkout_email: false,
        available_rooms: []
      };

      const clientConfig = client.kids_checkin_config || {};
      const mergedConfig = {
        ...defaultConfig,
        ...clientConfig,
        qr_config: {
          ...defaultConfig.qr_config,
          ...(clientConfig.qr_config || {})
        }
      };

      setConfig(mergedConfig);
    }
  }, [client]);

  const loadCheckIns = useCallback(async () => {
    if (!client) return;

    try {
      let checkInData = [];
      setIsLoading(true);

      if (dateFilter === 'today') {
        const today = format(new Date(), 'yyyy-MM-dd');
        checkInData = await KidsCheckIn.filter({ check_in_date: today }, '-created_date');
      } else if (dateFilter === 'week') {
        const allCheckIns = await KidsCheckIn.list('-created_date');
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        checkInData = allCheckIns.filter(checkIn =>
          new Date(checkIn.check_in_date) >= weekAgo
        );
      } else { // 'all'
        checkInData = await KidsCheckIn.list('-created_date');
      }

      setCheckIns(checkInData);
    } catch (error) {
      console.error('Failed to load check-ins:', error);
    } finally {
      setIsLoading(false);
    }
  }, [client, dateFilter]);

  useEffect(() => {
    if (client) {
      loadCheckIns();
    }
  }, [client, loadCheckIns]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const currentUser = await User.me();

      const hasPermission = currentUser.church_role === 'church_admin' || (currentUser.permissions || []).includes('manage_kids_checkin');
      setCanAccess(hasPermission);

      if (!hasPermission) {
        setIsLoading(false);
        return;
      }

      if (!currentUser.client_id) {
        setIsLoading(false);
        console.warn("Current user has no associated client_id.");
        return;
      }

      const clientData = await Client.get(currentUser.client_id);
      setClient(clientData);
    } catch (error) {
      console.error('Failed to load initial data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckOut = async (checkInId, childIndex) => {
    try {
      const checkIn = checkIns.find(c => c.id === checkInId);
      if (!checkIn) {
        console.warn(`Check-in with ID ${checkInId} not found for checkout.`);
        return;
      }

      const updatedChildren = checkIn.children.map((child, index) =>
        index === childIndex
          ? { ...child, checked_out: true, checked_out_time: new Date().toISOString() }
          : child
      );

      const allCheckedOut = updatedChildren.every(child => child.checked_out);
      const updatedStatus = allCheckedOut ? 'completed' : 'active';

      await KidsCheckIn.update(checkInId, {
        children: updatedChildren,
        status: updatedStatus
      });

      if (allCheckedOut && config.send_checkout_email && checkIn.parent_email) {
        try {
          const { sendCheckInNotification } = await import('@/api/functions');
          await sendCheckInNotification({
            checkInId: checkInId,
            notificationType: 'bulk_check_out'
          });
        } catch (emailError) {
          console.error('Failed to send checkout email:', emailError);
        }
      }

      loadCheckIns();
    } catch (error) {
      console.error('Failed to check out child:', error);
      alert('Failed to check out child. Please try again.');
    }
  };

  const handleBulkCheckOut = async () => {
    if (selectedCheckIns.length === 0) {
      alert('Please select check-ins to process.');
      return;
    }

    if (!window.confirm(`Are you sure you want to check out ${selectedCheckIns.length} families?`)) {
      return;
    }

    try {
      const updatePromises = selectedCheckIns.map(async (checkInId) => {
        const checkIn = checkIns.find(c => c.id === checkInId);
        if (!checkIn) {
          console.warn(`Check-in with ID ${checkInId} not found for bulk checkout.`);
          return;
        }

        const updatedChildren = checkIn.children.map(child => ({
          ...child,
          checked_out: true,
          checked_out_time: new Date().toISOString()
        }));

        await KidsCheckIn.update(checkInId, {
          children: updatedChildren,
          status: 'completed'
        });

        if (config.send_checkout_email && checkIn.parent_email) {
          try {
            const { sendCheckInNotification } = await import('@/api/functions');
            await sendCheckInNotification({
              checkInId: checkInId,
              notificationType: 'bulk_check_out'
            });
          } catch (emailError) {
            console.error('Failed to send checkout email for checkInId', checkInId, ':', emailError);
          }
        }
      });

      await Promise.all(updatePromises);

      setSelectedCheckIns([]);
      await loadCheckIns();
      alert(`Successfully checked out ${selectedCheckIns.length} families.`);
    } catch (error) {
      console.error('Failed to process bulk checkout:', error);
      alert('Failed to process bulk checkout. Please try again.');
    }
  };

  const handleSelectCheckIn = (checkInId) => {
    setSelectedCheckIns(prev =>
      prev.includes(checkInId)
        ? prev.filter(id => id !== checkInId)
        : [...prev, checkInId]
    );
  };

  const handleSelectAll = () => {
    const activeIds = filteredCheckIns.filter(checkIn => checkIn.status === 'active').map(checkIn => checkIn.id);
    setSelectedCheckIns(prev =>
      prev.length === activeIds.length && activeIds.length > 0 ? [] : activeIds
    );
  };

  const handleSaveRooms = async (rooms) => {
    if (!client?.id) {
      console.error("Client ID not available to save rooms.");
      return;
    }

    try {
      const updatedConfig = {
        ...config,
        available_rooms: rooms
      };

      await Client.update(client.id, { kids_checkin_config: updatedConfig });
      setConfig(updatedConfig);
      setShowRoomManager(false);
      alert('Room configuration saved successfully!');
    } catch (error) {
      console.error('Failed to save room configuration:', error);
      alert('Failed to save room configuration. Please try again.');
    }
  };

  const handleConfigChange = (field, value) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleQrConfigChange = (field, value) => {
    setConfig(prev => ({
      ...prev,
      qr_config: {
        ...prev.qr_config,
        [field]: value
      }
    }));
  };

  const handleLogoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsUploading(true);
      try {
        const { file_url } = await UploadFile({ file });
        handleConfigChange('logo_url', file_url);
      } catch (error) {
        console.error('Upload failed:', error);
        alert('Failed to upload logo. Please try again.');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleSaveConfig = async () => {
    if (!client?.id) {
      console.error("Client ID not available to save configuration.");
      return;
    }

    setIsSaving(true);
    try {
      await Client.update(client.id, { kids_checkin_config: config });
      alert('Configuration saved successfully!');
    } catch (error) {
      console.error('Failed to save configuration:', error);
      alert('Failed to save configuration. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredCheckIns = checkIns.filter(checkIn => {
    const matchesSearch = searchTerm === '' ||
      checkIn.parent_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      checkIn.children.some(child =>
        child.name.toLowerCase().includes(searchTerm.toLowerCase())
      );

    const matchesStatus = statusFilter === 'all' || checkIn.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const activeCheckIns = filteredCheckIns.filter(checkIn => checkIn.status === 'active');
  const completedCheckIns = filteredCheckIns.filter(checkIn => checkIn.status === 'completed');

  const publicUrl = client ? `${window.location.origin}${createPageUrl(`KidsCheckIn?client_id=${client.id}`)}` : '';
  const kioskUrl = client ? createPageUrl(`KioskDisplay?client_id=${client.id}&mode=kids`) : '';

  const qrColor = config.qr_config?.color?.substring(1) || '000000';
  const qrBgColor = config.qr_config?.bg_color?.substring(1) || 'FFFFFF';

  const qrCodeUrl = publicUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(publicUrl)}&color=${qrColor}&bgcolor=${qrBgColor}&ecc=H`
    : '';

  if (!canAccess && !isLoading) {
    return (
      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-12 h-12 mx-auto text-red-600 mb-4" />
            <h2 className="text-xl font-bold text-red-800 mb-2">Access Restricted</h2>
            <p className="text-red-700">You do not have permission to manage Kids Check-in.</p>
            <p className="text-red-600 text-sm mt-1">Please contact your church administrator for access.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const agentContext = {
      church_name: client?.name,
      available_rooms: config.available_rooms || []
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Kids Check-in Management</h1>
          <p className="text-slate-600 mt-1">
            Monitor active check-ins and manage your kids ministry safely.
          </p>
        </div>
        <div className="flex gap-3">
          <AgentRunner
            agentName="kid_check_and_security_script"
            buttonText="AI Safety Scripts"
            contextData={agentContext}
          />
          <Button
            variant="outline"
            onClick={() => setShowRoomManager(true)}
            className="gap-2"
          >
            <Users className="w-4 h-4" />
            Manage Rooms
          </Button>
          <Link to={kioskUrl} target="_blank">
            <Button variant="outline" className="gap-2" disabled={!kioskUrl}>
              <MonitorPlay className="w-4 h-4" />
              Kiosk Mode
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Active Check-ins</p>
                <p className="text-2xl font-bold text-slate-900">{activeCheckIns.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Completed Today</p>
                <p className="text-2xl font-bold text-slate-900">{completedCheckIns.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Children</p>
                <p className="text-2xl font-bold text-slate-900">
                  {filteredCheckIns.reduce((sum, checkIn) => sum + checkIn.children.length, 0)}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Baby className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bulk Operations */}
      {activeCheckIns.length > 0 && (
        <Card className="border-0 shadow-sm bg-gradient-to-r from-green-50 to-emerald-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <Checkbox
                  checked={selectedCheckIns.length === activeCheckIns.length && activeCheckIns.length > 0 ? true : (selectedCheckIns.length > 0 ? 'indeterminate' : false)}
                  onCheckedChange={handleSelectAll}
                  className="border-green-600"
                />
                <div>
                  <p className="font-medium text-green-900">
                    {selectedCheckIns.length} of {activeCheckIns.length} families selected
                  </p>
                  <p className="text-sm text-green-700">
                    Select families to perform bulk check-out operations
                  </p>
                </div>
              </div>
              <Button
                onClick={handleBulkCheckOut}
                disabled={selectedCheckIns.length === 0}
                className="bg-green-600 hover:bg-green-700 gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                Check Out Selected ({selectedCheckIns.length})
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters and QR Code */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="border-0 shadow-sm bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-500" />
                  <Input
                    placeholder="Search by parent or child name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={dateFilter} onValueChange={setDateFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="all">All Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Visual Customization */}
          <div className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Palette className="w-5 h-5" /> Visuals</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="kids-checkin-logo-upload">Logo</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="file"
                      id="kids-checkin-logo-upload"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                     <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById('kids-checkin-logo-upload').click()}
                      disabled={isUploading}
                    >
                      {isUploading ? 'Uploading...' : 'Upload Logo'}
                    </Button>
                    {config.logo_url && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleConfigChange('logo_url', '')}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                  {isUploading && <p className="text-sm text-slate-500">Uploading...</p>}
                  {config.logo_url && (
                    <div className="mt-2">
                      <img src={config.logo_url} alt="Logo preview" className="h-12 object-contain bg-slate-50 p-2 rounded-lg border" />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Settings className="w-5 h-5" /> General Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="send-checkout-email">Send Checkout Email</Label>
                  <Switch
                    id="send-checkout-email"
                    checked={config.send_checkout_email}
                    onCheckedChange={(checked) => handleConfigChange('send_checkout_email', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="require-emergency-contact">Require Emergency Contact</Label>
                  <Switch
                    id="require-emergency-contact"
                    checked={config.require_emergency_contact}
                    onCheckedChange={(checked) => handleConfigChange('require_emergency_contact', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="show-room-assignment">Show Room Assignment</Label>
                  <Switch
                    id="show-room-assignment"
                    checked={config.show_room_assignment}
                    onCheckedChange={(checked) => handleConfigChange('show_room_assignment', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="auto-print-tags">Auto Print Tags</Label>
                  <Switch
                    id="auto-print-tags"
                    checked={config.auto_print_tags}
                    onCheckedChange={(checked) => handleConfigChange('auto_print_tags', checked)}
                  />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Save className="w-5 h-5" /> Save Configuration</CardTitle>
              </CardHeader>
              <CardContent>
                <Button onClick={handleSaveConfig} disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save All Changes'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* QR Code */}
        <Card className="border-0 shadow-sm bg-white/80 backdrop-blur-sm h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <QrCode className="w-5 h-5" />
              Parent Check-in
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            {qrCodeUrl ? (
              <div className="space-y-4">
                <div className="relative">
                  <img
                    src={qrCodeUrl}
                    alt="Kids Check-in QR Code"
                    className={`mx-auto ${config.qr_config?.shape === 'rounded' ? 'rounded-2xl' : ''}`}
                  />
                  {config.qr_config?.with_logo && config.logo_url && (
                    <img
                      src={config.logo_url}
                      alt="Church Logo"
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-12 w-12 bg-white p-1 rounded-md"
                    />
                  )}
                </div>
                <p className="text-sm text-slate-600">
                  Parents scan this to check in their children
                </p>
                <div className="space-y-2">
                  <Label>QR Code Color</Label>
                  <ColorPicker color={config.qr_config?.color || '#000000'} onChange={(color) => handleQrConfigChange('color', color)} />
                  <Label>QR Code Background Color</Label>
                  <ColorPicker color={config.qr_config?.bg_color || '#FFFFFF'} onChange={(color) => handleQrConfigChange('bg_color', color)} />
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="qr-with-logo"
                      checked={config.qr_config?.with_logo}
                      onCheckedChange={(checked) => handleQrConfigChange('with_logo', checked)}
                    />
                    <Label htmlFor="qr-with-logo">Show Logo in QR Code</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Label>QR Code Shape:</Label>
                    <Select value={config.qr_config?.shape || 'square'} onValueChange={(value) => handleQrConfigChange('shape', value)}>
                      <SelectTrigger className="w-[100px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="square">Square</SelectItem>
                        <SelectItem value="rounded">Rounded</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-slate-500">
                <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Loading QR Code...</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Check-ins List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-8 text-slate-500">Loading check-ins...</div>
        ) : filteredCheckIns.length === 0 ? (
          <Card className="border-0 shadow-sm">
            <CardContent className="p-12 text-center">
              <Baby className="w-16 h-16 mx-auto text-slate-300 mb-4" />
              <h3 className="text-xl font-semibold text-slate-600 mb-2">No Check-ins Found</h3>
              <p className="text-slate-500">
                {searchTerm || statusFilter !== 'all' || dateFilter !== 'today'
                  ? "No check-ins match your current filters."
                  : "No children have been checked in yet today."
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCheckIns.map((checkIn) => (
              <div key={checkIn.id} className="relative">
                {checkIn.status === 'active' && (
                  <div className="absolute top-2 left-2 z-10">
                    <Checkbox
                      checked={selectedCheckIns.includes(checkIn.id)}
                      onCheckedChange={() => handleSelectCheckIn(checkIn.id)}
                      className="bg-white border-2 border-slate-300 shadow-sm"
                    />
                  </div>
                )}
                <CheckInCard
                  checkIn={checkIn}
                  onCheckOut={handleCheckOut}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Room Manager Dialog */}
      <Dialog open={showRoomManager} onOpenChange={setShowRoomManager}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Room Management</DialogTitle>
          </DialogHeader>
          {showRoomManager && (
            <RoomManager
              rooms={config.available_rooms || []}
              onSave={handleSaveRooms}
              onCancel={() => setShowRoomManager(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
