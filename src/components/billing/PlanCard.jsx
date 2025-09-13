import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Crown, Zap, Building } from "lucide-react";

const planIcons = {
  'Starter': Zap,
  'Professional': Building,
  'Enterprise': Crown
};

const planColors = {
  'Starter': 'from-green-500 to-emerald-500',
  'Professional': 'from-blue-500 to-indigo-500', 
  'Enterprise': 'from-purple-500 to-pink-500'
};

export default function PlanCard({ plan, isCurrentPlan, onSelectPlan, monthlyVisits }) {
  const Icon = planIcons[plan.name] || Zap;
  const colorClass = planColors[plan.name] || 'from-gray-500 to-gray-600';
  
  const isOverLimit = plan.visit_limit_monthly > 0 && monthlyVisits > plan.visit_limit_monthly;
  const isRecommended = plan.name === 'Professional';

  return (
    <Card className={`relative border-2 transition-all duration-300 ${
      isCurrentPlan 
        ? 'border-blue-500 bg-blue-50/50' 
        : 'border-slate-200 hover:border-slate-300 bg-white'
    }`}>
      {isRecommended && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-1">
            Most Popular
          </Badge>
        </div>
      )}
      
      <CardHeader className="text-center pb-4">
        <div className={`w-12 h-12 mx-auto rounded-xl bg-gradient-to-r ${colorClass} flex items-center justify-center mb-4`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <CardTitle className="text-xl font-bold">{plan.name}</CardTitle>
        <div className="space-y-2">
          <div className="text-3xl font-bold text-slate-900">
            ${plan.price_monthly}
            <span className="text-sm font-normal text-slate-600">/month</span>
          </div>
          <p className="text-slate-600">
            {plan.visit_limit_monthly === -1 
              ? 'Unlimited visits' 
              : `Up to ${plan.visit_limit_monthly} visits/month`
            }
          </p>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Features List */}
        <div className="space-y-2">
          {plan.features?.map((feature, index) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
              <span className="text-slate-700">{feature}</span>
            </div>
          ))}
        </div>

        {/* Usage Warning */}
        {isOverLimit && !isCurrentPlan && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">
              ⚠️ Your current usage ({monthlyVisits} visits) exceeds this plan's limit.
            </p>
          </div>
        )}

        {/* Action Button */}
        <Button 
          onClick={onSelectPlan}
          disabled={isCurrentPlan}
          className={`w-full ${
            isCurrentPlan 
              ? 'bg-gray-100 text-gray-500 cursor-not-allowed' 
              : `bg-gradient-to-r ${colorClass} hover:opacity-90 text-white`
          }`}
        >
          {isCurrentPlan ? 'Current Plan' : 'Select Plan'}
        </Button>

        {isCurrentPlan && (
          <div className="text-center">
            <Badge variant="outline" className="text-blue-600 border-blue-200">
              Active Plan
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}