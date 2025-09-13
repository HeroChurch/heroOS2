
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  User, 
  Phone, 
  Shield, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Baby,
  Calendar
} from 'lucide-react';
import { format, parseISO } from 'date-fns';

export default function CheckInCard({ checkIn, onCheckOut }) {
  const hasActiveChildren = checkIn.children.some(child => !child.checked_out);
  const allCheckedOut = checkIn.children.every(child => child.checked_out);

  return (
    <Card className={`border-0 shadow-lg ${allCheckedOut ? 'bg-green-50/80 dark:bg-green-900/30' : 'bg-card'}`}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              allCheckedOut ? 'bg-green-100 dark:bg-green-900/50' : 'bg-blue-100 dark:bg-blue-900/50'
            }`}>
              {allCheckedOut ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <Clock className="w-5 h-5 text-blue-600" />
              )}
            </div>
            <div>
              <CardTitle className="text-lg text-card-foreground">{checkIn.parent_name}</CardTitle>
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Phone className="w-3 h-3" />
                {checkIn.parent_phone}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Shield className="w-4 h-4" />
              <span className="font-mono text-lg font-bold text-card-foreground">{checkIn.security_code}</span>
            </div>
            <Badge variant={allCheckedOut ? 'default' : 'secondary'}>
              {allCheckedOut ? 'Completed' : 'Active'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Check-in Info */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Check-in Date</p>
            <p className="font-medium text-card-foreground flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {checkIn.check_in_date ? format(parseISO(checkIn.check_in_date), 'MMM d, yyyy') : 'N/A'}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Campus</p>
            <p className="font-medium text-card-foreground">{checkIn.campus}</p>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="bg-muted/50 rounded-lg p-3">
          <p className="text-xs text-muted-foreground mb-1">Emergency Contact</p>
          <p className="font-medium text-card-foreground">{checkIn.emergency_contact_name}</p>
          <p className="text-sm text-muted-foreground">{checkIn.emergency_contact_phone}</p>
        </div>

        {/* Children */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Baby className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">Children ({checkIn.children.length})</span>
          </div>
          
          {checkIn.children.map((child, index) => (
            <div key={index} className={`border rounded-lg p-3 ${
              child.checked_out ? 'bg-green-50/80 dark:bg-green-900/30 border-green-200 dark:border-green-800' : 'bg-background border-border'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">{child.name}</span>
                    <Badge variant="outline" className="text-xs">
                      Age {child.age}
                    </Badge>
                    {child.grade && (
                      <Badge variant="outline" className="text-xs">
                        {child.grade}
                      </Badge>
                    )}
                  </div>
                  
                  {child.medical_notes && (
                    <div className="mt-2 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-amber-700 dark:text-amber-400">{child.medical_notes}</p>
                    </div>
                  )}
                  
                  {child.room_assignment && (
                    <p className="text-sm text-muted-foreground mt-1">Room: {child.room_assignment}</p>
                  )}
                </div>
                
                <div className="flex flex-col items-end gap-2">
                  {child.checked_out ? (
                    <div className="text-center">
                      <CheckCircle className="w-5 h-5 text-green-600 mx-auto mb-1" />
                      <p className="text-xs text-green-600">Picked up</p>
                      <p className="text-xs text-green-500">
                        {child.checked_out_time ? format(parseISO(child.checked_out_time), 'h:mm a') : ''}
                      </p>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => onCheckOut(checkIn.id, index)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Check Out
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Notes */}
        {checkIn.notes && (
          <div className="bg-blue-50/80 dark:bg-blue-900/30 rounded-lg p-3">
            <p className="text-xs text-blue-600 dark:text-blue-400 mb-1">Notes</p>
            <p className="text-sm text-blue-800 dark:text-blue-300">{checkIn.notes}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
