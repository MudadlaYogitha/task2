# Next.js Scheduler - Google Calendar Integration

A comprehensive appointment scheduling platform built with Next.js that connects buyers and sellers through seamless Google Calendar integration.

## 🚀 Features

### For Buyers
- **Browse Sellers**: Search and filter service providers by name, bio, and services
- **Real-time Availability**: View available time slots based on seller's Google Calendar
- **Instant Booking**: Book appointments with automatic calendar event creation
- **Appointment Management**: View upcoming and past appointments

### For Sellers
- **Google Calendar Integration**: Sync availability in real-time with your Google Calendar
- **Profile Management**: Set hourly rates, services, and weekly availability
- **Booking Management**: Track client appointments and meetings
- **Automatic Calendar Events**: Appointments automatically appear in your Google Calendar

### Core Features
- **Google OAuth Authentication**: Secure login with Google accounts
- **Dual Role System**: Users can act as both buyers and sellers
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Real-time Updates**: Live synchronization with Google Calendar
- **Meeting Links**: Automatic Google Meet integration for appointments

## 🛠️ Tech Stack

- **Framework**: Next.js 13 (App Router)
- **Language**: TypeScript
- **Authentication**: NextAuth.js with Google OAuth
- **Database**: MongoDB with Mongoose
- **UI Components**: Shadcn/ui with Tailwind CSS
- **Calendar Integration**: Google Calendar API
- **Icons**: Lucide React
- **Date Handling**: date-fns

## 📋 Prerequisites

Before running this project, make sure you have:

1. Node.js 18+ installed
2. A Google Cloud Project with Google Calendar API enabled
3. MongoDB database (Atlas or local)
4. Google OAuth 2.0 credentials

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd nextjs-scheduler
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret-key-here
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
MONGO_URI=mongodb+srv://multiagent:multiagent@cluster0.lujrnh3.mongodb.net/sellbuy?retryWrites=true&w=majority&appName=Cluster0
```

### 4. Google Cloud Setup

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google Calendar API
4. Create OAuth 2.0 credentials:
   - Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
   - Set application type to "Web application"
   - Add authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback/google` (development)
     - `https://yourdomain.com/api/auth/callback/google` (production)
5. Copy the Client ID and Client Secret to your `.env.local` file

### 5. Required OAuth Scopes

The application requests the following Google OAuth scopes:
- `openid email profile` - Basic user information
- `https://www.googleapis.com/auth/calendar.events` - Create calendar events
- `https://www.googleapis.com/auth/calendar.readonly` - Read calendar information

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📱 User Flow

### Buyer Journey
1. **Sign In**: Authenticate with Google account
2. **Choose Role**: Select "Buyer" during initial setup
3. **Browse Sellers**: Search for service providers
4. **View Availability**: Select a seller and choose a date
5. **Book Appointment**: Select a time slot and confirm booking
6. **Manage Appointments**: View upcoming and past appointments

### Seller Journey
1. **Sign In**: Authenticate with Google account (grants calendar permissions)
2. **Choose Role**: Select "Seller" during initial setup
3. **Set Up Profile**: Configure services, rates, and availability
4. **Manage Calendar**: Sync with Google Calendar for real-time availability
5. **Receive Bookings**: Get notified of new appointments
6. **Track Appointments**: Monitor client meetings and schedule

## 🏗️ Project Structure

```
app/
├── api/                          # API routes
│   ├── auth/                     # Authentication endpoints
│   ├── appointments/             # Appointment management
│   ├── sellers/                  # Seller operations
│   └── user/                     # User profile management
├── auth/                         # Authentication pages
│   ├── signin/                   # Sign-in page
│   └── role-setup/               # Role selection page
├── book-appointment/             # Appointment booking page
├── appointments/                 # Appointments management page
├── profile/                      # User profile page
└── dashboard/                    # User dashboard

components/
├── ui/                           # Reusable UI components
├── navbar.tsx                    # Navigation component
└── session-provider.tsx          # Session context provider

lib/
├── auth.ts                       # NextAuth configuration
├── mongodb.ts                    # Database connection
├── google-calendar.ts            # Google Calendar service
└── utils.ts                      # Utility functions

models/
├── User.ts                       # User schema
└── Appointment.ts                # Appointment schema
```

## 🔐 Security Features

- **Secure Authentication**: Google OAuth 2.0 implementation
- **Token Management**: Secure storage of refresh tokens
- **Role-Based Access**: Separate buyer and seller permissions
- **Data Validation**: Input validation on all API endpoints
- **Database Security**: MongoDB connection with authentication

## 🚀 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set up environment variables in Vercel dashboard
4. Update `NEXTAUTH_URL` to your production domain
5. Update Google OAuth redirect URIs to include your production URL
6. Deploy!

### Environment Variables for Production

Make sure to set these environment variables in your deployment platform:

```env
NEXTAUTH_URL=https://yourdomain.com
NEXTAUTH_SECRET=your-production-secret
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
MONGO_URI=your-mongodb-connection-string
```

## 📊 Database Schema

### User Model
- Basic profile information (name, email, role)
- Seller-specific fields (hourly rate, services, availability)
- Google Calendar integration tokens

### Appointment Model
- Appointment details (title, description, time)
- Buyer and seller references
- Google Calendar event IDs
- Meeting links and status

## 🔧 API Endpoints

- `GET/POST /api/appointments` - Appointment management
- `GET /api/sellers` - Seller listing and search
- `GET /api/sellers/[id]/availability` - Seller availability
- `GET/PUT /api/user/profile` - User profile management
- `POST /api/auth/setup-role` - Role selection during onboarding

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, please open an issue in the GitHub repository or contact the development team.

---

**Built with ❤️ using Next.js, Google Calendar API, and modern web technologies.**