import React, { useState, useEffect, useMemo } from 'react';
import { Client, Fund, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Loader2, DollarSign, Target, Users, TrendingUp, Calendar, Plus, Edit, Trash2, CheckCircle, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { format, addMonths, parseISO, isAfter, isBefore, isBefore as isBeforeDate } from 'date-fns';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

// Compute dynamic pledge status based on payments and dates
const computePledgeStatus = (pledge) => {
  const now = new Date();
  const amountPaid = pledge.amount_paid || 0;
  const amountPledged = pledge.amount_pledged || 0;
  
  // Check if pledge is completed (fully paid)
  if (amountPaid >= amountPledged) {
    return 'completed';
  }
  
  // Check if pledge is overdue (past due date and not fully paid)
  if (pledge.next_payment_date) {
    const nextPaymentDate = parseISO(pledge.next_payment_date);
    if (isBeforeDate(nextPaymentDate, now) && amountPaid < amountPledged) {
      return 'overdue';
    }
  }
  
  // Check if pledge is cancelled (manual status)
  if (pledge.status === 'cancelled') {
    return 'cancelled';
  }
  
  // Default to active if none of the above
  return 'active';
};

// Demo data for pledges since Pledge entity doesn't exist yet
const generateDemoPledges = (funds) => [
  {
    id: 1,
    donor_name: "John Smith",
    donor_email: "john.smith@email.com",
    fund_id: funds[0]?.id || 1,
    fund_name: funds[0]?.name || "General Fund",
    pledge_amount: 12000,
    amount_pledged: 12000,
    amount_paid: 8400,
    frequency: "monthly", // monthly, quarterly, annual, one-time
    monthly_amount: 1000,
    start_date: "2024-01-01",
    end_date: "2024-12-31",
    status: "active", // active, completed, overdue, cancelled
    last_payment_date: "2024-09-01",
    next_payment_date: "2024-10-01",
    notes: "Regular monthly supporter",
    created_at: "2024-01-01T00:00:00Z"
  },
  {
    id: 2,
    donor_name: "Sarah Johnson",
    donor_email: "sarah.j@email.com", 
    fund_id: funds[1]?.id || 2,
    fund_name: funds[1]?.name || "Building Fund",
    pledge_amount: 5000,
    amount_pledged: 5000,
    amount_paid: 5000,
    frequency: "one-time",
    monthly_amount: 0,
    start_date: "2024-03-15",
    end_date: "2024-03-15",
    status: "completed",
    last_payment_date: "2024-03-15",
    next_payment_date: null,
    notes: "Building campaign pledge - completed",
    created_at: "2024-03-15T00:00:00Z"
  },
  {
    id: 3,
    donor_name: "Michael Brown",
    donor_email: "m.brown@email.com",
    fund_id: funds[0]?.id || 1,
    fund_name: funds[0]?.name || "General Fund",
    pledge_amount: 6000,
    amount_pledged: 6000,
    amount_paid: 3000,
    frequency: "quarterly",
    monthly_amount: 0,
    start_date: "2024-01-01", 
    end_date: "2024-12-31",
    status: "overdue",
    last_payment_date: "2024-06-01",
    next_payment_date: "2024-09-01",
    notes: "Quarterly pledge - behind schedule",
    created_at: "2024-01-01T00:00:00Z"
  },
  {
    id: 4,
    donor_name: "Lisa Wilson",
    donor_email: "lisa.wilson@email.com",
    fund_id: funds[2]?.id || 3,
    fund_name: funds[2]?.name || "Missions Fund",
    pledge_amount: 2400,
    amount_pledged: 2400,
    amount_paid: 1800,
    frequency: "monthly",
    monthly_amount: 200,
    start_date: "2024-01-01",
    end_date: "2024-12-31", 
    status: "active",
    last_payment_date: "2024-09-01",
    next_payment_date: "2024-10-01",
    notes: "Missions supporter",
    created_at: "2024-01-01T00:00:00Z"
  },
  {
    id: 5,
    donor_name: "David Clark",
    donor_email: "david.clark@email.com",
    fund_id: funds[1]?.id || 2,
    fund_name: funds[1]?.name || "Building Fund",
    pledge_amount: 15000,
    amount_pledged: 15000,
    amount_paid: 10000,
    frequency: "annual",
    monthly_amount: 0,
    start_date: "2024-01-01",
    end_date: "2026-12-31",
    status: "active",
    last_payment_date: "2024-01-01",
    next_payment_date: "2025-01-01",
    notes: "Multi-year building campaign pledge",
    created_at: "2024-01-01T00:00:00Z"
  }
];

const PledgeStatsCard = ({ title, value, icon: Icon, description, color = "blue" }) => {
  const colorClasses = {
    blue: "text-blue-600",
    green: "text-green-600", 
    orange: "text-orange-600",
    purple: "text-purple-600"
  };
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${colorClasses[color] || colorClasses.blue}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
};

const PledgeStatusBadge = ({ status }) => {
  const statusConfig = {
    active: { color: "bg-green-100 text-green-800", label: "Active" },
    completed: { color: "bg-blue-100 text-blue-800", label: "Completed" },
    overdue: { color: "bg-red-100 text-red-800", label: "Overdue" },
    cancelled: { color: "bg-gray-100 text-gray-800", label: "Cancelled" }
  };
  
  const config = statusConfig[status] || statusConfig.active;
  
  return (
    <Badge className={`${config.color} border-0`}>
      {config.label}
    </Badge>
  );
};

const PledgeForm = ({ pledge = null, funds = [], onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    donor_name: pledge?.donor_name || '',
    donor_email: pledge?.donor_email || '',
    fund_id: pledge?.fund_id ? String(pledge.fund_id) : (funds[0]?.id ? String(funds[0].id) : ''),
    pledge_amount: pledge?.pledge_amount || '',
    frequency: pledge?.frequency || 'monthly',
    start_date: pledge?.start_date || format(new Date(), 'yyyy-MM-dd'),
    end_date: pledge?.end_date || format(addMonths(new Date(), 12), 'yyyy-MM-dd'),
    notes: pledge?.notes || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.donor_name || !formData.donor_email || !formData.pledge_amount) {
      toast.error("Please fill in all required fields.");
      return;
    }
    
    const pledgeData = {
      ...formData,
      fund_id: formData.fund_id, // Keep as string for consistency
      pledge_amount: parseFloat(formData.pledge_amount),
      amount_pledged: parseFloat(formData.pledge_amount),
      amount_paid: pledge?.amount_paid || 0,
      monthly_amount: formData.frequency === 'monthly' ? parseFloat(formData.pledge_amount) / 12 : 0,
      status: pledge?.status || 'active',
      fund_name: funds.find(f => String(f.id) === formData.fund_id)?.name || 'Unknown Fund'
    };
    
    onSave(pledgeData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="donor_name">Donor Name *</Label>
          <Input
            id="donor_name"
            value={formData.donor_name}
            onChange={(e) => setFormData(prev => ({ ...prev, donor_name: e.target.value }))}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="donor_email">Email *</Label>
          <Input
            id="donor_email"
            type="email"
            value={formData.donor_email}
            onChange={(e) => setFormData(prev => ({ ...prev, donor_email: e.target.value }))}
            required
          />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="fund_id">Fund</Label>
          <Select value={formData.fund_id} onValueChange={(value) => setFormData(prev => ({ ...prev, fund_id: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Select fund" />
            </SelectTrigger>
            <SelectContent>
              {funds.map(fund => (
                <SelectItem key={fund.id} value={String(fund.id)}>{fund.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="pledge_amount">Pledge Amount *</Label>
          <Input
            id="pledge_amount"
            type="number"
            step="0.01"
            value={formData.pledge_amount}
            onChange={(e) => setFormData(prev => ({ ...prev, pledge_amount: e.target.value }))}
            required
          />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="frequency">Payment Frequency</Label>
          <Select value={formData.frequency} onValueChange={(value) => setFormData(prev => ({ ...prev, frequency: value }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="quarterly">Quarterly</SelectItem>
              <SelectItem value="annual">Annual</SelectItem>
              <SelectItem value="one-time">One-time</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="start_date">Start Date</Label>
          <Input
            id="start_date"
            type="date"
            value={formData.start_date}
            onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="end_date">End Date</Label>
          <Input
            id="end_date"
            type="date"
            value={formData.end_date}
            onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
          />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
          rows={3}
        />
      </div>
      
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{pledge ? 'Update' : 'Create'} Pledge</Button>
      </DialogFooter>
    </form>
  );
};

export default function PledgeManagement() {
  const [isLoading, setIsLoading] = useState(true);
  const [client, setClient] = useState(null);
  const [funds, setFunds] = useState([]);
  const [pledges, setPledges] = useState([]);
  const [filteredPledges, setFilteredPledges] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingPledge, setEditingPledge] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const user = { client_id: "demo_client_123" }; // Demo approach like other pages
      
      // Load client and funds data
      const [clientData, fundData] = await Promise.all([
        Client.get(user.client_id).catch(() => ({ 
          id: "demo_client_123", 
          name: "Demo Church", 
          branding: { primary_color: "#3B82F6" }
        })),
        Fund.filter({ client_id: user.client_id }, "name").catch(() => [
          { id: 1, name: "General Fund", is_active: true, is_default: true },
          { id: 2, name: "Building Fund", is_active: true, is_default: false },
          { id: 3, name: "Missions Fund", is_active: true, is_default: false }
        ])
      ]);

      setClient(clientData);
      setFunds(fundData);
      
      // Generate demo pledges with computed status
      const rawPledgeData = generateDemoPledges(fundData);
      const pledgeDataWithStatus = rawPledgeData.map(pledge => ({
        ...pledge,
        status: computePledgeStatus(pledge)
      }));
      setPledges(pledgeDataWithStatus);
      setFilteredPledges(pledgeDataWithStatus);
      
    } catch (error) {
      console.error('Error loading pledge data:', error);
      toast.error('Failed to load pledge data');
    } finally {
      setIsLoading(false);
    }
  };

  // Filter pledges based on status and search term
  useEffect(() => {
    let filtered = pledges;
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(pledge => pledge.status === statusFilter);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(pledge => 
        pledge.donor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pledge.donor_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pledge.fund_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredPledges(filtered);
  }, [pledges, statusFilter, searchTerm]);

  const pledgeStats = useMemo(() => {
    const totalPledged = pledges.reduce((sum, pledge) => sum + pledge.amount_pledged, 0);
    const totalPaid = pledges.reduce((sum, pledge) => sum + pledge.amount_paid, 0);
    const totalRemaining = totalPledged - totalPaid;
    const activePledges = pledges.filter(p => p.status === 'active').length;
    const overduePledges = pledges.filter(p => p.status === 'overdue').length;
    const completionRate = totalPledged > 0 ? (totalPaid / totalPledged) * 100 : 0;
    
    return {
      totalPledged,
      totalPaid,
      totalRemaining,
      activePledges,
      overduePledges,
      completionRate
    };
  }, [pledges]);

  const handleCreatePledge = (pledgeData) => {
    const newPledge = {
      ...pledgeData,
      id: Math.max(...pledges.map(p => p.id), 0) + 1,
      created_at: new Date().toISOString(),
      last_payment_date: null,
      next_payment_date: pledgeData.frequency === 'one-time' ? null : pledgeData.start_date
    };
    
    // Compute status after constructing the full pledge object
    newPledge.status = computePledgeStatus(newPledge);
    
    setPledges(prev => [...prev, newPledge]);
    setShowCreateDialog(false);
    toast.success('Pledge created successfully!');
  };

  const handleUpdatePledge = (pledgeData) => {
    setPledges(prev => prev.map(pledge => 
      pledge.id === editingPledge.id 
        ? { ...pledge, ...pledgeData, status: computePledgeStatus({ ...pledge, ...pledgeData }) }
        : pledge
    ));
    setEditingPledge(null);
    toast.success('Pledge updated successfully!');
  };

  const handleDeletePledge = (pledgeId) => {
    setPledges(prev => prev.filter(pledge => pledge.id !== pledgeId));
    toast.success('Pledge deleted successfully!');
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Pledge Management</h1>
          <p className="text-muted-foreground">Track and manage donor pledges and commitments</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Pledge
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Pledge</DialogTitle>
              <DialogDescription>
                Add a new pledge commitment from a donor.
              </DialogDescription>
            </DialogHeader>
            <PledgeForm 
              funds={funds}
              onSave={handleCreatePledge}
              onCancel={() => setShowCreateDialog(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <PledgeStatsCard
          title="Total Pledged"
          value={`$${pledgeStats.totalPledged.toLocaleString()}`}
          icon={Target}
          description="All-time pledge commitments"
          color="blue"
        />
        <PledgeStatsCard
          title="Amount Received"
          value={`$${pledgeStats.totalPaid.toLocaleString()}`}
          icon={DollarSign}
          description="Payments received to date"
          color="green"
        />
        <PledgeStatsCard
          title="Remaining Balance"
          value={`$${pledgeStats.totalRemaining.toLocaleString()}`}
          icon={TrendingUp}
          description="Outstanding pledge amounts"
          color="orange"
        />
        <PledgeStatsCard
          title="Active Pledges"
          value={pledgeStats.activePledges}
          icon={Users}
          description={`${pledgeStats.overduePledges} overdue`}
          color="purple"
        />
      </div>

      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Pledge Completion Progress</CardTitle>
          <CardDescription>
            Overall progress towards pledge fulfillment
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Completion Rate</span>
              <span>{pledgeStats.completionRate.toFixed(1)}%</span>
            </div>
            <Progress value={pledgeStats.completionRate} className="w-full" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>${pledgeStats.totalPaid.toLocaleString()} received</span>
              <span>${pledgeStats.totalPledged.toLocaleString()} total pledged</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Pledge Directory</CardTitle>
          <CardDescription>View and manage all pledge commitments</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by donor name, email, or fund..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Pledges Table */}
          <div className="rounded-md border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="h-12 px-4 text-left align-middle font-medium">Donor</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">Fund</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">Amount</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">Progress</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">Frequency</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">Status</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">Next Payment</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPledges.map((pledge) => {
                    const progressPercent = (pledge.amount_paid / pledge.amount_pledged) * 100;
                    
                    return (
                      <tr key={pledge.id} className="border-b">
                        <td className="p-4">
                          <div>
                            <div className="font-medium">{pledge.donor_name}</div>
                            <div className="text-sm text-muted-foreground">{pledge.donor_email}</div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="font-medium">{pledge.fund_name}</span>
                        </td>
                        <td className="p-4">
                          <div>
                            <div className="font-medium">${pledge.amount_pledged.toLocaleString()}</div>
                            <div className="text-sm text-muted-foreground">
                              ${pledge.amount_paid.toLocaleString()} paid
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="space-y-1">
                            <Progress value={progressPercent} className="w-16" />
                            <span className="text-xs text-muted-foreground">
                              {progressPercent.toFixed(0)}%
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant="outline" className="capitalize">
                            {pledge.frequency}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <PledgeStatusBadge status={pledge.status} />
                        </td>
                        <td className="p-4">
                          {pledge.next_payment_date ? (
                            <div className="text-sm">
                              {format(parseISO(pledge.next_payment_date), 'MMM dd, yyyy')}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">N/A</span>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setEditingPledge(pledge)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeletePledge(pledge.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            
            {filteredPledges.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">
                No pledges found matching your criteria.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Edit Pledge Dialog */}
      <Dialog open={!!editingPledge} onOpenChange={() => setEditingPledge(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Pledge</DialogTitle>
            <DialogDescription>
              Update pledge information and details.
            </DialogDescription>
          </DialogHeader>
          {editingPledge && (
            <PledgeForm 
              pledge={editingPledge}
              funds={funds}
              onSave={handleUpdatePledge}
              onCancel={() => setEditingPledge(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}