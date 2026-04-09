import React, { useState } from 'react';
import { trpc } from '@/lib/trpc';
import LibraryDashboardLayout from '@/components/LibraryDashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Star, Send, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

export default function Reviews() {
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const { data: books, isLoading: booksLoading } = trpc.books.list.useQuery({ limit: 30 });
  const { data: reviews, isLoading: reviewsLoading } = trpc.books.getReviews.useQuery(
    { bookId: selectedBookId || 0 },
    { enabled: !!selectedBookId }
  );
  const { data: trendingBooks } = trpc.books.getTrending.useQuery({ limit: 5 });

  const addReviewMutation = trpc.books.addReview.useMutation();

  const selectedBook = books?.find((b) => b.id === selectedBookId);

  const handleSubmitReview = async () => {
    if (!selectedBookId) {
      toast.error('Please select a book');
      return;
    }

    if (!comment.trim()) {
      toast.error('Please write a comment');
      return;
    }

    try {
      await addReviewMutation.mutateAsync({
        bookId: selectedBookId,
        rating,
        comment,
      });
      toast.success('Review submitted successfully!');
      setComment('');
      setRating(5);
    } catch (error) {
      toast.error('Failed to submit review');
    }
  };

  return (
    <LibraryDashboardLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold mb-2">Book Reviews</h1>
          <p className="text-muted-foreground">Share your thoughts and discover what others are reading</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Write Review Section */}
            <Card className="p-6 bg-card border border-border">
              <h2 className="text-xl font-bold mb-4">Write a Review</h2>

              {!selectedBookId ? (
                <div className="space-y-4">
                  <p className="text-muted-foreground mb-4">Select a book to review:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto">
                    {booksLoading ? (
                      Array.from({ length: 6 }).map((_, i) => (
                        <Skeleton key={i} className="h-12 w-full" />
                      ))
                    ) : books && books.length > 0 ? (
                      books.map((book) => (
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
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Selected Book */}
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="font-semibold">{selectedBook?.title}</p>
                    <p className="text-sm text-muted-foreground">{selectedBook?.author}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedBookId(null)}
                      className="mt-2"
                    >
                      Change Book
                    </Button>
                  </div>

                  {/* Rating */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Your Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setRating(star)}
                          className="transition-transform hover:scale-110"
                        >
                          <Star
                            className={`w-8 h-8 ${
                              star <= rating
                                ? 'fill-yellow-500 text-yellow-500'
                                : 'text-muted-foreground'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comment */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Your Review</label>
                    <Textarea
                      placeholder="Share your thoughts about this book..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="min-h-32"
                    />
                  </div>

                  {/* Submit */}
                  <Button
                    onClick={handleSubmitReview}
                    disabled={addReviewMutation.isPending}
                    className="w-full"
                    size="lg"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {addReviewMutation.isPending ? 'Submitting...' : 'Submit Review'}
                  </Button>
                </div>
              )}
            </Card>

            {/* Reviews List */}
            {selectedBookId && (
              <Card className="p-6 bg-card border border-border">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  Community Reviews
                </h2>

                {reviewsLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-24 w-full mb-3" />
                  ))
                ) : reviews && reviews.length > 0 ? (
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div key={review.id} className="p-4 bg-muted rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-semibold text-sm">Anonymous User</p>
                            <div className="flex gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3 h-3 ${
                                    i < review.rating
                                      ? 'fill-yellow-500 text-yellow-500'
                                      : 'text-muted-foreground'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-foreground">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">No reviews yet. Be the first to review!</p>
                )}
              </Card>
            )}
          </div>

          {/* Sidebar - Top Reviewed Books */}
          <div className="space-y-6">
            <Card className="p-6 bg-card border border-border">
              <h3 className="text-lg font-bold mb-4">🏆 Top Reviewed</h3>
              <div className="space-y-3">
                {trendingBooks?.map((book, idx) => (
                  <button
                    key={book.id}
                    onClick={() => setSelectedBookId(book.id)}
                    className="w-full p-3 bg-muted hover:bg-accent hover:text-accent-foreground rounded-lg transition-all text-left"
                  >
                    <div className="flex items-start gap-2">
                      <span className="font-bold text-accent text-lg">{idx + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm line-clamp-2">{book.title}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                          <span className="text-xs font-semibold">{book.rating}</span>
                          <span className="text-xs text-muted-foreground">({book.reviewCount})</span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </Card>

            {/* Review Stats */}
            <Card className="p-6 bg-gradient-to-br from-purple-500/10 to-blue-500/10 border-2 border-purple-500/30">
              <h3 className="font-bold mb-4">📊 Your Stats</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Reviews Written</span>
                  <span className="font-bold">0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Avg. Rating Given</span>
                  <span className="font-bold">-</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Helpful Votes</span>
                  <span className="font-bold">0</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </LibraryDashboardLayout>
  );
}
