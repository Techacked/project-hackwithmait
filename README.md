# Civic Beacon App

A modern civic engagement platform that empowers citizens to report community issues, track progress, and collaborate on local improvements. Built with React, TypeScript, and Supabase.

## 🚀 Features

### Core Functionality
- **Report Issues**: Submit detailed reports about community problems with photos, descriptions, and location data
- **Track Progress**: Monitor the status of your reports from submission to resolution
- **Community Dashboard**: View statistics and impact metrics for your contributions
- **Leaderboard**: Compete with other citizens to become the most active community reporter
- **Real-time Updates**: Get notifications when report statuses change

### User Experience
- **Responsive Design**: Optimized for mobile and desktop devices
- **Intuitive Navigation**: Bottom navigation bar for easy access to key features
- **AI Assistant**: Floating AI agent provides contextual help and guidance
- **Dark/Light Mode**: Theme support for user preference
- **Offline Support**: Basic functionality works without internet connection

### Technical Features
- **Authentication**: Secure user authentication with Supabase Auth
- **Real-time Database**: Live updates using Supabase real-time subscriptions
- **File Uploads**: Image upload support for report documentation
- **Geolocation**: Location-based reporting capabilities
- **Data Analytics**: Comprehensive reporting and analytics dashboard

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **UI Framework**: shadcn/ui, Tailwind CSS, Radix UI
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Real-time)
- **State Management**: React Query (TanStack Query)
- **Routing**: React Router DOM
- **Icons**: Lucide React
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts
- **Notifications**: Sonner

## 📱 Pages & Components

### Main Pages
- **Dashboard** (`/dashboard`): Personal statistics, quick actions, and overview
- **Create Report** (`/create-report`): Form to submit new community issues
- **My Reports** (`/my-reports`): View and manage your submitted reports
- **Community** (`/community`): Browse all community reports
- **Leaderboard** (`/leaderboard`): Top contributors and community rankings
- **Profile** (`/profile`): User profile management and settings

### Key Components
- **FloatingAIAgent**: AI-powered help widget
- **BottomNav**: Mobile-friendly navigation
- **ReportCard**: Reusable report display component
- **StatsCard**: Dashboard statistics display

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Supabase account and project

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd civic-beacon-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   Add your Supabase URL and anon key to `.env`

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   ```

## 📊 Database Schema

### Tables
- **profiles**: User profile information
- **reports**: Community issue reports
- **report_comments**: Comments on reports
- **report_votes**: User votes on reports

### Key Relationships
- Reports belong to users (created_by)
- Comments belong to reports and users
- Votes belong to reports and users

## 🔧 Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Project Structure
```
civic-beacon-app/
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── ui/            # shadcn/ui components
│   │   └── FloatingAIAgent.tsx
│   ├── pages/             # Route components
│   ├── integrations/      # External service integrations
│   │   └── supabase/      # Supabase client and types
│   └── lib/               # Utility functions
├── supabase/
│   └── migrations/        # Database migrations
└── dist/                  # Production build output
```

## 🚀 Deployment

### Using Lovable
1. Open [Lovable Project](https://lovable.dev/projects/35c73528-f268-4b4f-9642-75d8e8a346d4)
2. Click Share → Publish

### Manual Deployment
1. Build the project: `npm run build`
2. Deploy the `dist/` folder to your hosting provider
3. Configure environment variables on your host

### Custom Domain
Connect a custom domain via Project Settings → Domains in Lovable.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m 'Add some feature'`
4. Push to branch: `git push origin feature/your-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with [Lovable](https://lovable.dev)
- UI components from [shadcn/ui](https://ui.shadcn.com)
- Icons from [Lucide](https://lucide.dev)
- Backend powered by [Supabase](https://supabase.com)
