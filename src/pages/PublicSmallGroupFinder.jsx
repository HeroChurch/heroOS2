
import React, { useState, useEffect } from 'react';
import { SmallGroup, SmallGroupSignUp, Client } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Users,
  Search,
  MapPin,
  Calendar,
  Clock,
  User as UserIcon,
  CheckCircle,
  Filter,
  Baby,
  Globe,
  Home
} from 'lucide-react';

export default function PublicSmallGroupFinder() {
  const [groups, setGroups] = useState([]);
  const [client, setClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterCampus, setFilterCampus] = useState('all');
  const [filterDay, setFilterDay] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState({
    participant_name: '',
    participant_email: '',
    participant_phone: '',
    age_range: '',
    how_did_you_hear: '',
    questions_comments: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const clientId = params.get('client_id');
      
      if (!clientId) {
        console.error('No client_id provided');
        setIsLoading(false);
        return;
      }

      const [clientData, groupData] = await Promise.all([
        Client.get(clientId),
        SmallGroup.filter({ client_id: clientId, is_open: true }, 'name')
      ]);

      setClient(clientData);
      setGroups(groupData);
    } catch (error) {
      console.error('Failed to load small groups:', error);
    }
    setIsLoading(false);
  };

  const handleFormChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedGroup) return;

    setIsSubmitting(true);
    try {
      await SmallGroupSignUp.create({
        small_group_id: selectedGroup.id,
        ...formData,
        source: 'widget'
      });
      
      setShowSuccess(true);
      setFormData({
        participant_name: '',
        participant_email: '',
        participant_phone: '',
        age_range: '',
        how_did_you_hear: '',
        questions_comments: ''
      });
    } catch (error) {
      console.error('Failed to submit sign-up:', error);
      alert('Failed to submit your sign-up. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredGroups = groups.filter(group => {
    const matchesSearch = group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         group.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || group.category === filterCategory;
    const matchesCampus = filterCampus === 'all' || group.campus === filterCampus;
    const matchesDay = filterDay === 'all' || group.meeting_day === filterDay;
    
    return matchesSearch && matchesCategory && matchesCampus && matchesDay;
  });

  const categories = [...new Set(groups.map(g => g.category).filter(Boolean))];
  const campuses = [...new Set(groups.map(g => g.campus).filter(Boolean))];
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  const config = client?.small_groups_config || {};

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading small groups...</p>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Small Groups Not Available</h1>
          <p className="text-slate-600">Unable to load small groups at this time.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <style>{`
        .small-groups-primary { color: ${config.primary_color || '#3B82F6'}; }
        .small-groups-primary-bg { background-color: ${config.primary_color || '#3B82F6'}; color: white; }
        .small-groups-accent { color: ${config.accent_color || '#10B981'}; }
        .small-groups-accent-bg { background-color: ${config.accent_color || '#10B981'}; color: white; }
      `}</style>
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          {config.logo_url && (
            <img 
              src={config.logo_url} 
              alt={client.name} 
              className="h-16 mx-auto mb-6 object-contain" 
            />
          )}
          <h1 className="text-4xl font-bold text-slate-900 mb-4">
            {config.title || 'Find Your Small Group'}
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            {config.description || 'Connect with others in our community through small groups.'}
          </p>
        </div>

        {/* Filters */}
        {config.show_filters !== false && (
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm mb-8">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <Input
                      placeholder="Search groups..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="lg:w-48">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map(category => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterCampus} onValueChange={setFilterCampus}>
                  <SelectTrigger className="lg:w-48">
                    <SelectValue placeholder="All Locations" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    {campuses.map(campus => (
                      <SelectItem key={campus} value={campus}>{campus}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterDay} onValueChange={setFilterDay}>
                  <SelectTrigger className="lg:w-48">
                    <SelectValue placeholder="Any Day" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Day</SelectItem>
                    {days.map(day => (
                      <SelectItem key={day} value={day}>
                        {day.charAt(0).toUpperCase() + day.slice(1)}s
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Groups Grid */}
        {filteredGroups.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredGroups.map(group => (
              <Card key={group.id} className="border-0 shadow-lg bg-white/90 backdrop-blur-sm hover:shadow-xl transition-all duration-300">
                {group.image_url && (
                  <div className="relative h-48 overflow-hidden rounded-t-lg">
                    <img 
                      src={group.image_url} 
                      alt={group.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">{group.name}</CardTitle>
                      {group.target_audience && (
                        <p className="text-sm text-slate-500 mb-2">{group.target_audience}</p>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 mb-4 line-clamp-3">{group.description}</p>
                  
                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span>{group.meeting_day}s at {group.meeting_time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {group.location_type === 'online' ? (
                        <Globe className="w-4 h-4 text-slate-400" />
                      ) : (
                        <Home className="w-4 h-4 text-slate-400" />
                      )}
                      <span>
                        {group.location_type === 'online' 
                          ? 'Online Meeting' 
                          : group.campus 
                            ? `${group.campus}${group.address ? ` - ${group.address}` : ''}`
                            : 'Home Location'
                        }
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <UserIcon className="w-4 h-4 text-slate-400" />
                      <span>{group.leader_name}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {group.category && (
                      <Badge variant="secondary" className="small-groups-primary small-groups-primary-bg">
                        {group.category}
                      </Badge>
                    )}
                    {group.location_type === 'online' && (
                      <Badge className="bg-blue-100 text-blue-800">
                        <Globe className="w-3 h-3 mr-1" />
                        Online
                      </Badge>
                    )}
                    {group.location_type === 'hybrid' && (
                      <Badge className="bg-purple-100 text-purple-800">Hybrid</Badge>
                    )}
                    {!group.campus && group.location_type === 'in_person' && (
                      <Badge className="bg-amber-100 text-amber-800">
                        <Home className="w-3 h-3 mr-1" />
                        Home Group
                      </Badge>
                    )}
                    {group.is_childcare_provided && (
                      <Badge className="bg-green-100 text-green-800">
                        <Baby className="w-3 h-3 mr-1" />
                        Childcare
                      </Badge>
                    )}
                  </div>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button 
                        className="w-full small-groups-accent-bg"
                        onClick={() => setSelectedGroup(group)}
                      >
                        Join This Group
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Join: {group.name}</DialogTitle>
                      </DialogHeader>
                      
                      {showSuccess ? (
                        <div className="text-center py-8">
                          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                          <h3 className="text-xl font-semibold text-slate-900 mb-2">Thank You!</h3>
                          <p className="text-slate-600">
                            {config.success_message || 'Thanks for your interest! A group leader will contact you soon.'}
                          </p>
                          <Button 
                            className="mt-4" 
                            onClick={() => setShowSuccess(false)}
                          >
                            Close
                          </Button>
                        </div>
                      ) : (
                        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="participant_name">Your Name *</Label>
                              <Input
                                id="participant_name"
                                value={formData.participant_name}
                                onChange={(e) => handleFormChange('participant_name', e.target.value)}
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="participant_email">Your Email *</Label>
                              <Input
                                id="participant_email"
                                type="email"
                                value={formData.participant_email}
                                onChange={(e) => handleFormChange('participant_email', e.target.value)}
                                required
                              />
                            </div>
                          </div>
                          
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="participant_phone">Your Phone</Label>
                              <Input
                                id="participant_phone"
                                type="tel"
                                value={formData.participant_phone}
                                onChange={(e) => handleFormChange('participant_phone', e.target.value)}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="age_range">Age Range</Label>
                              <Select value={formData.age_range} onValueChange={(value) => handleFormChange('age_range', value)}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select..." />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="under-18">Under 18</SelectItem>
                                  <SelectItem value="18-25">18-25</SelectItem>
                                  <SelectItem value="26-35">26-35</SelectItem>
                                  <SelectItem value="36-45">36-45</SelectItem>
                                  <SelectItem value="46-55">46-55</SelectItem>
                                  <SelectItem value="56-65">56-65</SelectItem>
                                  <SelectItem value="65+">65+</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="how_did_you_hear">How did you hear about this group?</Label>
                            <Select value={formData.how_did_you_hear} onValueChange={(value) => handleFormChange('how_did_you_hear', value)}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select..." />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="website">Church Website</SelectItem>
                                <SelectItem value="service">During Church Service</SelectItem>
                                <SelectItem value="friend">Friend/Family</SelectItem>
                                <SelectItem value="social">Social Media</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="questions_comments">Questions or Comments</Label>
                            <Textarea
                              id="questions_comments"
                              value={formData.questions_comments}
                              onChange={(e) => handleFormChange('questions_comments', e.target.value)}
                              placeholder="Anything you'd like the group leader to know..."
                              rows={3}
                            />
                          </div>
                          
                          <Button 
                            type="submit" 
                            className="w-full small-groups-accent-bg"
                            disabled={isSubmitting}
                          >
                            {isSubmitting ? 'Submitting...' : 'Submit Sign-up'}
                          </Button>
                        </form>
                      )}
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-0 shadow-sm">
            <CardContent className="p-12 text-center">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No Small Groups Found</h3>
              <p className="text-slate-500">
                {searchTerm || filterCategory !== 'all' || filterCampus !== 'all' || filterDay !== 'all'
                  ? 'Try adjusting your search filters.'
                  : 'Check back soon for available groups.'}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
