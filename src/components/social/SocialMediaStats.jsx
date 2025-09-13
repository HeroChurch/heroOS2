
import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, MessageSquare, Share, Heart } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { format, parseISO } from 'date-fns';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

export default function SocialMediaStats({ posts, accounts }) {

  const stats = useMemo(() => {
    if (!posts || posts.length === 0) {
      return {
        totalLikes: 0,
        totalComments: 0,
        totalShares: 0,
        totalEngagement: 0,
        postsByPlatform: [],
        engagementOverTime: [],
        engagementByPlatform: [],
      };
    }

    let totalLikes = 0;
    let totalComments = 0;
    let totalShares = 0;
    const postsByPlatformMap = new Map();
    const engagementByPlatformMap = new Map();
    const engagementOverTimeMap = new Map();

    (posts || []).forEach(post => {
      const likes = post.engagement_stats?.total_likes || 0;
      const comments = post.engagement_stats?.total_comments || 0;
      const shares = post.engagement_stats?.total_shares || 0;
      const engagement = likes + comments + shares;

      totalLikes += likes;
      totalComments += comments;
      totalShares += shares;

      if (post.status === 'published' && post.published_at) {
        const d = new Date(post.published_at);
        if (!isNaN(d)) {
            const date = format(d, 'MMM d');
            engagementOverTimeMap.set(date, (engagementOverTimeMap.get(date) || 0) + engagement);
        }
      }

      post.target_accounts?.forEach(accountId => {
        const account = accounts.find(a => a.id === accountId);
        if (account) {
          const platform = account.platform;
          postsByPlatformMap.set(platform, (postsByPlatformMap.get(platform) || 0) + 1);
          engagementByPlatformMap.set(platform, (engagementByPlatformMap.get(platform) || 0) + engagement);
        }
      });
    });

    const postsByPlatform = Array.from(postsByPlatformMap.entries()).map(([name, value]) => ({ name, value }));
    const engagementByPlatform = Array.from(engagementByPlatformMap.entries()).map(([name, value]) => ({ name, value }));
    const engagementOverTime = Array.from(engagementOverTimeMap.entries()).map(([date, engagement]) => ({ date, engagement })).sort((a, b) => new Date(a.date) - new Date(b.date));


    return {
      totalLikes,
      totalComments,
      totalShares,
      totalEngagement: totalLikes + totalComments + totalShares,
      postsByPlatform,
      engagementOverTime,
      engagementByPlatform,
    };
  }, [posts, accounts]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Engagement</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalEngagement}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Likes</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalLikes}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Comments</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalComments}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Shares</CardTitle>
            <Share className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalShares}</div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Engagement Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.engagementOverTime}>
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="engagement" stroke="#3B82F6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Posts by Platform</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.postsByPlatform}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {stats.postsByPlatform.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Engagement by Platform</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.engagementByPlatform}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" name="Engagement" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
