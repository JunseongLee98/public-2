# Website Sharer - URL Preview with Database and Authentication

A web application that allows users to share website links, preview them using OpenGraph metadata, store them in a MongoDB database, and authenticate using Azure AD.

## A5

### Deployed Website
**URL**: (To be updated after deployment)

### What Changed in A5
- Added authentication and session management using Azure AD (Microsoft Identity Platform)
- Implemented login and logout functionality
- Created v3 API with authentication requirements
- Modified Post schema to automatically store username from authenticated session
- Added user identity endpoint to check login status
- Added username filtering to posts endpoint
- Updated client code to display user information and conditionally show post form based on login status

### Authentication Setup
- Uses `express-session` for session management
- Uses `microsoft-identity-express` for Azure AD authentication
- Requires Azure AD App Registration with:
  - Client ID (CLIENT_ID)
  - Tenant ID (TENANT_ID)
  - Client Secret (CLIENT_SECRET)
  - Redirect URI configured in Azure AD (e.g., `https://yourdomain.com/redirect` or `http://localhost:3000/redirect`)

### Environment Variables Required
- `CLIENT_ID` - Azure AD Application (client) ID
- `TENANT_ID` - Azure AD Tenant ID
- `CLIENT_SECRET` - Azure AD Client Secret
- `REDIRECT_URI` - Redirect URI for authentication (e.g., `/redirect` or full URL like `https://yourdomain.com/redirect`)
- `SESSION_SECRET` - Secret key for session encryption
- `MONGODB_URI` - MongoDB connection string
- `NODE_ENV` - Set to `production` for production deployment (optional)

### v3 API Endpoints
- `GET /api/v3/users/myIdentity` - Get current user identity
  - Returns `{ status: "loggedout" }` if not logged in
  - Returns `{ status: "loggedin", userInfo: { name: "...", username: "..." } }` if logged in
- `POST /api/v3/posts` - Create a new post (requires authentication)
  - Returns 401 error if not logged in
  - Automatically uses username from session
  - Requires `url` and `description` in request body
- `GET /api/v3/posts` - Retrieve all posts with previews
  - Returns all posts with `username` field included
  - Optional query parameter: `?username=<username>` to filter by username
- `GET /api/v3/urls/preview?url=<target_url>` - Generate URL preview

### Authentication Routes
- `GET /signin` - Sign in with Azure AD
- `GET /signout` - Sign out and clear session
- `GET /unauthorized` - Unauthorized access page

### Database Schema
The Post schema includes:
- `url` (String, required)
- `description` (String, required)
- `username` (String, required) - automatically set from authenticated session
- `created_date` (Date, default: now)

## Features

### URL Preview
- Extract and display OpenGraph metadata (title, description, image, site name, type, locale)
- Beautiful card-based preview with hover effects
- Fallback to HTML title tag if OpenGraph title is missing
- Error handling for invalid URLs

### Database Integration
- MongoDB database to store shared URLs
- Post schema includes: URL, description, username, and creation date
- RESTful API endpoints for creating and retrieving posts

### User Interface
- Modern Bootstrap-based design
- Form validation and user feedback
- Real-time status messages
- Responsive layout
- User identity display in navigation
- Conditional post form (only visible when logged in)

## Technical Implementation
- **Frontend**: HTML, CSS, JavaScript with fetch API
- **Backend**: Node.js with Express
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: Azure AD with Microsoft Identity Express
- **Dependencies**: 
  - express
  - express-session
  - microsoft-identity-express
  - mongoose
  - node-fetch
  - node-html-parser

## Running Locally
1. Clone the repository
2. Install dependencies: `npm install`
3. Set up MongoDB Atlas:
   - Go to [MongoDB Atlas](https://www.mongodb.com/free-cloud-database)
   - Create a free account and cluster
   - Create a database user
   - Get your connection string
   - Set the `MONGODB_URI` environment variable
4. Set up Azure AD:
   - Create an Azure AD App Registration
   - Configure redirect URI: `http://localhost:3000/redirect`
   - Create a client secret
   - Set environment variables: `CLIENT_ID`, `TENANT_ID`, `CLIENT_SECRET`
5. Set `SESSION_SECRET` environment variable (any random string)
6. Start the server: `npm start`
7. Open your browser to `http://localhost:3000`

## Security Features
- **XSS Protection**: All HTML content from URLs is sanitized to prevent malicious JavaScript execution
- **Content Security Policy**: Headers prevent unauthorized script execution
- **Input Validation**: All user inputs are validated and sanitized
- **Error Handling**: Graceful handling of database connection failures
- **Session Security**: Secure cookies in production, HTTP-only cookies
- **Authentication**: Azure AD authentication for secure user sessions

## Deployment

### Azure App Service Deployment
1. Deploy Node app to Azure App Service
2. Set environment variables in Azure Portal:
   - `CLIENT_ID`
   - `TENANT_ID`
   - `CLIENT_SECRET`
   - `REDIRECT_URI` (set to your deployed domain, e.g., `https://yourdomain.com/redirect`)
   - `SESSION_SECRET`
   - `MONGODB_URI`
   - `NODE_ENV=production`
3. Configure custom domain (optional)
4. Enable HTTPS
5. Add redirect URI in Azure AD App Registration for your production domain

### Custom Domain & HTTPS
1. Purchase/claim a domain (e.g., from `https://nc.me`)
2. In Azure App Service → Custom domains → Add custom domain → Verify via TXT/CNAME
3. Map domain (CNAME or A record) at registrar to your Azure app hostname
4. Enable HTTPS: TLS/SSL settings → Private Key Certificates (App Service Managed) → Create binding
5. Add redirect URI in Azure AD: `https://yourdomain.com/redirect`
6. Update `REDIRECT_URI` environment variable if needed
7. Confirm site loads over HTTPS at the custom domain

## Testing
For testing authentication locally, you can use the fake login/logout routes (REMOVE IN PRODUCTION):
- `GET /fakelogin?name=username` - Fake login with given username
- `GET /fakelogout` - Fake logout

**WARNING**: These routes are a security vulnerability and should never be included in production code.

