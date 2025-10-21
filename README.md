# FutureClass LMS - AI-Powered Learning Management System

Transform education with intelligent quiz generation, personalized learning paths, and real-time analytics for teachers and students.

## 🚀 Features

### 🎯 Core MVP Features
- **Role-Based Authentication**: Teacher and student accounts with custom onboarding
- **AI Quiz Generation**: Create engaging assessments in seconds using GPT-4
- **Smart Dashboard**: Role-specific interfaces with analytics and insights
- **Class Management**: Create classes, enroll students, and track progress
- **Real-time Analytics**: Monitor student performance and identify learning gaps

### 🧠 AI-Powered Assessment Engine
- **Topic-Based Generation**: Input any educational topic
- **Difficulty Levels**: Easy, Medium, Hard with appropriate complexity
- **Quality Validation**: Automatic question quality scoring
- **Multiple Question Types**: Multiple choice with explanations
- **Instant Feedback**: Detailed explanations for correct answers

### 👥 User Roles
- **Teachers**: Create classes, generate quizzes, monitor student progress
- **Students**: Join classes, take assessments, track learning journey

## 🛠 Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Authentication**: Clerk with role-based access control
- **Database**: Supabase (PostgreSQL) with Row Level Security
- **AI**: OpenAI GPT-4 for quiz generation
- **UI Components**: Shadcn/ui, Radix UI
- **Charts**: Recharts for analytics
- **State Management**: React Query, Server Components

## 📋 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account
- OpenAI API key
- Clerk account

### 1. Clone and Install

```bash
git clone <repository-url>
cd futureclass-lms
npm install
```

### 2. Environment Setup

Copy `.env.example` to `.env.local` and configure:

```bash
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxx
CLERK_SECRET_KEY=sk_test_xxxxxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# OpenAI
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

### 3. Database Setup

```bash
# Set up the database schema
npm run db:setup

# Check database connection
npm run db:check
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## 📁 Project Structure

```
futureclass-lms/
├── app/                          # Next.js app router
│   ├── api/                      # API routes
│   │   ├── assessments/          # Quiz generation and management
│   │   └── user/                 # User management
│   ├── dashboard/                # Role-specific dashboards
│   │   ├── teacher/              # Teacher interface
│   │   └── student/              # Student interface
│   ├── onboarding/               # User onboarding flow
│   └── sign-up/                  # Custom sign-up pages
├── components/                   # React components
│   ├── quiz/                     # Quiz-related components
│   ├── student/                  # Student-specific components
│   └── ui/                       # Reusable UI components
├── lib/                         # Utility libraries
│   ├── auth.ts                   # Authentication helpers
│   ├── openai.ts                 # OpenAI integration
│   ├── supabase.ts               # Supabase client
│   └── env.ts                    # Environment validation
├── types/                       # TypeScript type definitions
├── supabase/migrations/         # Database migrations
├── documentation/               # Detailed documentation
└── scripts/                     # Setup and utility scripts
```

## 🔐 Authentication Flow

1. **Role Selection**: Users choose Teacher or Student
2. **Clerk Authentication**: Email/password or social login
3. **Onboarding**: Complete profile with subject selection (teachers)
4. **Role-Based Dashboard**: Redirected to appropriate interface
5. **Route Protection**: Middleware enforces role-based access

## 📊 Database Schema

### Core Tables
- `profiles`: User profiles with roles and subjects
- `subjects`: Available subjects for classes
- `classes`: Course/class information
- `enrollments`: Student-class relationships
- `assessments`: Quiz/test metadata
- `questions`: Individual questions
- `answer_choices`: Multiple choice options
- `student_responses`: Student answers and results

### Security Features
- **Row Level Security (RLS)**: Data isolation by user role
- **Teacher Access**: Only see own classes and students
- **Student Privacy**: Only see own progress and enrolled classes

## 🧠 AI Quiz Generation

### Features
- **Topic-Based**: Generate questions from any educational topic
- **Quality Control**: Automatic validation and retry logic
- **Difficulty Levels**: Easy, Medium, Hard complexity
- **Explanations**: Detailed explanations for correct answers
- **Batch Generation**: Create multiple questions at once

### Usage
```typescript
const response = await fetch('/api/assessments/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    topic: 'American Civil War',
    difficulty_level: 'medium',
    question_count: 10
  })
})
```

## 📱 User Interfaces

### Teacher Dashboard
- **Overview**: Class stats, quick actions, alerts
- **Classes**: Create and manage classes
- **Quiz Generator**: AI-powered assessment creation
- **Analytics**: Student performance and insights

### Student Dashboard
- **Overview**: Enrolled classes, progress stats
- **My Classes**: View enrolled classes with progress
- **Assignments**: Complete assessments and view results
- **Progress**: Track learning journey and achievements

## 🔧 Development

### Database Migrations
```bash
# Create new migration
# Add SQL file to supabase/migrations/

# Apply migrations
npm run db:setup
```

### Environment Validation
The app uses Zod for environment variable validation. Check `lib/env.ts` for required variables.

### Component Development
- Use Shadcn/ui components for consistency
- Follow TypeScript best practices
- Test role-based functionality

### API Development
- Server-side route protection using auth helpers
- Zod schema validation for request/response
- Proper error handling and status codes

## 🧪 Testing

### Authentication Testing
```bash
# Test role-based access
npm run test:auth

# Test middleware protection
npm run test:middleware
```

### Database Testing
```bash
# Test RLS policies
npm run test:db

# Test API endpoints
npm run test:api
```

## 📚 Documentation

- [Database Setup](./documentation/database_setup.md)
- [Authentication Guide](./documentation/authentication_setup.md)
- [AI Quiz Generation](./documentation/ai_quiz_generation.md)
- [API Reference](./documentation/api_reference.md)

## 🚀 Deployment

### Environment Setup
1. Configure production environment variables
2. Set up Supabase production project
3. Configure Clerk production application
4. Set up OpenAI API quota

### Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Database Migration
```bash
# Apply to production
npm run db:setup
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

### Development Guidelines
- Follow the existing code style
- Use TypeScript for type safety
- Test role-based functionality
- Update documentation

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

### Common Issues

**Authentication Problems**
- Check Clerk configuration
- Verify environment variables
- Ensure proper middleware setup

**Database Issues**
- Run `npm run db:check` to verify connection
- Check RLS policies
- Verify Supabase configuration

**AI Generation Issues**
- Check OpenAI API key and quota
- Verify prompt engineering
- Review error handling

### Getting Help
- Check the documentation files
- Review the GitHub issues
- Contact the development team

## 🔮 Roadmap

### Phase 1: Core MVP ✅
- [x] Authentication and onboarding
- [x] AI quiz generation
- [x] Teacher dashboard
- [x] Student dashboard

### Phase 2: Enhanced Features
- [ ] Real-time quiz sessions
- [ ] Advanced analytics
- [ ] File uploads for learning materials
- [ ] Email notifications

### Phase 3: Enterprise Features
- [ ] Parent portal
- [ ] School administration
- [ ] LMS integrations
- [ ] Advanced reporting

## 🌟 Acknowledgments

Built with:
- [Next.js](https://nextjs.org/) - React framework
- [Clerk](https://clerk.com/) - Authentication
- [Supabase](https://supabase.com/) - Database and backend
- [OpenAI](https://openai.com/) - AI capabilities
- [Shadcn/ui](https://ui.shadcn.com/) - UI components

---

Transform education with AI-powered learning management. 🚀