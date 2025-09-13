import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";

const colorVariants = {
  blue: "from-blue-500 to-blue-600",
  teal: "from-teal-500 to-teal-600", 
  purple: "from-purple-500 to-purple-600",
  green: "from-green-500 to-green-600"
};

export default function StatsCard({ title, value, icon: Icon, trend, color = "blue" }) {
  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-600">{title}</p>
            <p className="text-3xl font-bold text-slate-900">{value}</p>
            {trend && (
              <div className="flex items-center gap-1 text-sm">
                <TrendingUp className="w-3 h-3 text-emerald-500" />
                <span className="text-slate-500">{trend}</span>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-xl bg-gradient-to-br ${colorVariants[color]} shadow-lg`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}