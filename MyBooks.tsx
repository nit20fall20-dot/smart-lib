import React, { useState } from 'react';
import { trpc } from '@/lib/trpc';
import LibraryDashboardLayout from '@/components/LibraryDashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle, RotateCcw, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

export default function MyBooks() {
  const [returningId, setReturningId] = useState<number | null>(null);

  const { data: issuedBooks, isLoading, refetch } = trpc.reading.getIssuedBooks.useQuery();
  const returnBookMutation = trpc.reading.returnBook.useMutation();

  const handleReturnBook = async (issueId: number) => {
    setReturningId(issueId);
    try {
      await returnBookMutation.mutateAsync({ issueId });
      toast.success('Book returned successfully!');
      await refetch();
    } catch (error) {
      toast.error('Failed to return book');
    } finally {
      setReturningId(null);
    }
  };

  const isOverdue = (dueDate: Date) => new Date(dueDate) < new Date();
  const daysUntilDue = (dueDate: Date) => {
    const diff = new Date(dueDate).getTime() - new Date().getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <LibraryDashboardLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold mb-2">My Books</h1>
          <p className="text-muted-foreground">Manage your issued books and reading progress</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 bg-card border border-border">
            <p className="text-sm text-muted-foreground mb-2">Books Issued</p>
            {isLoading ? (
              <Skeleton className="h-8 w-12" />
            ) : (
              <p className="text-3xl font-bold">{issuedBooks?.length || 0}</p>
            )}
          </Card>
          <Card className="p-6 bg-card border border-border">
            <p className="text-sm text-muted-foreground mb-2">Due Soon</p>
            {isLoading ? (
              <Skeleton className="h-8 w-12" />
            ) : (
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                {issuedBooks?.filter((b) => daysUntilDue(b.dueDate) <= 3 && daysUntilDue(b.dueDate) > 0).length || 0}
              </p>
            )}
          </Card>
          <Card className="p-6 bg-card border border-border">
            <p className="text-sm text-muted-foreground mb-2">Overdue</p>
            {isLoading ? (
              <Skeleton className="h-8 w-12" />
            ) : (
              <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                {issuedBooks?.filter((b) => isOverdue(b.dueDate)).length || 0}
              </p>
            )}
          </Card>
        </div>

        {/* Books List */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Currently Issued</h2>

          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))
          ) : issuedBooks && issuedBooks.length > 0 ? (
            issuedBooks.map((issue) => {
              const daysLeft = daysUntilDue(issue.dueDate);
              const overdue = isOverdue(issue.dueDate);

              return (
                <Card
                  key={issue.id}
                  className={`p-6 bg-card border-2 transition-all ${
                    overdue
                      ? 'border-red-500 bg-red-500/5'
                      : daysLeft <= 3
                      ? 'border-orange-500 bg-orange-500/5'
                      : 'border-border'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    {/* Book Info */}
                    <div className="flex-1">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                          📖
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg">Book ID: {issue.bookId}</h3>
                          <p className="text-sm text-muted-foreground">
                            Issued: {new Date(issue.issuedDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {/* Due Date Status */}
                      <div className="flex items-center gap-2 mb-4">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">
                          Due: {new Date(issue.dueDate).toLocaleDateString()}
                        </span>
                        {overdue ? (
                          <span className="text-xs font-bold text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 px-2 py-1 rounded">
                            {Math.abs(daysLeft)} days overdue
                          </span>
                        ) : daysLeft <= 3 ? (
                          <span className="text-xs font-bold text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30 px-2 py-1 rounded">
                            {daysLeft} days left
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded">
                            {daysLeft} days left
                          </span>
                        )}
                      </div>

                      {/* Status Indicator */}
                      <div className="flex items-center gap-2">
                        {overdue ? (
                          <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                        ) : daysLeft <= 3 ? (
                          <AlertCircle className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                        ) : (
                          <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                        )}
                        <span className="text-sm font-medium">
                          {overdue ? 'Overdue' : daysLeft <= 3 ? 'Due Soon' : 'On Track'}
                        </span>
                      </div>
                    </div>

                    {/* Return Button */}
                    <Button
                      onClick={() => handleReturnBook(issue.id)}
                      disabled={returningId === issue.id || returnBookMutation.isPending}
                      className={overdue ? 'bg-red-600 hover:bg-red-700' : ''}
                      size="lg"
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      {returningId === issue.id ? 'Returning...' : 'Return'}
                    </Button>
                  </div>
                </Card>
              );
            })
          ) : (
            <Card className="p-12 bg-card border border-border text-center">
              <p className="text-muted-foreground mb-4">No books currently issued</p>
              <Button variant="outline" onClick={() => window.location.href = '/books'}>
                Browse Books
              </Button>
            </Card>
          )}
        </div>
      </div>
    </LibraryDashboardLayout>
  );
}
