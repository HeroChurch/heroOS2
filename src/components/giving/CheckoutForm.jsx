
import React, { useState } from 'react';
import {
  PaymentElement,
  useStripe,
  useElements
} from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

export default function CheckoutForm({ clientSecret, amount, donorEmail, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();

  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState(null); // { type: 'success' | 'error', text: string }
  // Props now come from parent component

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      // Stripe.js has not yet loaded.
      // Make sure to disable form submission until Stripe.js has loaded.
      return;
    }

    // Validation is handled by parent component

    setIsProcessing(true);
    setMessage(null); // Clear previous messages

    // Donation creation is handled by parent component


    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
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
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      setMessage({ type: 'success', text: "Payment successful!" });
      onSuccess();
    }

    setIsProcessing(false);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Payment Details</h3>
      <p className="text-sm text-slate-600">Amount: ${amount.toFixed(2)}</p>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <PaymentElement />

        <Button disabled={isProcessing || !stripe || !elements} className="w-full" type="submit">
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing Payment...
            </>
          ) : (
            `Complete Payment - $${amount.toFixed(2)}`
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
    </div>
  );
}
