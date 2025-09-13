
import React, { useState } from 'react';
import { SocialMediaAccount } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Plus, 
  Trash2,
  Settings,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  Youtube,
  Hash,
  CheckCircle,
  AlertTriangle,
  Store, // Added
  Star // Added
} from 'lucide-react';

const platformDetails = {
  facebook: { icon: <Facebook className="w-6 h-6 text-blue-600" />, name: 'Facebook', color: 'bg-blue-50' },
  instagram: { icon: <Instagram className="w-6 h-6 text-pink-500" />, name: 'Instagram', color: 'bg-pink-50' },
  twitter: { icon: <Twitter className="w-6 h-6 text-sky-500" />, name: 'Twitter', color: 'bg-sky-50' },
  linkedin: { icon: <Linkedin className="w-6 h-6 text-blue-700" />, name: 'LinkedIn', color: 'bg-blue-50' },
  youtube: { icon: <Youtube className="w-6 h-6 text-red-500" />, name: 'YouTube', color: 'bg-red-50' },
  tiktok: { icon: <Hash className="w-6 h-6 text-black" />, name: 'TikTok', color: 'bg-gray-100' },
  google_my_business: { icon: <Store className="w-6 h-6 text-blue-600" />, name: 'Google Business', color: 'bg-blue-50' }, // Added
  yelp: { icon: <Star className="w-6 h-6 text-red-600" />, name: 'Yelp', color: 'bg-red-50' }, // Added
};

export default function AccountConnectionManager({ accounts, client, onAccountsChange }) {
  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [formData, setFormData] = useState({
    platform: '',
    account_name: '',
    username: '',
    connection_status: 'connected',
  });

  const handleOpenForm = (account = null) => {
    setEditingAccount(account);
    if (account) {
      setFormData({
        platform: account.platform,
        account_name: account.account_name,
        username: account.username || '',
        connection_status: account.connection_status,
      });
    } else {
      setFormData({
        platform: '',
        account_name: '',
        username: '',
        connection_status: 'connected',
      });
    }
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!client) {
      alert("Client data not found. Cannot save account.");
      return;
    }
    
    try {
      const dataToSave = { ...formData, client_id: client.id };
      if (editingAccount) {
        await SocialMediaAccount.update(editingAccount.id, dataToSave);
      } else {
        await SocialMediaAccount.create(dataToSave);
      }
      setShowForm(false);
      onAccountsChange();
    } catch (error) {
      console.error("Failed to save account:", error);
      alert("Failed to save account.");
    }
  };

  const handleDelete = async (accountId) => {
    if (confirm('Are you sure you want to disconnect this account?')) {
      try {
        await SocialMediaAccount.delete(accountId);
        onAccountsChange();
      } catch (error) {
        console.error("Failed to delete account:", error);
        alert("Failed to delete account.");
      }
    }
  };

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Manage Accounts
          </CardTitle>
          <Dialog open={showForm} onOpenChange={setShowForm}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenForm()}>
                <Plus className="w-4 h-4 mr-2" />
                Connect New Account
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingAccount ? 'Edit Account' : 'Connect New Account'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="platform">Platform</Label>
                  <Select
                    value={formData.platform}
                    onValueChange={(value) => setFormData(p => ({...p, platform: value}))}
                    required
                  >
                    <SelectTrigger id="platform">
                      <SelectValue placeholder="Select a platform" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(platformDetails).map(([key, details]) => (
                        <SelectItem key={key} value={key}>{details.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="account_name">Account Name (Display)</Label>
                  <Input
                    id="account_name"
                    value={formData.account_name}
                    onChange={(e) => setFormData(p => ({...p, account_name: e.target.value}))}
                    placeholder="e.g., Main Church Facebook"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="username">Username / Handle</Label>
                  <Input
                    id="username"
                    value={formData.username}
                    onChange={(e) => setFormData(p => ({...p, username: e.target.value}))}
                    placeholder="e.g., @visitprochurch"
                  />
                </div>
                <p className="text-sm text-slate-500 pt-4">
                  Note: In a real scenario, clicking 'Save' would start an OAuth connection flow with the selected platform. For now, we are saving the details directly.
                </p>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button type="submit">Save Account</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {accounts.length > 0 ? (
          <div className="space-y-4">
            {accounts.map(account => {
              const details = platformDetails[account.platform];
              // Fallback for cases where platform might not be in platformDetails (e.g., old data or missing definition)
              const displayIcon = details ? details.icon : <Settings className="w-6 h-6 text-gray-500" />;
              const displayColor = details ? details.color : 'bg-gray-50';
              const displayName = details ? details.name : account.platform;

              return (
                <Card key={account.id} className={`${displayColor} border-0`}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {displayIcon}
                      <div>
                        <p className="font-semibold text-slate-800">{account.account_name}</p>
                        <p className="text-sm text-slate-600">{account.username || displayName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {account.connection_status === 'connected' ? (
                        <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Connected
                        </Badge>
                      ) : (
                        <Badge variant="destructive">
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          {account.connection_status}
                        </Badge>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => handleOpenForm(account)}>
                        Edit
                      </Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(account.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-slate-900 mb-2">No Accounts Connected</h3>
            <p className="text-slate-500">Connect your church's social media accounts to start scheduling posts.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
