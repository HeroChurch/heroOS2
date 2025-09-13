import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

const statusColors = {
  active: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  paused: 'bg-yellow-100 text-yellow-800',
  dropped: 'bg-red-100 text-red-800'
};

export default function ProgressTracker({ enrollments, pathways }) {
    const pathwayMap = pathways.reduce((acc, p) => ({ ...acc, [p.id]: p.name }), {});

    return (
        <Card>
            <CardHeader>
                <CardTitle>Enrollment Progress</CardTitle>
                <CardDescription>Track the journey of everyone currently on a Next Steps Pathway.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Person</TableHead>
                            <TableHead>Pathway</TableHead>
                            <TableHead>Progress</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Enrolled</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {enrollments.map(enrollment => (
                            <TableRow key={enrollment.id}>
                                <TableCell>
                                    <div className="font-medium">{enrollment.member_name}</div>
                                    <div className="text-sm text-muted-foreground">{enrollment.member_email}</div>
                                </TableCell>
                                <TableCell>{pathwayMap[enrollment.pathway_id] || 'Unknown Pathway'}</TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <Progress value={enrollment.completion_percentage || 0} className="w-24" />
                                        <span className="text-sm text-muted-foreground">{Math.round(enrollment.completion_percentage || 0)}%</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge className={`${statusColors[enrollment.status]}`}>
                                        {enrollment.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    {format(new Date(enrollment.enrollment_date), 'MMM d, yyyy')}
                                </TableCell>
                            </TableRow>
                        ))}
                         {enrollments.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    No one is currently enrolled in a pathway.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}