import React, { useMemo } from 'react';
import { trpc } from '@/lib/trpc';
import LibraryDashboardLayout from '@/components/LibraryDashboardLayout';
import { Card } from '@/components/ui/card';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { BookOpen, Flame, TrendingUp, Star } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = trpc.reading.getStats.useQuery();
  const { data: trendingBooks, isLoading: trendingLoading } = trpc.books.getTrending.useQuery({ limit: 5 });
  const { data: issuedBooks, isLoading: issuedLoading } = trpc.reading.getIssuedBooks.useQuery();

  // Mock data for genre distribution
  const genreData = useMemo(() => [
    { name: 'Fiction', value: 8 },
    { name: 'Sci-Fi', value: 6 },
    { name: 'Mystery', value: 4 },
    { name: 'Biography', value: 3 },
    { name: 'Other', value: 5 },
  ], []);

  // Mock reading streak
  const readingStreak = 12;

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

  return (
    <LibraryDashboardLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold mb-2">Reading Dashboard</h1>
          <p className="text-muted-foreground">Track your reading progress and discover new books</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Books Read This Month */}
          <Card className="p-6 card-hover bg-card border border-border">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Books Read This Month</p>
                {statsLoading ? (
                  <Skeleton className="h-8 w-12" />
                ) : (
                  <p className="text-3xl font-bold">{stats?.booksReadThisMonth || 0}</p>
                )}
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </Card>

          {/* Reading Streak */}
          <Card className="p-6 card-hover bg-card border border-border">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Reading Streak</p>
                <p className="text-3xl font-bold">{readingStreak} days</p>
              </div>
              <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-lg">
                <Flame className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </Card>

          {/* Total Books Read */}
          <Card className="p-6 card-hover bg-card border border-border">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Total Books Read</p>
                {statsLoading ? (
                  <Skeleton className="h-8 w-12" />
                ) : (
                  <p className="text-3xl font-bold">{stats?.totalBooksRead || 0}</p>
                )}
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </Card>

          {/* Average Rating */}
          <Card className="p-6 card-hover bg-card border border-border">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Avg. Book Rating</p>
                <p className="text-3xl font-bold">4.5</p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <Star className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Genre Distribution */}
          <Card className="p-6 bg-card border border-border">
            <h2 className="text-lg font-semibold mb-4">Favorite Genres</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={genreData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {genreData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          {/* Monthly Reading Progress */}
          <Card className="p-6 bg-card border border-border">
            <h2 className="text-lg font-semibold mb-4">Monthly Progress</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[
                { month: 'Jan', books: 3 },
                { month: 'Feb', books: 4 },
                { month: 'Mar', books: 2 },
                { month: 'Apr', books: 5 },
                { month: 'May', books: 6 },
                { month: 'Jun', books: 4 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis stroke="var(--muted-foreground)" />
                <YAxis stroke="var(--muted-foreground)" />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="books" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Currently Reading & Trending */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Currently Reading */}
          <Card className="p-6 bg-card border border-border">
            <h2 className="text-lg font-semibold mb-4">Currently Reading</h2>
            {issuedLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : issuedBooks && issuedBooks.length > 0 ? (
              <div className="space-y-3">
                {issuedBooks.slice(0, 3).map((issue) => (
                  <div key={issue.id} className="p-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors">
                    <p className="font-medium text-sm truncate">Book ID: {issue.bookId}</p>
                    <p className="text-xs text-muted-foreground">
                      Due: {new Date(issue.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No books currently issued</p>
            )}
          </Card>

          {/* Trending Books */}
          <Card className="p-6 bg-card border border-border">
            <h2 className="text-lg font-semibold mb-4">Trending Books</h2>
            {trendingLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : trendingBooks && trendingBooks.length > 0 ? (
              <div className="space-y-2">
                {trendingBooks.map((book, idx) => (
                  <div key={book.id} className="flex items-center gap-3 p-2 hover:bg-muted rounded-lg transition-colors">
                    <span className="font-bold text-lg text-accent">{idx + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{book.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{book.author}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="text-xs font-semibold">{book.rating}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No trending books available</p>
            )}
          </Card>
        </div>
      </div>
    </LibraryDashboardLayout>
  );
}
