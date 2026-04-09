import React, { useState } from 'react';
import { trpc } from '@/lib/trpc';
import LibraryDashboardLayout from '@/components/LibraryDashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Star, BookOpen, Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

export default function Books() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBook, setSelectedBook] = useState<number | null>(null);

  const { data: books, isLoading } = trpc.books.list.useQuery({ limit: 50 });
  const { data: genres } = trpc.genres.list.useQuery();
  const issueBookMutation = trpc.reading.issueBook.useMutation();

  const handleIssueBook = async (bookId: number | null) => {
    if (!bookId) return;
    try {
      await issueBookMutation.mutateAsync({ bookId });
      toast.success('Book issued successfully!');
      setSelectedBook(null);
    } catch (error) {
      toast.error('Failed to issue book');
    }
  };

  const filteredBooks = books?.filter((book) =>
    book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.author.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <LibraryDashboardLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold mb-2">Book Catalog</h1>
          <p className="text-muted-foreground">Explore our collection of thousands of books</p>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search by title or author..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 py-2"
          />
        </div>

        {/* Books Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {isLoading ? (
            Array.from({ length: 12 }).map((_, i) => (
              <Skeleton key={i} className="h-80 w-full rounded-lg" />
            ))
          ) : filteredBooks.length > 0 ? (
            filteredBooks.map((book) => (
              <Card
                key={book.id}
                className="overflow-hidden card-hover bg-card border border-border flex flex-col h-full group cursor-pointer"
                onClick={() => setSelectedBook(book.id)}
              >
                {/* Book Cover */}
                <div className="h-48 bg-gradient-to-br from-blue-400 to-purple-600 flex items-center justify-center relative overflow-hidden">
                  <BookOpen className="w-16 h-16 text-white/30" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                </div>

                {/* Book Info */}
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-bold text-sm line-clamp-2 mb-1">{book.title}</h3>
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-1">{book.author}</p>

                  {/* Rating */}
                  <div className="flex items-center gap-1 mb-3">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => {
                        const rating = typeof book.rating === 'number' ? book.rating : 0;
                        return (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < Math.round(rating)
                                ? 'fill-yellow-500 text-yellow-500'
                                : 'text-muted'
                            }`}
                          />
                        );
                      })}
                    </div>
                    <span className="text-xs font-semibold">{typeof book.rating === 'number' ? (book.rating as number).toFixed(1) : '0'}</span>
                  </div>

                  {/* Availability */}
                  <div className="text-xs text-muted-foreground mb-3">
                    {book.availableCopies > 0 ? (
                      <span className="text-green-600 dark:text-green-400 font-semibold">
                        {book.availableCopies} available
                      </span>
                    ) : (
                      <span className="text-red-600 dark:text-red-400 font-semibold">Out of stock</span>
                    )}
                  </div>

                  {/* Issue Button */}
                  <Button
                    size="sm"
                    className="w-full mt-auto"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleIssueBook(book.id);
                    }}
                    disabled={book.availableCopies === 0 || issueBookMutation.isPending}
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    {issueBookMutation.isPending ? 'Issuing...' : 'Issue Book'}
                  </Button>
                </div>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-muted-foreground">No books found matching your search</p>
            </div>
          )}
        </div>
      </div>
    </LibraryDashboardLayout>
  );
}
