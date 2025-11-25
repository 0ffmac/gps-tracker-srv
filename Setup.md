# GPS Tracker App - Complete Setup Guide

## 🚀 Quick Start

### Step 1: Create Project Structure

```bash
# Create the project
npx create-next-app@latest gps-tracker-app --typescript --tailwind --app --src-dir
cd gps-tracker-app

# Install all dependencies
npm install next-auth@beta @auth/prisma-adapter @prisma/client bcryptjs leaflet react-leaflet framer-motion lucide-react zod react-hook-form @hookform/resolvers

# Install dev dependencies
npm install -D @types/bcryptjs @types/leaflet prisma
```

### Step 2: Initialize Prisma

```bash
npx prisma init
```

### Step 3: Configure Environment Variables

Create `.env.local` in the root directory:

```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-a-random-secret-here-use-openssl-rand-base64-32

# GitHub OAuth (Get from https://github.com/settings/developers)
GITHUB_ID=your_github_client_id_here
GITHUB_SECRET=your_github_client_secret_here

# Google OAuth (Get from https://console.cloud.google.com/)
GOOGLE_ID=your_google_client_id_here
GOOGLE_SECRET=your_google_client_secret_here
```

**Generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

### Step 4: Setup OAuth Providers

#### GitHub OAuth:
1. Go to: https://github.com/settings/developers
2. Click "New OAuth App"
3. Fill in:
   - Application name: GPS Tracker
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
4. Copy Client ID and Client Secret to `.env.local`

#### Google OAuth:
1. Go to: https://console.cloud.google.com/
2. Create a new project or select existing
3. Enable Google+ API
4. Go to Credentials → Create Credentials → OAuth 2.0 Client ID
5. Configure OAuth consent screen
6. Create OAuth client:
   - Application type: Web application
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
7. Copy Client ID and Client Secret to `.env.local`

### Step 5: Create Database and Run Migrations

```bash
# Generate Prisma Client
npx prisma generate

# Create database and run migrations
npx prisma migrate dev --name init

# (Optional) Open Prisma Studio to view database
npx prisma studio
```

### Step 6: Update next-auth types

Create `src/types/next-auth.d.ts`:

```typescript
import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
    };
  }
}
```

### Step 7: Run the Application

```bash
npm run dev
```

Visit: http://localhost:3000

## 📁 Complete File Structure

After copying all the artifacts I provided, your structure should look like:

```
gps-tracker-app/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   └── login/
│   │   │       └── page.tsx
│   │   ├── (dashboard)/
│   │   │   └── dashboard/
│   │   │       └── page.tsx
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── [...nextauth]/
│   │   │   │   │   └── route.ts
│   │   │   │   └── register/
│   │   │   │       └── route.ts
│   │   │   └── locations/
│   │   │       └── route.ts
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── providers.tsx
│   │   └── globals.css
│   ├── components/
│   │   └── dashboard/
│   │       └── Map.tsx
│   ├── lib/
│   │   ├── auth.ts
│   │   └── db.ts
│   ├── types/
│   │   └── next-auth.d.ts
│   └── middleware.ts
├── .env.local
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## 🎨 Design Features

Your app now includes:

✅ **Landing Page**
- Stunning gradient backgrounds
- Smooth animations with Framer Motion
- Feature showcase
- Call-to-action sections
- Responsive design

✅ **Authentication**
- Email/Password login
- GitHub OAuth
- Google OAuth  
- Beautiful login form with glassmorphism
- Animated background effects

✅ **Dashboard**
- Real-time GPS tracking
- Interactive Leaflet map
- Location history with polyline routes
- Stats cards (Total Points, Distance, Duration)
- Live status indicator
- Responsive layout

✅ **Backend**
- Secure authentication with NextAuth
- Protected API routes
- Prisma ORM with SQLite (easily switch to PostgreSQL)
- User-specific location data
- RESTful API endpoints

## 🔧 Customization

### Change Colors

Edit `src/app/globals.css` to modify the color scheme:

```css
:root {
  --primary: 262 83% 58%;  /* Purple */
  --secondary: 210 40% 96.1%;
  /* Add your custom colors */
}
```

### Add Features

1. **Geofencing**: Add alerts when user enters/exits areas
2. **Sharing**: Share location with family members
3. **History Export**: Download location data as CSV/JSON
4. **Mobile App**: Build React Native companion app
5. **Notifications**: Add push notifications for alerts

### Switch to PostgreSQL

Update `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Update `.env.local`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/gpsdb"
```

## 🚨 Troubleshooting

### Prisma Issues
```bash
# Clear and regenerate
npx prisma generate
npx prisma migrate reset
```

### Next-auth Errors
- Ensure NEXTAUTH_SECRET is set
- Check OAuth callback URLs match exactly
- Verify OAuth apps are enabled

### Map Not Loading
- Check Leaflet CSS is imported
- Ensure dynamic import is used (SSR disabled)
- Verify location permissions in browser

### Build Errors
```bash
# Clear Next.js cache
rm -rf .next
npm run build
```

## 📱 Mobile App Integration

To connect a mobile app for live tracking:

1. Create a mobile app (React Native, Flutter, or native)
2. Request location permissions
3. Send location updates to: `POST /api/locations`
4. Include auth token in headers

Example mobile update:
```javascript
fetch('https://your-domain.com/api/locations', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
    deviceId: Device.modelName
  })
});
```

## 🌐 Deployment

### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard
# Update OAuth callback URLs to production domain
```

### Deploy to Railway/Render

1. Connect GitHub repository
2. Add environment variables
3. Add build command: `npm run build`
4. Add start command: `npm start`
5. Update OAuth callbacks to production URL

## 📊 Database Management

View and manage data:
```bash
npx prisma studio
```

Backup database:
```bash
# SQLite
cp prisma/dev.db prisma/backup.db

# PostgreSQL
pg_dump dbname > backup.sql
```

## 🎯 Next Steps

1. ✅ Complete OAuth provider setup
2. ✅ Test authentication flow
3. ✅ Enable location tracking in browser
4. ✅ Customize colors and branding
5. 📱 Build mobile companion app
6. 🔔 Add notification system
7. 👥 Add family sharing features
8. 🌍 Deploy to production

## 💡 Tips

- Test on mobile devices for real GPS tracking
- Use HTTPS in production for geolocation API
- Implement rate limiting for API endpoints
- Add error boundaries for better UX
- Cache location data for offline support
- Optimize map rendering for battery life

---

**Your GPS tracking app is now ready! 🎉**

Need help? Check the artifacts for detailed code examples.