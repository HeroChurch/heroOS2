import React, { useState, useEffect, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2 } from 'lucide-react';

export default function AttendanceChart({ records, isLoading }) {
    const chartData = useMemo(() => {
        if (!records || records.length === 0) return [];
        
        const dataMap = new Map();
        records.forEach(r => {
            try {
                const date = format(parseISO(r.record_date), 'yyyy-MM-dd');
                if (!dataMap.has(date)) {
                    dataMap.set(date, { adults: 0, children: 0 });
                }
                const existing = dataMap.get(date);
                existing.adults += r.adult_count || 0;
                existing.children += r.child_count || 0;
            } catch (e) {
                // Ignore records with invalid dates
            }
        });
        
        return Array.from(dataMap.entries()).map(([date, counts]) => ({
            date: format(parseISO(date), 'MMM d'),
            adults: counts.adults,
            children: counts.children,
            total: counts.adults + counts.children
        })).reverse();
    }, [records]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-80">
                <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
            </div>
        );
    }
    
    if (chartData.length === 0) {
        return <p className="text-center text-slate-500 py-8">No attendance data to display yet.</p>
    }

    return (
        <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="total" name="Total Attendance" stroke="#3B82F6" fillOpacity={1} fill="url(#colorTotal)" />
                <Bar dataKey="adults" stackId="a" fill="#8884d8" name="Adults" />
                <Bar dataKey="children" stackId="a" fill="#82ca9d" name="Children" />
            </AreaChart>
        </ResponsiveContainer>
    );
}