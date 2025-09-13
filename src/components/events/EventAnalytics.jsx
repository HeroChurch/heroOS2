import React from 'react';

export default function EventAnalytics({ event, onClose }) {
  // Placeholder for future analytics
  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold">Analytics for {event.name}</h3>
      <p className="mt-4 text-slate-500">
        Advanced analytics, including ticket sales over time, revenue charts, and attendee demographics, will be available here in a future update.
      </p>
      <div className="mt-6">
        <p><strong>Total Registrations:</strong> {event.total_registrations || 0}</p>
        <p><strong>Total Revenue:</strong> ${event.total_revenue?.toFixed(2) || '0.00'}</p>
      </div>
    </div>
  );
}