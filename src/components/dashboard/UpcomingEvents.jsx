import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format, parseISO } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Ticket, ArrowRight, Calendar } from "lucide-react";

export default function UpcomingEvents({ events, isLoading }) {
  const sortedEvents = (events || [])
    .filter(event => event.start_date && !isNaN(new Date(event.start_date)))
    .sort((a, b) => new Date(a.start_date) - new Date(b.start_date));

  return (
    <Card className="border-0 shadow-lg bg-card text-card-foreground">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg font-bold">Upcoming Events</CardTitle>
          <Link to={createPageUrl("Events")}>
            <Button variant="ghost" size="sm" className="text-primary">
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading && <p className="text-muted-foreground">Loading events...</p>}
        {!isLoading && sortedEvents.length === 0 && (
          <div className="text-center py-6">
            <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No upcoming events scheduled.</p>
          </div>
        )}
        {!isLoading && sortedEvents.slice(0, 4).map(event => (
          <div key={event.id} className="flex items-start gap-4 hover:bg-muted p-2 rounded-lg">
            <div className="bg-primary/10 text-primary p-3 rounded-lg flex flex-col items-center">
              <p className="text-sm font-semibold">{event.start_date ? format(new Date(event.start_date), 'MMM') : ''}</p>
              <p className="text-xl font-bold">{event.start_date ? format(new Date(event.start_date), 'd') : ''}</p>
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-card-foreground">{event.name}</h4>
              <p className="text-sm text-muted-foreground">{event.start_date ? format(new Date(event.start_date), 'h:mm a') : 'Time TBD'}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}