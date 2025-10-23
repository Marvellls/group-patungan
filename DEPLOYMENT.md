# Deployment Checklist

## Before Deploying to Production

### 1. Environment Variables
Update `.env.production` or hosting environment variables:
```bash
MONGODB_URI=your-production-mongodb-url
NEXTAUTH_SECRET=generate-new-secret-with-openssl-rand-base64-32
NEXTAUTH_URL=https://your-domain.com
```

### 2. Replace Mock Database with Real MongoDB
- [ ] Revert changes in `/lib/auth.ts` to use `dbConnect` and `User` model
- [ ] Revert changes in `/app/api/auth/register/route.ts`
- [ ] Revert changes in `/app/api/groups/route.ts`
- [ ] Delete `/lib/mockDb.ts` (only for local testing)

### 3. Build for Production
```bash
npm run build
npm start
```

### 4. What Gets Automatically Removed in Production:
✅ Next.js Developer Tools (automatically hidden)
✅ React DevTools overlay
✅ Hot reload warnings
✅ Turbopack indicators
✅ Development console logs (if using proper logging)

### 5. Security Checklist
- [ ] Change NEXTAUTH_SECRET to a secure random string
- [ ] Enable HTTPS (usually automatic on Vercel/Netlify)
- [ ] Set up MongoDB IP whitelist (if using Atlas)
- [ ] Review CORS settings
- [ ] Remove any test/demo accounts

### 6. Recommended Hosting Platforms
- **Vercel** (easiest for Next.js) - https://vercel.com
- **Netlify** - https://netlify.com
- **Railway** - https://railway.app
- **Render** - https://render.com

All these platforms automatically:
- Hide developer tools
- Enable production optimizations
- Compress assets
- Set proper caching headers

### 7. Vercel Deployment (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Or push to GitHub and connect repository to Vercel.

---

**Note:** Developer tools and debug overlays are **automatically disabled** when you run `npm run build` and deploy. You don't need to manually remove anything! 🚀
