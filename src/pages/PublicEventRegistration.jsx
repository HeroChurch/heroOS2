import React, { useState, useEffect } from 'react';
import { Event, EventRegistration, Client } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { createPayPalOrder } from '@/api/functions';
import { capturePayPalOrder } from '@/api/functions';
import { format } from 'date-fns';
import {
  Calendar,
  MapPin,
  Clock,
  Ticket,
  User,
  Mail,
  Loader2,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import {
  PayPalScriptProvider,
  PayPalButtons
} from "@paypal/react-paypal-js";

const PublicEventRegistrationPage = () => {
  const [event, setEvent] = useState(null);
  const [client, setClient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({});
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [registration, setRegistration] = useState(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('event_id');
    if (eventId) {
      loadEvent(eventId);
    } else {
      setError('Event ID not provided.');
      setIsLoading(false);
    }
  }, []);

  const loadEvent = async (eventId) => {
    try {
      const eventData = await Event.get(eventId);
      if (!eventData) {
        setError('Event not found.');
        return;
      }
      setEvent(eventData);

      const clientData = await Client.get(eventData.client_id);
      setClient(clientData);

      if (eventData.ticket_types && eventData.ticket_types.length > 0) {
        setSelectedTicket(eventData.ticket_types[0]);
      }
    } catch (e) {
      setError('Failed to load event details.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleTicketChange = (ticketName) => {
    const ticket = event.ticket_types.find(t => t.name === ticketName);
    setSelectedTicket(ticket);
    setQuantity(1);
  };

  const handleFreeSubmit = async () => {
    setIsSubmitting(true);
    try {
      const registrationData = {
        event_id: event.id,
        attendee_name: formData.attendee_name,
        attendee_email: formData.attendee_email,
        attendee_phone: formData.attendee_phone,
        ticket_type: selectedTicket.name,
        quantity: quantity,
        total_amount: 0,
        payment_status: 'completed',
        custom_fields: formData,
        status: 'registered'
      };

      const newRegistration = await EventRegistration.create(registrationData);
      
      const ticketTypeIndex = event.ticket_types.findIndex(t => t.name === newRegistration.ticket_type);
      if(ticketTypeIndex > -1) {
          event.ticket_types[ticketTypeIndex].quantity_sold = (event.ticket_types[ticketTypeIndex].quantity_sold || 0) + newRegistration.quantity;
      }
      
      await Event.update(event.id, {
        total_registrations: (event.total_registrations || 0) + newRegistration.quantity,
        ticket_types: event.ticket_types
      });
      
      setRegistration(newRegistration);
      setIsSuccess(true);
    } catch(e) {
      console.error(e);
      alert('Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formConfig = event?.form_config || {};
  const totalAmount = selectedTicket ? (selectedTicket.price * quantity).toFixed(2) : '0.00';
  const payPalClientId = client?.payment_settings?.paypal_client_id || '';
  const isFree = selectedTicket?.is_free;

  if (isLoading) return <div className="p-8 text-center"><Loader2 className="animate-spin inline-block" /> Loading event...</div>;
  if (error) return <div className="p-8 text-center text-red-500"><AlertCircle className="inline-block mr-2" /> {error}</div>;
  if (!event) return null;

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-lg mx-auto text-center bg-white p-8 rounded-xl shadow-lg">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Registration Complete!</h2>
          <p className="text-slate-600 mb-6">{formConfig.success_message}</p>
          <div className="bg-slate-50 p-4 rounded-lg text-left space-y-2">
            <p><strong>Event:</strong> {event.name}</p>
            <p><strong>Registrant:</strong> {registration.attendee_name}</p>
            <p><strong>Ticket:</strong> {registration.ticket_type} (x{registration.quantity})</p>
            {registration.payment_id && <p><strong>Confirmation #:</strong> {registration.payment_id}</p>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <PayPalScriptProvider options={{ "client-id": payPalClientId, "disable-funding": "card" }}>
      <div className="min-h-screen bg-slate-100 py-12 px-4">
        <div className="max-w-4xl mx-auto grid lg:grid-cols-2 gap-8 items-start">
          
          {/* Event Details */}
          <div className="space-y-6 lg:sticky lg:top-12">
            {event.image_url && (
              <img src={event.image_url} alt={event.name} className="w-full h-64 object-cover rounded-xl shadow-lg" />
            )}
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h1 className="text-3xl font-bold mb-2" style={{ color: formConfig.primary_color }}>{event.name}</h1>
              <p className="text-slate-600 mb-4">{event.description}</p>
              <div className="space-y-3 text-slate-700">
                <p className="flex items-center gap-2"><Calendar className="w-4 h-4 text-slate-500" /> {format(new Date(event.start_date), 'MMM d, yyyy, h:mm a')}</p>
                <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-500" /> {event.location} {event.campus && `(${event.campus})`}</p>
                {event.registration_deadline && <p className="flex items-center gap-2"><Clock className="w-4 h-4 text-slate-500" /> Registration closes {format(new Date(event.registration_deadline), 'MMM d, yyyy')}</p>}
              </div>
            </div>
          </div>

          {/* Registration Form */}
          <div className="bg-white p-8 rounded-xl shadow-lg space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">{formConfig.title}</h2>
            
            {/* Ticket Selection */}
            <div className="space-y-2">
              <Label>Select Ticket</Label>
              <Select onValueChange={handleTicketChange} defaultValue={selectedTicket?.name}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {event.ticket_types.map(t => (
                    <SelectItem key={t.name} value={t.name}>
                      {t.name} - {t.is_free ? 'Free' : `$${t.price.toFixed(2)}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedTicket?.description && <p className="text-sm text-slate-500">{selectedTicket.description}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Quantity</Label>
                <Input type="number" min="1" value={quantity} onChange={e => setQuantity(parseInt(e.target.value) || 1)} />
              </div>
              <div className="space-y-2">
                <Label>Total</Label>
                <Input value={`$${totalAmount}`} readOnly className="font-bold text-lg" />
              </div>
            </div>

            <div className="border-t pt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="attendee_name">Full Name *</Label>
                <Input id="attendee_name" required onChange={e => handleInputChange('attendee_name', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="attendee_email">Email Address *</Label>
                <Input type="email" id="attendee_email" required onChange={e => handleInputChange('attendee_email', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="attendee_phone">Phone Number</Label>
                <Input type="tel" id="attendee_phone" onChange={e => handleInputChange('attendee_phone', e.target.value)} />
              </div>
              
              {event.custom_fields.map(field => (
                <div key={field.name} className="space-y-2">
                  <Label htmlFor={field.name}>{field.label} {field.required && '*'}</Label>
                  {field.type === 'textarea' ? (
                    <Textarea id={field.name} required={field.required} onChange={e => handleInputChange(field.name, e.target.value)} />
                  ) : field.type === 'select' ? (
                    <Select onValueChange={value => handleInputChange(field.name, value)}>
                      <SelectTrigger><SelectValue placeholder="Select an option" /></SelectTrigger>
                      <SelectContent>
                        {field.options.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input type={field.type} id={field.name} required={field.required} onChange={e => handleInputChange(field.name, e.target.value)} />
                  )}
                </div>
              ))}
            </div>
            
            <div className="pt-4">
              {isFree ? (
                <Button 
                  onClick={handleFreeSubmit} 
                  disabled={isSubmitting} 
                  className="w-full"
                  style={{ backgroundColor: formConfig.primary_color }}
                >
                  {isSubmitting ? <Loader2 className="animate-spin" /> : formConfig.button_text}
                </Button>
              ) : (
                <PayPalButtons
                  style={{ layout: "vertical" }}
                  createOrder={async (data, actions) => {
                    const {data: orderData} = await createPayPalOrder({ eventId: event.id, tickets: [selectedTicket], quantity });
                    return orderData.orderId;
                  }}
                  onApprove={async (data, actions) => {
                    const registrationData = {
                      event_id: event.id,
                      attendee_name: formData.attendee_name,
                      attendee_email: formData.attendee_email,
                      attendee_phone: formData.attendee_phone,
                      ticket_type: selectedTicket.name,
                      quantity: quantity,
                      total_amount: parseFloat(totalAmount),
                      custom_fields: formData,
                      status: 'registered'
                    };
                    const {data: capturedData} = await capturePayPalOrder({ orderId: data.orderID, registrationDetails: registrationData });
                    setRegistration(capturedData);
                    setIsSuccess(true);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </PayPalScriptProvider>
  );
};

export default PublicEventRegistrationPage;