
import React, { useState } from 'react';
import {
  PaymentElement,
  useStripe,
  useElements
} from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from '@/components/ui/checkbox'; // Assuming this component exists or needs to be added. If not, I'll use a basic input.
import { AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { Donation } from "@/api/entities";

export default function CheckoutForm({ client, fundId, amount }) {
  const stripe = useStripe();
  const elements = useElements();

  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState(null); // { type: 'success' | 'error', text: string }
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [coverFees, setCoverFees] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      // Stripe.js has not yet loaded.
      // Make sure to disable form submission until Stripe.js has loaded.
      return;
    }

    if (!donorName || !donorEmail) {
      setMessage({ type: 'error', text: "Please enter your name and email." });
      return;
    }

    setIsProcessing(true);
    setMessage(null); // Clear previous messages

    // Calculate fee amount if fees are covered
    const feeAmount = coverFees ? (amount * 0.029 + 0.30) : 0;
    const totalAmount = amount + feeAmount;

    // Create a pending donation record first
    const donationData = {
      client_id: client.id,
      fund_id: fundId,
      donor_name: donorName,
      donor_email: donorEmail,
      amount: totalAmount, // Send total amount including fees to the backend/Stripe
      status: 'pending',
      cover_fees: coverFees,
      fee_amount: feeAmount.toFixed(2),
      original_amount: amount, // Keep track of the original amount without fees
    };

    let newDonation;
    try {
      newDonation = await Donation.create(donationData);
    } catch (createError) {
      console.error("Error creating pending donation:", createError);
      setMessage({ type: 'error', text: "Failed to create donation record. Please try again." });
      setIsProcessing(false);
      return;
    }


    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        // Make sure to change this to your payment completion page
        return_url: `${window.location.origin}/PublicGiving?client_id=${client.id}&status=success`,
        receipt_email: donorEmail,
      },
      redirect: "if_required"
    });

    if (error) {
      if (error.type === "card_error" || error.type === "validation_error") {
        setMessage({ type: 'error', text: error.message });
      } else {
        setMessage({ type: 'error', text: "An unexpected error occurred." });
      }
      if (newDonation && newDonation.id) {
        await Donation.update(newDonation.id, { status: 'failed', notes: error.message });
      }
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      if (newDonation && newDonation.id) {
        await Donation.update(newDonation.id, {
          status: 'succeeded',
          payment_intent_id: paymentIntent.id,
          donation_date: new Date().toISOString()
        });
      }
      setMessage({ type: 'success', text: client.giving_config?.success_message || "Thank you for your generous donation!" });
      if (window.parent) {
        // This is for communication when embedded in an iframe
        window.parent.postMessage('closeHeroGivingModal', '*');
      }
      // Optionally, clear form fields after successful donation
      setDonorName('');
      setDonorEmail('');
      setCoverFees(false);
      // No need to reload or redirect if embedded and success message is displayed
    }

    setIsProcessing(false);
  };

  const currentTotalAmount = coverFees ? (amount + (amount * 0.029 + 0.30)) : amount;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="donorName">Full Name</Label>
        <Input
          id="donorName"
          name="donorName"
          value={donorName}
          onChange={(e) => setDonorName(e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="donorEmail">Email for Receipt</Label>
        <Input
          id="donorEmail"
          type="email"
          name="donorEmail"
          value={donorEmail}
          onChange={(e) => setDonorEmail(e.target.value)}
          required
        />
      </div>

      <PaymentElement />

      <div className="flex items-center space-x-2">
        <Checkbox
          id="coverFees"
          checked={coverFees}
          onCheckedChange={setCoverFees}
        />
        <Label htmlFor="coverFees" className="text-sm">
          Cover processing fees ({ (amount * 0.029 + 0.30).toFixed(2) } extra)?
        </Label>
      </div>

      <Button disabled={isProcessing || !stripe || !elements} className="w-full" type="submit">
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...
          </>
        ) : (
          `Give $${currentTotalAmount.toFixed(2)}`
        )}
      </Button>

      {message && (
        <div
          className={`flex items-center text-sm ${
            message.type === 'error' ? 'text-red-600' : 'text-green-600'
          }`}
        >
          {message.type === 'error' ? (
            <AlertCircle className="mr-2 h-4 w-4" />
          ) : (
            <CheckCircle className="mr-2 h-4 w-4" />
          )}
          {message.text}
        </div>
      )}
    </form>
  );
}
