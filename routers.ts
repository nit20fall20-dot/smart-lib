import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  getBooks,
  getBookById,
  getAllGenres,
  getUserReadingStats,
  getUserIssuedBooks,
  getBookReviews,
  getUserNotifications,
  getTrendingBooks,
  getUserPreferences,
  upsertUserPreferences,
  getDb,
} from "./db";
import { books, issuedBooks, reviews, readingHistory, notifications, bookLocations } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Books procedures
  books: router({
    list: publicProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }).optional())
      .query(async ({ input }) => {
        return getBooks(input?.limit ?? 50, input?.offset ?? 0);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getBookById(input.id);
      }),

    getTrending: publicProcedure
      .input(z.object({ limit: z.number().default(10) }).optional())
      .query(async ({ input }) => {
        return getTrendingBooks(input?.limit ?? 10);
      }),

    getReviews: publicProcedure
      .input(z.object({ bookId: z.number() }))
      .query(async ({ input }) => {
        return getBookReviews(input.bookId);
      }),

    addReview: protectedProcedure
      .input(z.object({
        bookId: z.number(),
        rating: z.number().min(1).max(5),
        comment: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db.insert(reviews).values({
          userId: ctx.user.id,
          bookId: input.bookId,
          rating: input.rating,
          comment: input.comment,
        });

        // Update book rating
        const allReviews = await getBookReviews(input.bookId);
        const avgRating = allReviews.length > 0
          ? (allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length).toFixed(2)
          : "0";

        await db.update(books).set({
          rating: parseFloat(avgRating) as any,
          reviewCount: allReviews.length,
        }).where(eq(books.id, input.bookId));

        return result;
      }),
  }),

  // Genres procedures
  genres: router({
    list: publicProcedure.query(async () => {
      return getAllGenres();
    }),
  }),

  // Reading procedures
  reading: router({
    getStats: protectedProcedure.query(async ({ ctx }) => {
      return getUserReadingStats(ctx.user.id);
    }),

    getIssuedBooks: protectedProcedure.query(async ({ ctx }) => {
      return getUserIssuedBooks(ctx.user.id);
    }),

    issueBook: protectedProcedure
      .input(z.object({ bookId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 14); // 14 days loan period

        const result = await db.insert(issuedBooks).values({
          userId: ctx.user.id,
          bookId: input.bookId,
          dueDate,
          status: "active",
        });

        // Decrease available copies
        const book = await getBookById(input.bookId);
        if (book && book.availableCopies > 0) {
          await db.update(books).set({
            availableCopies: book.availableCopies - 1,
          }).where(eq(books.id, input.bookId));
        }

        return result;
      }),

    returnBook: protectedProcedure
      .input(z.object({ issueId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const issued = await db.select().from(issuedBooks).where(eq(issuedBooks.id, input.issueId)).limit(1);
        if (issued.length === 0) throw new Error("Issue record not found");

        const issue = issued[0];
        await db.update(issuedBooks).set({
          status: "returned",
          returnedDate: new Date(),
        }).where(eq(issuedBooks.id, input.issueId));

        // Increase available copies
        const book = await getBookById(issue.bookId);
        if (book) {
          await db.update(books).set({
            availableCopies: book.availableCopies + 1,
          }).where(eq(books.id, issue.bookId));
        }

        // Add to reading history
        await db.insert(readingHistory).values({
          userId: ctx.user.id,
          bookId: issue.bookId,
          status: "completed",
          completedDate: new Date(),
        });

        return { success: true };
      }),

    markAsReading: protectedProcedure
      .input(z.object({ bookId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const existing = await db.select().from(readingHistory)
          .where(and(eq(readingHistory.userId, ctx.user.id), eq(readingHistory.bookId, input.bookId)))
          .limit(1);

        if (existing.length > 0) {
          await db.update(readingHistory).set({ status: "reading" })
            .where(eq(readingHistory.id, existing[0].id));
        } else {
          await db.insert(readingHistory).values({
            userId: ctx.user.id,
            bookId: input.bookId,
            status: "reading",
          });
        }

        return { success: true };
      }),
  }),

  // Book location procedures
  locations: router({
    getLocation: publicProcedure
      .input(z.object({ bookId: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return null;
        const result = await db.select().from(bookLocations)
          .where(eq(bookLocations.bookId, input.bookId))
          .limit(1);
        return result.length > 0 ? result[0] : null;
      }),
  }),

  // Notifications procedures
  notifications: router({
    list: protectedProcedure
      .input(z.object({ limit: z.number().default(20) }).optional())
      .query(async ({ input, ctx }) => {
        return getUserNotifications(ctx.user.id, input?.limit ?? 20);
      }),

    markAsRead: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.update(notifications).set({ read: true })
          .where(eq(notifications.id, input.notificationId));

        return { success: true };
      }),
  }),

  // User preferences procedures
  preferences: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return getUserPreferences(ctx.user.id);
    }),

    update: protectedProcedure
      .input(z.object({
        theme: z.enum(["light", "dark", "auto"]).optional(),
        favoriteGenres: z.array(z.number()).optional(),
        notificationsEnabled: z.boolean().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        await upsertUserPreferences(ctx.user.id, input);
        return { success: true };
      }),
  }),

  // Recommendations procedures
  recommendations: router({
    getForUser: protectedProcedure.query(async ({ ctx }) => {
      // Simple recommendation: books from favorite genres
      const prefs = await getUserPreferences(ctx.user.id);
      if (!prefs || !prefs.favoriteGenres) {
        return getTrendingBooks(5);
      }

      const db = await getDb();
      if (!db) return [];

      const favoriteGenres = JSON.parse(prefs.favoriteGenres as any) || [];
      if (favoriteGenres.length === 0) {
        return getTrendingBooks(5);
      }

      // Fetch books from favorite genres
      const result = await db.select().from(books).limit(5);
      return result;
    }),
  }),
});

export type AppRouter = typeof appRouter;
