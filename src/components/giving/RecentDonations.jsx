import React, { useState } from 'react';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { syncToTithely } from '@/api/functions';
import { syncToPushpay } from '@/api/functions';


export default function RecentDonations({ donations, client }) {
    const [syncingId, setSyncingId] = useState(null);

    const handleSync = async (provider, donationId) => {
        setSyncingId(donationId);
        try {
            let result;
            if (provider === 'tithely') {
                result = await syncToTithely({ donation_id: donationId });
            } else if (provider === 'pushpay') {
                result = await syncToPushpay({ donation_id: donationId });
            }
            
            if (result.data.success) {
                toast.success(result.data.message);
            } else {
                throw new Error(result.data.error || `Failed to sync to ${provider}.`);
            }
        } catch (error) {
            toast.error(error.message);
        } finally {
            setSyncingId(null);
        }
    };

    const canSync = client?.integrations_config?.tithely?.api_key || client?.integrations_config?.pushpay?.api_user;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Recent Donations</CardTitle>
                <CardDescription>A list of the most recent donations received.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Donor</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Source</TableHead>
                            {canSync && <TableHead className="text-right">Actions</TableHead>}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {donations.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={canSync ? 6 : 5} className="text-center">No donations found.</TableCell>
                            </TableRow>
                        ) : (
                            donations.map(donation => (
                                <TableRow key={donation.id}>
                                    <TableCell>{format(new Date(donation.donation_date), 'MMM d, yyyy')}</TableCell>
                                    <TableCell>
                                        <div className="font-medium">{donation.donor_name}</div>
                                        <div className="text-sm text-slate-500">{donation.donor_email}</div>
                                    </TableCell>
                                    <TableCell>${donation.amount.toFixed(2)}</TableCell>
                                    <TableCell>
                                        <Badge variant={donation.status === 'succeeded' ? 'default' : 'secondary'}>
                                            {donation.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{donation.source?.replace('_', ' ')}</TableCell>
                                    {canSync && (
                                        <TableCell className="text-right">
                                            {syncingId === donation.id ? (
                                                <Loader2 className="w-4 h-4 animate-spin ml-auto" />
                                            ) : (
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon">
                                                            <MoreHorizontal className="w-4 h-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent>
                                                        {client.integrations_config?.pushpay?.api_user && (
                                                             <DropdownMenuItem onClick={() => handleSync('pushpay', donation.id)}>
                                                                Sync to Pushpay/CCB
                                                            </DropdownMenuItem>
                                                        )}
                                                        {client.integrations_config?.tithely?.api_key && (
                                                            <DropdownMenuItem onClick={() => handleSync('tithely', donation.id)}>
                                                                Sync to Tithe.ly
                                                            </DropdownMenuItem>
                                                        )}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            )}
                                        </TableCell>
                                    )}
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}