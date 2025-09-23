# Vercel Deployment Guide for NestJS Backend

## Problem Solved
The error "No Output Directory named 'public' found" occurs because Vercel expects a `public` directory by default, but NestJS applications build to a `dist` directory.

## Solution Implemented

### 1. Created `vercel.json` Configuration
- Configured Vercel to use the `api/index.js` as the serverless function entry point
- Set up proper routing to handle all requests through the NestJS application
- Added function timeout configuration (30 seconds)

### 2. Created Serverless Entry Point (`api/index.js`)
- Serverless-compatible NestJS application wrapper
- Proper Express.js integration for Vercel
- Error handling for serverless environment
- Maintains all original functionality (CORS, validation, Swagger docs)

### 3. Added `.vercelignore` File
- Excludes unnecessary files from deployment
- Reduces deployment size and improves performance

## Deployment Steps

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Deploy to Vercel:**
   ```bash
   # If using Vercel CLI
   vercel --prod
   
   # Or connect your GitHub repository to Vercel dashboard
   ```

3. **Environment Variables:**
   Make sure to set the following environment variables in Vercel dashboard:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `CORS_ORIGINS`
   - `API_PREFIX`
   - `ENABLE_API_DOCS`
   - Any other environment variables your app needs

## File Structure for Vercel
```
backend/
├── api/
│   └── index.js          # Serverless entry point
├── dist/                 # Built NestJS application
├── vercel.json          # Vercel configuration
├── .vercelignore        # Files to ignore during deployment
└── package.json         # Dependencies and scripts
```

## Key Configuration Details

### vercel.json
- Routes all requests to `api/index.js`
- Uses `@vercel/node` runtime
- Sets 30-second timeout for functions
- Configures production environment

### api/index.js
- Creates NestJS app with Express adapter
- Maintains singleton pattern for performance
- Includes all middleware and configuration
- Handles serverless function lifecycle

## Testing the Deployment

After deployment, test these endpoints:
- `GET /api/health` - Health check
- `GET /api/docs` - Swagger documentation
- `GET /api/auth/status` - Authentication status

## Troubleshooting

1. **Build Errors:** Ensure all dependencies are in `package.json`
2. **Runtime Errors:** Check environment variables are set correctly
3. **Timeout Issues:** Increase `maxDuration` in `vercel.json` if needed
4. **CORS Issues:** Verify `CORS_ORIGINS` environment variable

## Performance Considerations

- The serverless function will cold start on first request
- Subsequent requests will be faster due to singleton pattern
- Consider using Vercel Pro for longer timeout limits if needed
- Monitor function execution time in Vercel dashboard
