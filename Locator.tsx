import React, { useState } from 'react';
import { trpc } from '@/lib/trpc';
import LibraryDashboardLayout from '@/components/LibraryDashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MapPin, Search, Book } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

export default function Locator() {
  const [bookId, setBookId] = useState('');
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);

  const { data: books, isLoading: booksLoading } = trpc.books.list.useQuery({ limit: 50 });
  const { data: location, isLoading: locationLoading } = trpc.locations.getLocation.useQuery(
    { bookId: selectedBookId || 0 },
    { enabled: !!selectedBookId }
  );

  const selectedBook = books?.find((b) => b.id === selectedBookId);

  const handleSearch = () => {
    const id = parseInt(bookId);
    if (!isNaN(id)) {
      setSelectedBookId(id);
    } else {
      toast.error('Please enter a valid book ID');
    }
  };

  return (
    <LibraryDashboardLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold mb-2">Smart Book Locator</h1>
          <p className="text-muted-foreground">Find exactly where your book is located in the library</p>
        </div>

        {/* Search Section */}
        <Card className="p-6 bg-card border border-border">
          <h2 className="text-lg font-semibold mb-4">Search for a Book</h2>
          <div className="flex gap-2">
            <Input
              placeholder="Enter book ID or search..."
              value={bookId}
              onChange={(e) => setBookId(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1"
            />
            <Button onClick={handleSearch} size="lg">
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>
        </Card>

        {/* Book Selection Grid */}
        {!selectedBookId && (
          <Card className="p-6 bg-card border border-border">
            <h2 className="text-lg font-semibold mb-4">Browse Books</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {booksLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))
              ) : books && books.length > 0 ? (
                books.slice(0, 12).map((book) => (
                  <button
                    key={book.id}
                    onClick={() => setSelectedBookId(book.id)}
                    className="p-3 bg-muted hover:bg-accent hover:text-accent-foreground rounded-lg transition-all text-left"
                  >
                    <p className="font-medium text-sm line-clamp-1">{book.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">{book.author}</p>
                  </button>
                ))
              ) : (
                <p className="text-muted-foreground col-span-full">No books available</p>
              )}
            </div>
          </Card>
        )}

        {/* Location Display */}
        {selectedBookId && (
          <div className="space-y-6">
            {/* Selected Book Info */}
            <Card className="p-6 bg-card border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold mb-2">{selectedBook?.title}</h2>
                  <p className="text-muted-foreground mb-4">{selectedBook?.author}</p>
                </div>
                <Button variant="outline" onClick={() => setSelectedBookId(null)}>
                  Clear
                </Button>
              </div>
            </Card>

            {/* Location Diagram */}
            {locationLoading ? (
              <Card className="p-12 bg-card border border-border">
                <Skeleton className="h-64 w-full" />
              </Card>
            ) : location ? (
              <Card className="p-8 bg-card border border-border">
                <h3 className="text-lg font-semibold mb-8">📍 Physical Location</h3>

                {/* Visual Location Diagram */}
                <div className="space-y-8">
                  {/* Row */}
                  <div className="p-6 bg-gradient-to-r from-blue-500/10 to-blue-600/10 border-2 border-blue-500 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-2xl">
                        {location.row}
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">ROW</p>
                        <p className="text-2xl font-bold">Row {location.row}</p>
                      </div>
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="flex justify-center">
                    <div className="text-3xl">↓</div>
                  </div>

                  {/* Shelf */}
                  <div className="p-6 bg-gradient-to-r from-purple-500/10 to-purple-600/10 border-2 border-purple-500 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-purple-500 rounded-lg flex items-center justify-center text-white font-bold text-2xl">
                        {location.shelf}
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">SHELF</p>
                        <p className="text-2xl font-bold">Shelf {location.shelf}</p>
                      </div>
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="flex justify-center">
                    <div className="text-3xl">↓</div>
                  </div>

                  {/* Slot */}
                  <div className="p-6 bg-gradient-to-r from-green-500/10 to-green-600/10 border-2 border-green-500 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-green-500 rounded-lg flex items-center justify-center text-white font-bold text-2xl">
                        {location.slot}
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">SLOT</p>
                        <p className="text-2xl font-bold">Slot {location.slot}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mini Map */}
                <div className="mt-12 p-6 bg-muted rounded-lg">
                  <h4 className="font-semibold mb-4">Library Map</h4>
                  <div className="grid grid-cols-5 gap-2">
                    {Array.from({ length: 25 }).map((_, i) => {
                      const row = Math.floor(i / 5) + 1;
                      const shelf = (i % 5) + 1;
                      const isTarget = row === location.row && shelf === location.shelf;
                      return (
                        <div
                          key={i}
                          className={`p-3 rounded-lg text-center font-semibold text-sm transition-all ${
                            isTarget
                              ? 'bg-green-500 text-white scale-110 shadow-lg'
                              : 'bg-card border border-border hover:bg-accent/50'
                          }`}
                        >
                          {row}-{shelf}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="p-8 bg-card border border-border text-center">
                <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Location information not available for this book</p>
              </Card>
            )}
          </div>
        )}
      </div>
    </LibraryDashboardLayout>
  );
}
