
import React, { useState, useEffect, useCallback } from 'react';
import { Client, Donation, Fund, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, DollarSign, Users, TrendingUp, Download, Clipboard, Check, Zap, Target } from 'lucide-react';
import { toast } from 'sonner';
import { format, startOfWeek, endOfWeek } from 'date-fns';
import { createPageUrl } from '@/utils';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

// Correctly import the functions from their actual location
import { generateGivingStatement } from '@/api/functions'; 
import { generateMassGivingStatements } from '@/api/functions'; 

// Import child components
import FundManager from '../components/giving/FundManager';
import RecentDonations from '../components/giving/RecentDonations';
import GivingQRCodeCard from '../components/giving/GivingQRCodeCard';
import GivingPlatformConnect from '../components/giving/LegacySyncSettings';

const GivingStatsCard = ({ title, value, icon: Icon, description }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            <p className="text-xs text-muted-foreground">{description}</p>
        </CardContent>
    </Card>
);

const GivingShareOptions = ({ url, embedUrl }) => {
    const [copied, setCopied] = useState(null);

    const copyToClipboard = (text, type) => {
        navigator.clipboard.writeText(text);
        setCopied(type);
        toast.success(`${type} copied to clipboard!`);
        setTimeout(() => setCopied(null), 2000);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Share & Embed</CardTitle>
                <CardDescription>Share your giving page or embed it on your website.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="direct-link">Direct Link</Label>
                    <div className="flex gap-2">
                        <Input id="direct-link" value={url} readOnly />
                        <Button onClick={() => copyToClipboard(url, 'Link')}>
                            {copied === 'Link' ? <Check className="w-4 h-4" /> : <Clipboard className="w-4 h-4" />}
                        </Button>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="embed-code">Embed Code</Label>
                    <div className="flex gap-2">
                        <Textarea id="embed-code" value={`<iframe src="${embedUrl}" style="border:0; width:100%; height:800px;" allowpaymentrequest></iframe>`} readOnly className="h-24" />
                        <Button onClick={() => copyToClipboard(`<iframe src="${embedUrl}" style="border:0; width:100%; height:800px;" allowpaymentrequest></iframe>`, 'Embed Code')}>
                             {copied === 'Embed Code' ? <Check className="w-4 h-4" /> : <Clipboard className="w-4 h-4" />}
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default function GivingPage() {
    const [client, setClient] = useState(null);
    const [donations, setDonations] = useState([]);
    const [funds, setFunds] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState({ weekly: 0, avgDonation: 0, donors: 0 });
    // New state variables for reporting
    const [generatingReport, setGeneratingReport] = useState(false);
    const [generatingMassReport, setGeneratingMassReport] = useState(false);
    const [reportParams, setReportParams] = useState({ type: 'all', startDate: '', endDate: '', donorEmail: '' });
    const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
    const [isMassReportDialogOpen, setIsMassReportDialogOpen] = useState(false);
    const [isLegacySettingsOpen, setIsLegacySettingsOpen] = useState(false);


    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            if (!user.client_id) throw new Error("Client not found for this user.");
            
            const [clientData, donationData, fundData] = await Promise.all([
                Client.get(user.client_id),
                Donation.filter({ client_id: user.client_id }, "-donation_date"),
                Fund.filter({ client_id: user.client_id }, "name"),
            ]);

            setClient(clientData);
            setDonations(donationData);
            setFunds(fundData);
            
            // Calculate stats
            const now = new Date();
            const start = startOfWeek(now, { weekStartsOn: 0 });
            const end = endOfWeek(now, { weekStartsOn: 0 });

            const weeklyDonations = donationData.filter(d => {
                const donationDate = new Date(d.donation_date);
                return donationDate >= start && donationDate <= end;
            });
            
            const weeklyTotal = weeklyDonations.reduce((acc, d) => acc + d.amount, 0);
            const totalDonations = donationData.length > 0 ? donationData.reduce((acc, d) => acc + d.amount, 0) : 0;
            const uniqueDonors = new Set(donationData.map(d => d.donor_email)).size;

            setStats({
                weekly: weeklyTotal,
                avgDonation: donationData.length > 0 ? totalDonations / donationData.length : 0,
                donors: uniqueDonors,
            });

        } catch (error) {
            toast.error("Failed to load giving data.");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);
    
    const handleUpdate = () => {
      loadData();
    }
    
    const handleGenerateReport = async () => {
        setGeneratingReport(true);
        try {
            if (!client || !client.id) {
                throw new Error("Client ID not available. Please try again after data loads.");
            }
            const { data, error } = await generateGivingStatement({ ...reportParams, client_id: client.id });
            if (error) throw new Error(error.message || "Failed to generate report");
            
            const blob = new Blob([data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `giving-statement-${reportParams.donorEmail || 'summary'}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
            setIsReportDialogOpen(false);
            toast.success("Giving statement generated successfully!");
        } catch (error) {
            toast.error(error.message || "Failed to generate giving statement.");
            console.error("Error generating giving statement:", error);
        } finally {
            setGeneratingReport(false);
        }
    };

     const handleGenerateMassReport = async () => {
        setGeneratingMassReport(true);
        try {
            if (!client || !client.id) {
                throw new Error("Client ID not available. Please try again after data loads.");
            }
            const { data, error } = await generateMassGivingStatements({ 
                client_id: client.id,
                start_date: reportParams.startDate,
                end_date: reportParams.endDate
            });
            if (error) throw new Error(error.message || "Failed to generate reports");
            
            const blob = new Blob([data], { type: 'application/zip' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `giving-statements-${reportParams.startDate}-to-${reportParams.endDate}.zip`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
            setIsMassReportDialogOpen(false);
            toast.success("Mass giving statements generated successfully!");
        } catch (error) {
            toast.error(error.message || "Failed to generate mass giving statements.");
            console.error("Error generating mass giving statements:", error);
        } finally {
            setGeneratingMassReport(false);
        }
    };


    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
            </div>
        );
    }

    const publicGivingUrl = client ? `${window.location.origin}${createPageUrl(`PublicGiving?client_id=${client.id}`)}` : '';
    const embedGivingUrl = client ? `${window.location.origin}${createPageUrl(`PublicGivingEmbed?client_id=${client.id}`)}` : '';

    return (
        <div className="p-6 max-w-8xl mx-auto space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Giving Hub</h1>
                    <p className="text-slate-600 mt-1">Manage funds, track donations, and share your giving page.</p>
                </div>
                 <div className="flex gap-2 flex-wrap justify-end">
                    {/* Pledge Management */}
                    <Button 
                        variant="outline"
                        onClick={() => window.location.href = createPageUrl("PledgeManagement")}
                    >
                        <Target className="w-4 h-4 mr-2" />
                        Manage Pledges
                    </Button>

                    {/* Legacy Sync Settings Dialog */}
                    <Dialog open={isLegacySettingsOpen} onOpenChange={setIsLegacySettingsOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline">
                                <Zap className="w-4 h-4 mr-2" />
                                Giving Platform Connect
                            </Button>
                        </DialogTrigger>
                        {client && <GivingPlatformConnect client={client} onUpdate={handleUpdate} onClose={() => setIsLegacySettingsOpen(false)} />}
                    </Dialog>

                    {/* All Donor Statements Dialog */}
                    <Dialog open={isMassReportDialogOpen} onOpenChange={setIsMassReportDialogOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline">
                                <Users className="w-4 h-4 mr-2" />
                                All Donor Statements
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Generate All Donor Statements</DialogTitle>
                                <DialogDescription>
                                    Generate a ZIP file containing PDF statements for all donors within a specific date range.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="mass-start-date">Start Date</Label>
                                        <Input
                                            id="mass-start-date"
                                            type="date"
                                            value={reportParams.startDate}
                                            onChange={(e) => setReportParams(prev => ({ ...prev, startDate: e.target.value }))}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="mass-end-date">End Date</Label>
                                        <Input
                                            id="mass-end-date"
                                            type="date"
                                            value={reportParams.endDate}
                                            onChange={(e) => setReportParams(prev => ({ ...prev, endDate: e.target.value }))}
                                        />
                                    </div>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button
                                    onClick={handleGenerateMassReport}
                                    disabled={generatingMassReport || !reportParams.startDate || !reportParams.endDate || !client}
                                >
                                    {generatingMassReport && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Generate and Download
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                    {/* Export Statement Dialog */}
                    <Dialog open={isReportDialogOpen} onOpenChange={setIsReportDialogOpen}>
                        <DialogTrigger asChild>
                             <Button variant="outline">
                                <Download className="w-4 h-4 mr-2" />
                                Export Statement
                            </Button>
                        </DialogTrigger>
                         <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Export Giving Statement</DialogTitle>
                                <DialogDescription>
                                    Generate a PDF giving statement for a specific donor.
                                </DialogDescription>
                            </DialogHeader>
                             <div className="space-y-4 py-4">
                                <div>
                                    <Label htmlFor="donor-email">Donor Email</Label>
                                    <Input
                                        id="donor-email"
                                        type="email"
                                        placeholder="donor@example.com"
                                        value={reportParams.donorEmail}
                                        onChange={(e) => setReportParams(prev => ({ ...prev, donorEmail: e.target.value }))}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                     <div>
                                        <Label htmlFor="start-date">Start Date</Label>
                                        <Input
                                            id="start-date"
                                            type="date"
                                            value={reportParams.startDate}
                                            onChange={(e) => setReportParams(prev => ({ ...prev, startDate: e.target.value }))}
                                        />
                                    </div>
                                     <div>
                                        <Label htmlFor="end-date">End Date</Label>
                                        <Input
                                            id="end-date"
                                            type="date"
                                            value={reportParams.endDate}
                                            onChange={(e) => setReportParams(prev => ({ ...prev, endDate: e.target.value }))}
                                        />
                                    </div>
                                </div>
                            </div>
                             <DialogFooter>
                                <Button
                                    onClick={handleGenerateReport}
                                    disabled={generatingReport || !reportParams.donorEmail || !client}
                                >
                                    {generatingReport && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Generate PDF
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Stats Section */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <GivingStatsCard 
                    title="Week-to-Date Giving"
                    value={`$${stats.weekly.toFixed(2)}`}
                    icon={DollarSign}
                    description="Total donations received this week"
                />
                <GivingStatsCard 
                    title="Average Donation"
                    value={`$${stats.avgDonation.toFixed(2)}`}
                    icon={TrendingUp}
                    description="Average amount per transaction"
                />
                <GivingStatsCard 
                    title="Unique Donors"
                    value={stats.donors}
                    icon={Users}
                    description="Total unique donors all-time"
                />
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <RecentDonations donations={donations} client={client} />
                </div>
                <div className="space-y-6">
                    <FundManager funds={funds} onUpdate={handleUpdate} client={client}/>
                    <GivingQRCodeCard url={publicGivingUrl} />
                    <GivingShareOptions url={publicGivingUrl} embedUrl={embedGivingUrl} />
                </div>
            </div>
        </div>
    );
}
