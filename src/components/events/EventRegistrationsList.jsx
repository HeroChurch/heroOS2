import React, { useState, useEffect } from 'react';
import { EventRegistration } from '@/api/entities';

export default function EventRegistrationsList({ event, onClose }) {
  const [registrations, setRegistrations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (event) {
      loadRegistrations();
    }
  }, [event]);

  const loadRegistrations = async () => {
    setIsLoading(true);
    try {
      const data = await EventRegistration.filter({ event_id: event.id }, '-created_date');
      setRegistrations(data);
    } catch (error) {
      console.error('Failed to load registrations:', error);
    }
    setIsLoading(false);
  };

  return (
    <div className="p-4">
      {isLoading ? (
        <p>Loading registrations...</p>
      ) : registrations.length === 0 ? (
        <p>No registrations yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attendee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ticket</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {registrations.map(reg => (
                <tr key={reg.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{reg.attendee_name}</div>
                    <div className="text-sm text-gray-500">{reg.attendee_email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{reg.ticket_type} (x{reg.quantity})</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${reg.total_amount.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      reg.payment_status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {reg.payment_status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}