import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { Flame, Star } from 'lucide-react';

export default function ProgressTracker({ enrollments }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Reader</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Progress</TableHead>
          <TableHead className="text-center">Streak</TableHead>
          <TableHead className="text-right">Points</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {enrollments.map(enrollment => (
          <TableRow key={enrollment.id}>
            <TableCell>
              <div className="font-medium">{enrollment.member_name}</div>
              <div className="text-sm text-muted-foreground">{enrollment.member_email}</div>
            </TableCell>
            <TableCell>{enrollment.status}</TableCell>
            <TableCell>
              <Progress value={enrollment.completion_percentage} className="w-full" />
            </TableCell>
            <TableCell className="text-center">
              <div className="flex items-center justify-center gap-1">
                <Flame className="w-4 h-4 text-orange-500" />
                <span>{enrollment.streak_current || 0}</span>
              </div>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex items-center justify-end gap-1">
                <Star className="w-4 h-4 text-yellow-500" />
                <span>{enrollment.total_points || 0}</span>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}