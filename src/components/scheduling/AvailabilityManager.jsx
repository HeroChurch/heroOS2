
import React, { useState, useEffect, useCallback } from 'react';
import { PastorAvailability } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trash2, Plus, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { format, addDays, startOfWeek } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';

const DAYS_OF_WEEK = [
  { key: 'monday', label: 'Monday' },
  { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' },
  { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' },
  { key: 'saturday', label: 'Saturday' },
  { key: 'sunday', label: 'Sunday' }
];

export default function AvailabilityManager({ pastor, onUpdate, onClose }) {
  const [availability, setAvailability] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [blockoutForm, setBlockoutForm] = useState({
    start_time: '09:00',
    end_time: '17:00',
    reason: '',
    is_available: false
  });
  const [isLoading, setIsLoading] = useState(true);

  const loadAvailability = useCallback(async () => {
    setIsLoading(true);
    try {
      const availabilityData = await PastorAvailability.filter({ pastor_id: pastor.id });
      setAvailability(availabilityData);
    } catch (error) {
      console.error('Failed to load availability:', error);
    }
    setIsLoading(false);
  }, [pastor.id]);

  useEffect(() => {
    loadAvailability();
  }, [loadAvailability]);

  const handleAddBlockout = async () => {
    if (!selectedDate) return;
    
    try {
      await PastorAvailability.create({
        pastor_id: pastor.id,
        date: format(selectedDate, 'yyyy-MM-dd'),
        ...blockoutForm
      });
      
      loadAvailability();
      setSelectedDate(null);
      setBlockoutForm({
        start_time: '09:00',
        end_time: '17:00',
        reason: '',
        is_available: false
      });
      onUpdate();
    } catch (error) {
      console.error('Failed to add blockout:', error);
    }
  };

  const handleDeleteBlockout = async (blockoutId) => {
    if (window.confirm('Remove this availability block?')) {
      try {
        await PastorAvailability.delete(blockoutId);
        loadAvailability();
        onUpdate();
      } catch (error) {
        console.error('Failed to delete blockout:', error);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Default Weekly Schedule */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Weekly Schedule
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {DAYS_OF_WEEK.map(({ key, label }) => (
            <div key={key} className="flex items-center gap-4 p-3 border rounded-lg">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={pastor.meeting_settings?.available_days?.includes(key) || false}
                  onCheckedChange={(checked) => {
                    // This would update the pastor's default schedule
                    console.log(`${label}: ${checked}`);
                  }}
                />
                <Label className="w-20">{label}</Label>
              </div>
              {pastor.meeting_settings?.available_days?.includes(key) && (
                <div className="flex items-center gap-2">
                  <Input
                    type="time"
                    value={pastor.meeting_settings?.available_times?.[key]?.start || '09:00'}
                    className="w-32"
                    readOnly
                  />
                  <span className="text-slate-500">to</span>
                  <Input
                    type="time"
                    value={pastor.meeting_settings?.available_times?.[key]?.end || '17:00'}
                    className="w-32"
                    readOnly
                  />
                </div>
              )}
            </div>
          ))}
          <p className="text-sm text-slate-500">
            To modify the default schedule, edit the pastor's profile in the "Manage Pastors" tab.
          </p>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Add Special Availability/Blockouts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Add Availability Override
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Select Date</Label>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                disabled={(date) => date < new Date()}
                className="rounded-md border"
              />
            </div>
            
            {selectedDate && (
              <div className="space-y-4 p-4 bg-slate-50 rounded-lg">
                <p className="font-medium">
                  Override for {format(selectedDate, 'EEEE, MMMM d, yyyy')}
                </p>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={blockoutForm.is_available}
                    onCheckedChange={(checked) => setBlockoutForm(prev => ({ ...prev, is_available: checked }))}
                  />
                  <Label>{blockoutForm.is_available ? 'Available' : 'Unavailable'}</Label>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>Start Time</Label>
                    <Input
                      type="time"
                      value={blockoutForm.start_time}
                      onChange={(e) => setBlockoutForm(prev => ({ ...prev, start_time: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label>End Time</Label>
                    <Input
                      type="time"
                      value={blockoutForm.end_time}
                      onChange={(e) => setBlockoutForm(prev => ({ ...prev, end_time: e.target.value }))}
                    />
                  </div>
                </div>

                <div>
                  <Label>Reason {!blockoutForm.is_available && '(Optional)'}</Label>
                  <Input
                    value={blockoutForm.reason}
                    onChange={(e) => setBlockoutForm(prev => ({ ...prev, reason: e.target.value }))}
                    placeholder={blockoutForm.is_available ? "Extended hours, special availability" : "Vacation, conference, personal time"}
                  />
                </div>

                <Button onClick={handleAddBlockout} className="w-full">
                  Add Override
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Current Overrides */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5" />
              Schedule Overrides
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-4">Loading...</div>
            ) : availability.length > 0 ? (
              <ScrollArea className="h-72">
                <div className="space-y-3 pr-4">
                  {availability.map(block => (
                    <div key={block.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">
                          {format(new Date(block.date), 'MMM d, yyyy')}
                        </div>
                        <div className="text-sm text-slate-600">
                          {block.start_time} - {block.end_time}
                        </div>
                        {block.reason && (
                          <div className="text-xs text-slate-500">{block.reason}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={block.is_available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                          {block.is_available ? 'Available' : 'Blocked'}
                        </Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteBlockout(block.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <div className="text-center py-8 text-slate-500">
                No schedule overrides set
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
