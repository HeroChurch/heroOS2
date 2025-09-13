import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Receipt, Download, Calendar, CreditCard } from "lucide-react";
import { format, addMonths } from 'date-fns';

// Mock billing history - in production this would come from your payment processor
const generateBillingHistory = (subscription, currentPlan) => {
  if (!subscription || !currentPlan) return [];
  
  const history = [];
  const startDate = new Date(subscription.current_period_start);
  
  for (let i = 0; i < 6; i++) {
    const invoiceDate = new Date(startDate);
    invoiceDate.setMonth(invoiceDate.getMonth() - i);
    
    history.push({
      id: `inv_${Date.now()}_${i}`,
      date: invoiceDate,
      amount: currentPlan.price_monthly,
      status: i === 0 && subscription.status === 'past_due' ? 'failed' : 'paid',
      plan: currentPlan.name,
      period: `${format(invoiceDate, 'MMM d')} - ${format(addMonths(invoiceDate, 1), 'MMM d, yyyy')}`
    });
  }
  
  return history;
};

export default function BillingHistory({ subscription, currentPlan }) {
  const billingHistory = generateBillingHistory(subscription, currentPlan);

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleDownloadInvoice = (invoiceId) => {
    // In production, this would download the actual invoice
    alert(`Downloading invoice ${invoiceId}...`);
  };

  return (
    <Card className="border-0 shadow-sm bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="w-5 h-5" />
          Billing History
        </CardTitle>
        <p className="text-sm text-slate-600">Recent invoices and payment history</p>
      </CardHeader>
      <CardContent>
        {billingHistory.length === 0 ? (
          <div className="text-center py-8">
            <Receipt className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No billing history available</p>
          </div>
        ) : (
          <div className="space-y-4">
            {billingHistory.map((invoice) => (
              <div 
                key={invoice.id} 
                className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">
                      {invoice.plan} Plan
                    </p>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Calendar className="w-3 h-3" />
                      <span>{invoice.period}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">${invoice.amount}</p>
                    <Badge className={getStatusColor(invoice.status)}>
                      {invoice.status}
                    </Badge>
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadInvoice(invoice.id)}
                    className="gap-2"
                  >
                    <Download className="w-3 h-3" />
                    Invoice
                  </Button>
                </div>
              </div>
            ))}
            
            <div className="text-center pt-4">
              <Button variant="outline" className="gap-2">
                <Receipt className="w-4 h-4" />
                View All Invoices
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}