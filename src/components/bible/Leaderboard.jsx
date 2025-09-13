import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHeader, TableRow, TableHead } from '@/components/ui/table';
import { Crown, Star } from 'lucide-react';

const getRankIcon = (rank) => {
    if (rank === 0) return <Crown className="w-5 h-5 text-yellow-500" />;
    if (rank === 1) return <Crown className="w-5 h-5 text-gray-400" />;
    if (rank === 2) return <Crown className="w-5 h-5 text-yellow-700" />;
    return <span className="text-sm font-semibold w-5 text-center">{rank + 1}</span>;
};

export default function Leaderboard({ enrollments }) {
  const sortedEnrollments = [...enrollments].sort((a, b) => (b.total_points || 0) - (a.total_points || 0));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Leaderboard</CardTitle>
        <CardDescription>See who's leading the way in this reading plan.</CardDescription>
      </CardHeader>
      <CardContent>
        {sortedEnrollments.length > 0 ? (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-12">Rank</TableHead>
                        <TableHead>Participant</TableHead>
                        <TableHead className="text-right">Points</TableHead>
                        <TableHead className="text-right">Streak</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {sortedEnrollments.map((e, index) => (
                        <TableRow key={e.id}>
                            <TableCell className="flex justify-center items-center h-full">{getRankIcon(index)}</TableCell>
                            <TableCell className="font-medium">{e.member_name}</TableCell>
                            <TableCell className="text-right flex items-center justify-end gap-1">
                                <Star className="w-4 h-4 text-yellow-400" />
                                {e.total_points || 0}
                            </TableCell>
                            <TableCell className="text-right">{e.streak_current || 0} days</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        ) : (
            <div className="text-center py-8 text-slate-500">
                No participants have enrolled yet.
            </div>
        )}
      </CardContent>
    </Card>
  );
}