import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AvailableServiceManager({ availableServices, campuses, onUpdate }) {
  const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const handleServiceChange = (index, field, value) => {
    const newServices = [...availableServices];
    newServices[index][field] = value;
    onUpdate(newServices);
  };

  const addService = () => {
    onUpdate([...availableServices, { id: crypto.randomUUID(), name: '', day_of_week: 'Sunday', times: [''], campus: '' }]);
  };

  const removeService = (index) => {
    const newServices = availableServices.filter((_, i) => i !== index);
    onUpdate(newServices);
  };
  
  const handleTimeChange = (serviceIndex, timeIndex, value) => {
      const newServices = [...availableServices];
      newServices[serviceIndex].times[timeIndex] = value;
      onUpdate(newServices);
  }
  
   const addTime = (serviceIndex) => {
      const newServices = [...availableServices];
      newServices[serviceIndex].times.push('');
      onUpdate(newServices);
  };

  const removeTime = (serviceIndex, timeIndex) => {
      const newServices = [...availableServices];
      newServices[serviceIndex].times = newServices[serviceIndex].times.filter((_, i) => i !== timeIndex);
      onUpdate(newServices);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Available Service Times</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {availableServices.map((service, serviceIndex) => (
          <div key={service.id || serviceIndex} className="p-4 border rounded-lg bg-slate-50 space-y-3">
            <div className="flex justify-between items-center">
                <Label className="font-semibold">Service Option {serviceIndex + 1}</Label>
                <Button variant="ghost" size="icon" onClick={() => removeService(serviceIndex)} className="text-red-500 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                    <Label>Service Name</Label>
                    <Input value={service.name || ''} onChange={(e) => handleServiceChange(serviceIndex, 'name', e.target.value)} placeholder="e.g., Sunday Worship" />
                </div>
                <div>
                     <Label>Campus</Label>
                     <Select value={service.campus || ''} onValueChange={(value) => handleServiceChange(serviceIndex, 'campus', value)}>
                        <SelectTrigger><SelectValue placeholder="Select Campus..." /></SelectTrigger>
                        <SelectContent>
                            {campuses.map(campus => <SelectItem key={campus.id} value={campus.name}>{campus.name}</SelectItem>)}
                        </SelectContent>
                     </Select>
                </div>
                <div>
                    <Label>Day of the Week</Label>
                     <Select value={service.day_of_week || ''} onValueChange={(value) => handleServiceChange(serviceIndex, 'day_of_week', value)}>
                        <SelectTrigger><SelectValue placeholder="Select Day..." /></SelectTrigger>
                        <SelectContent>
                            {daysOfWeek.map(day => <SelectItem key={day} value={day}>{day}</SelectItem>)}
                        </SelectContent>
                     </Select>
                </div>
            </div>
             <div>
                <Label>Service Times</Label>
                <div className="space-y-2">
                 {(service.times || []).map((time, timeIndex) => (
                    <div key={timeIndex} className="flex items-center gap-2">
                        <Input type="time" value={time} onChange={(e) => handleTimeChange(serviceIndex, timeIndex, e.target.value)} />
                        <Button variant="outline" size="icon" onClick={() => removeTime(serviceIndex, timeIndex)}><Trash2 className="w-4 h-4"/></Button>
                    </div>
                 ))}
                 <Button variant="outline" size="sm" onClick={() => addTime(serviceIndex)} className="gap-2"><Plus className="w-4 h-4" /> Add Time</Button>
                </div>
            </div>
          </div>
        ))}
        <Button variant="secondary" onClick={addService} className="w-full gap-2"><Plus className="w-4 h-4" /> Add Service Option</Button>
      </CardContent>
    </Card>
  );
}