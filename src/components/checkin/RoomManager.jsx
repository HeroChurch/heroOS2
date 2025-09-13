import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Trash2, Save } from 'lucide-react';

export default function RoomManager({ rooms: initialRooms = [], onSave, onCancel }) {
  const [rooms, setRooms] = useState(initialRooms);

  const handleRoomChange = (index, field, value) => {
    const updatedRooms = [...rooms];
    updatedRooms[index][field] = value;
    setRooms(updatedRooms);
  };

  const addRoom = () => {
    setRooms([...rooms, { name: '', age_range: '', capacity: '', location: '' }]);
  };

  const removeRoom = (index) => {
    setRooms(rooms.filter((_, i) => i !== index));
  };

  const handleSaveClick = () => {
    // Filter out empty rooms before saving
    const validRooms = rooms.filter(room => room.name.trim() !== '');
    onSave(validRooms);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-4 max-h-[60vh] overflow-y-auto p-1">
        {rooms.map((room, index) => (
          <Card key={index} className="bg-slate-50">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor={`room-name-${index}`}>Room Name</Label>
                  <Input
                    id={`room-name-${index}`}
                    placeholder="e.g., Nursery, Toddlers"
                    value={room.name || ''}
                    onChange={(e) => handleRoomChange(index, 'name', e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`age-range-${index}`}>Age Range</Label>
                  <Input
                    id={`age-range-${index}`}
                    placeholder="e.g., 0-2 years"
                    value={room.age_range || ''}
                    onChange={(e) => handleRoomChange(index, 'age_range', e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`capacity-${index}`}>Capacity</Label>
                  <Input
                    id={`capacity-${index}`}
                    type="number"
                    placeholder="e.g., 15"
                    value={room.capacity || ''}
                    onChange={(e) => handleRoomChange(index, 'capacity', parseInt(e.target.value) || '')}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`location-${index}`}>Location</Label>
                  <Input
                    id={`location-${index}`}
                    placeholder="e.g., Room 101, Education Wing"
                    value={room.location || ''}
                    onChange={(e) => handleRoomChange(index, 'location', e.target.value)}
                  />
                </div>
              </div>
              <div className="flex justify-end mt-4">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-red-500 hover:text-red-600"
                  onClick={() => removeRoom(index)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <Button variant="outline" onClick={addRoom} className="w-full gap-2">
        <Plus className="w-4 h-4" />
        Add Another Room
      </Button>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={handleSaveClick} className="gap-2">
          <Save className="w-4 h-4" />
          Save Rooms
        </Button>
      </div>
    </div>
  );
}