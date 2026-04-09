# Smart Digital Library Platform - Setup & Running Guide

## 📋 Prerequisites

Before running the application, ensure you have the following installed:

- **Node.js** (v18+) - [Download](https://nodejs.org/)
- **pnpm** (v8+) - Package manager
  ```bash
  npm install -g pnpm
  ```
- **MySQL/TiDB** - Database (local or cloud)
- **Git** - Version control

---

## 🚀 Quick Start (5 Minutes)

### Step 1: Clone/Navigate to Project
```bash
cd /home/ubuntu/smart_library
```

### Step 2: Install Dependencies
```bash
pnpm install
```

### Step 3: Set Up Environment Variables
Create a `.env.local` file in the project root:

```env
# Database Connection
DATABASE_URL="mysql://username:password@localhost:3306/smart_library"

# OAuth (Manus)
VITE_APP_ID="your-app-id"
OAUTH_SERVER_URL="https://api.manus.im"
VITE_OAUTH_PORTAL_URL="https://manus.im/login"

# JWT Secret
JWT_SECRET="your-secret-key-here"

# Owner Info
OWNER_OPEN_ID="your-open-id"
OWNER_NAME="Your Name"

# Manus APIs
BUILT_IN_FORGE_API_URL="https://api.manus.im"
BUILT_IN_FORGE_API_KEY="your-api-key"
VITE_FRONTEND_FORGE_API_KEY="your-frontend-key"
VITE_FRONTEND_FORGE_API_URL="https://api.manus.im"

# Analytics (Optional)
VITE_ANALYTICS_ENDPOINT="https://analytics.manus.im"
VITE_ANALYTICS_WEBSITE_ID="your-website-id"
```

### Step 4: Run Database Migrations
```bash
pnpm drizzle-kit migrate
```

### Step 5: Seed Sample Data
```bash
node seed.mjs
```

### Step 6: Start Development Server
```bash
pnpm dev
```

The application will start at: **http://localhost:3000**

---

## 📁 Project Structure

```
smart_library/
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/         # Page components (Dashboard, Books, etc.)
│   │   ├── components/    # Reusable UI components
│   │   ├── contexts/      # React contexts (Theme, Auth)
│   │   ├── lib/           # Utilities (tRPC client)
│   │   ├── App.tsx        # Main app with routing
│   │   └── index.css      # Global styles
│   └── public/            # Static files
├── server/                # Express backend
│   ├── routers.ts         # tRPC procedure definitions
│   ├── db.ts              # Database query helpers
│   ├── _core/             # Core infrastructure
│   └── auth.logout.test.ts # Example tests
├── drizzle/               # Database schema & migrations
│   ├── schema.ts          # Table definitions
│   └── migrations/        # Migration files
├── shared/                # Shared types & constants
├── seed.mjs               # Database seeding script
├── package.json           # Dependencies
└── SETUP_GUIDE.md         # This file
```

---

## 🔧 Available Commands

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server (hot reload) |
| `pnpm build` | Build for production |
| `pnpm start` | Run production build |
| `pnpm test` | Run Vitest unit tests |
| `pnpm check` | TypeScript type checking |
| `pnpm format` | Format code with Prettier |
| `pnpm drizzle-kit generate` | Generate migration from schema changes |
| `pnpm drizzle-kit migrate` | Apply database migrations |
| `node seed.mjs` | Populate database with sample data |

---

## 🌐 Accessing the Application

### Local Development
- **URL**: http://localhost:3000
- **Login**: Click "Login" button → Use Manus OAuth
- **Dashboard**: After login, you'll see the dashboard with analytics

### Public Deployment (Manus)
- The project is already deployed on Manus
- Access via: `https://[your-project-name].manus.space`
- Use the Management UI to publish updates

---

## 📊 Database Schema

The application uses 9 tables:

| Table | Purpose |
|-------|---------|
| `users` | User accounts & authentication |
| `genres` | Book categories |
| `books` | Book catalog with metadata |
| `bookLocations` | Physical location (Row → Shelf → Slot) |
| `issuedBooks` | Book checkouts & returns |
| `readingHistory` | User reading progress |
| `reviews` | Book ratings & comments |
| `notifications` | User alerts & recommendations |
| `userPreferences` | Theme & notification settings |

---

## 🔐 Authentication Flow

1. User clicks "Login" on homepage
2. Redirected to Manus OAuth portal
3. User authenticates with Google/Email
4. OAuth callback creates/updates user session
5. User redirected to dashboard
6. Session maintained via secure cookie

**Protected Routes**: Dashboard, Books, My Books, Locator, Reviews, Notifications
**Public Routes**: Home page only

---

## 🎨 Features Overview

### 1. **Reading Analytics Dashboard**
- Books read this month
- Reading streak counter
- Favorite genres (pie chart)
- Monthly reading progress (bar chart)
- Currently reading & trending books

### 2. **Book Catalog**
- Browse 30+ books
- Search by title/author
- View availability
- One-click issue functionality
- Star ratings

### 3. **Smart Book Locator**
- Visual location diagram (Row → Shelf → Slot)
- Mini library map
- Quick book search
- Copy location to clipboard

### 4. **My Books**
- Track issued books
- Due date alerts
- One-click return
- Overdue warnings
- Reading status

### 5. **Social Reviews**
- Write reviews with star ratings
- Read community reviews
- Top reviewed books section
- Review statistics

### 6. **Notifications**
- Due book reminders
- Trending book alerts
- Personalized recommendations
- Review replies

### 7. **Dark/Light Mode**
- Toggle in sidebar
- Smooth theme transitions
- Persistent preference storage

---

## 🧪 Testing

### Run Unit Tests
```bash
pnpm test
```

### Run Specific Test File
```bash
pnpm test server/auth.logout.test.ts
```

### Test Coverage
```bash
pnpm test -- --coverage
```

---

## 🐛 Troubleshooting

### Issue: "Cannot connect to database"
**Solution**: 
- Verify `DATABASE_URL` in `.env.local`
- Ensure MySQL/TiDB server is running
- Check credentials and permissions

### Issue: "OAuth login not working"
**Solution**:
- Verify `VITE_APP_ID` and `OAUTH_SERVER_URL`
- Check that redirect URL matches OAuth configuration
- Clear browser cookies and try again

### Issue: "Port 3000 already in use"
**Solution**:
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 pnpm dev
```

### Issue: "TypeScript errors"
**Solution**:
```bash
# Clear cache and reinstall
rm -rf node_modules .next dist
pnpm install
pnpm check
```

---

## 📦 Deployment

### Deploy to Manus (Recommended)
1. Create checkpoint in Management UI
2. Click "Publish" button
3. Wait for deployment to complete
4. Access via `https://[project].manus.space`

### Deploy to Other Platforms

#### Vercel
```bash
pnpm build
# Deploy `dist/` folder
```

#### Railway/Render
```bash
# Set environment variables in dashboard
# Deploy from Git repository
```

---

## 🔗 API Endpoints

All API calls use tRPC over `/api/trpc`:

### Books
- `trpc.books.list` - Get all books
- `trpc.books.getById` - Get book details
- `trpc.books.getTrending` - Get trending books
- `trpc.books.getReviews` - Get book reviews
- `trpc.books.addReview` - Add review

### Reading
- `trpc.reading.getStats` - Get reading statistics
- `trpc.reading.getIssuedBooks` - Get issued books
- `trpc.reading.issueBook` - Issue a book
- `trpc.reading.returnBook` - Return a book

### Notifications
- `trpc.notifications.list` - Get notifications
- `trpc.notifications.markAsRead` - Mark as read

### Preferences
- `trpc.preferences.get` - Get user preferences
- `trpc.preferences.update` - Update preferences

---

## 📚 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, TypeScript, Tailwind CSS 4 |
| **Backend** | Express 4, tRPC 11, Node.js |
| **Database** | MySQL/TiDB, Drizzle ORM |
| **Auth** | Manus OAuth, JWT |
| **UI Components** | shadcn/ui, Recharts |
| **Styling** | Tailwind CSS with custom theme |
| **Testing** | Vitest |
| **Build** | Vite, esbuild |

---

## 🤝 Contributing

To add new features:

1. **Update Database Schema** (if needed)
   ```bash
   # Edit drizzle/schema.ts
   pnpm drizzle-kit generate
   pnpm drizzle-kit migrate
   ```

2. **Add Backend Procedures**
   ```bash
   # Edit server/routers.ts
   ```

3. **Build Frontend Pages**
   ```bash
   # Create client/src/pages/FeatureName.tsx
   ```

4. **Write Tests**
   ```bash
   # Create server/feature.test.ts
   pnpm test
   ```

5. **Update Routes** (if needed)
   ```bash
   # Edit client/src/App.tsx
   ```

---

## 📞 Support

- **Documentation**: See README.md in project root
- **Issues**: Check GitHub issues or contact support
- **Manus Docs**: https://docs.manus.im

---

## 📝 License

This project is provided as-is for educational and commercial use.

---

**Happy Reading! 📚**
