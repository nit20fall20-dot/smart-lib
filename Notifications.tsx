import React from 'react';
import { trpc } from '@/lib/trpc';
import LibraryDashboardLayout from '@/components/LibraryDashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, AlertCircle, TrendingUp, Sparkles, CheckCircle, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

export default function Notifications() {
  const { data: notifications, isLoading, refetch } = trpc.notifications.list.useQuery({ limit: 50 });
  const markAsReadMutation = trpc.notifications.markAsRead.useMutation();

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      await markAsReadMutation.mutateAsync({ notificationId });
      await refetch();
    } catch (error) {
      toast.error('Failed to mark as read');
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'due_book':
        return <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400" />;
      case 'trending':
        return <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
      case 'recommendation':
        return <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />;
      case 'review_reply':
        return <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />;
      default:
        return <Bell className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'due_book':
        return 'bg-orange-500/10 border-orange-500/30';
      case 'trending':
        return 'bg-blue-500/10 border-blue-500/30';
      case 'recommendation':
        return 'bg-purple-500/10 border-purple-500/30';
      case 'review_reply':
        return 'bg-green-500/10 border-green-500/30';
      default:
        return 'bg-muted border-border';
    }
  };

  const unreadCount = notifications?.filter((n) => !n.read).length || 0;

  return (
    <LibraryDashboardLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Notifications</h1>
            <p className="text-muted-foreground">Stay updated with library alerts and recommendations</p>
          </div>
          {unreadCount > 0 && (
            <div className="px-4 py-2 bg-accent text-accent-foreground rounded-full font-semibold">
              {unreadCount} new
            </div>
          )}
        </div>

        {/* Notification Filters */}
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm">All</Button>
          <Button variant="outline" size="sm">Due Books</Button>
          <Button variant="outline" size="sm">Trending</Button>
          <Button variant="outline" size="sm">Recommendations</Button>
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))
          ) : notifications && notifications.length > 0 ? (
            notifications.map((notification) => (
              <Card
                key={notification.id}
                className={`p-4 border-2 transition-all cursor-pointer hover:shadow-md ${
                  notification.read
                    ? 'bg-card border-border opacity-75'
                    : `${getNotificationColor(notification.type)} border-current`
                }`}
                onClick={() => !notification.read && handleMarkAsRead(notification.id)}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="mt-1 flex-shrink-0">
                    {getNotificationIcon(notification.type)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <h3 className={`font-semibold ${notification.read ? 'text-muted-foreground' : 'text-foreground'}`}>
                          {notification.title}
                        </h3>
                        {notification.message && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {notification.message}
                          </p>
                        )}
                      </div>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-accent rounded-full flex-shrink-0 mt-2" />
                      )}
                    </div>

                    {/* Timestamp */}
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(notification.createdAt).toLocaleDateString()} at{' '}
                      {new Date(notification.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  {/* Actions */}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Delete notification
                    }}
                    className="flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))
          ) : (
            <Card className="p-12 bg-card border border-border text-center">
              <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No notifications yet</p>
              <p className="text-sm text-muted-foreground mt-2">
                You'll receive notifications about due books, trending titles, and personalized recommendations
              </p>
            </Card>
          )}
        </div>

        {/* Sample Notifications Info */}
        <Card className="p-6 bg-blue-500/5 border-2 border-blue-500/30 rounded-lg">
          <h3 className="font-semibold mb-2">📢 Notification Types</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• <span className="font-medium">Due Books</span> - Reminders for books approaching due date</li>
            <li>• <span className="font-medium">Trending</span> - Popular books gaining attention</li>
            <li>• <span className="font-medium">Recommendations</span> - Personalized book suggestions</li>
            <li>• <span className="font-medium">Review Replies</span> - Responses to your book reviews</li>
          </ul>
        </Card>
      </div>
    </LibraryDashboardLayout>
  );
}
