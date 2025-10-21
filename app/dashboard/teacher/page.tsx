import { requireTeacher, getUserClasses } from '@/lib/auth'
import { QuizGenerator } from '@/components/quiz/quiz-generator'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Users, BookOpen, Brain, BarChart3, Plus, Clock, TrendingUp, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { ClassWithDetails } from '@/types/database'

async function getTeacherAnalytics(teacherId: string) {
  // This would typically fetch real analytics data
  // For now, return mock data
  return {
    totalClasses: 0,
    totalStudents: 0,
    totalAssessments: 0,
    averageScore: 0,
    completionRate: 0,
    strugglingStudents: [],
    recentActivity: [],
    topTopics: [],
    commonMisconceptions: []
  }
}

export default async function TeacherDashboard() {
  const user = await requireTeacher()
  const classes = await getUserClasses(user.clerkUser.id) as ClassWithDetails[]
  const analytics = await getTeacherAnalytics(user.profile?.id || '')

  const statsCards = [
    {
      title: 'My Classes',
      value: classes.length,
      subtitle: 'Active classes',
      icon: BookOpen,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10'
    },
    {
      title: 'Total Students',
      value: classes.reduce((sum, cls) => sum + (cls._count?.enrollments || 0), 0),
      subtitle: 'Enrolled students',
      icon: Users,
      color: 'text-green-400',
      bgColor: 'bg-green-500/10'
    },
    {
      title: 'Assessments',
      value: analytics.totalAssessments,
      subtitle: 'Created assessments',
      icon: Brain,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10'
    },
    {
      title: 'Avg Score',
      value: `${analytics.averageScore}%`,
      subtitle: 'Class average',
      icon: BarChart3,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/10'
    }
  ]

  return (
    <div className="min-h-screen bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Teacher Dashboard</h1>
          <p className="text-blue-300 mt-2">
            Welcome back, {user.profile?.full_name || 'Teacher'}!
            {user.profile?.subject && ` Teaching ${user.profile.subject}`}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsCards.map((stat, index) => (
            <Card key={index} className="bg-slate-800 border-slate-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-400">{stat.title}</p>
                    <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                    <p className="text-xs text-slate-500 mt-1">{stat.subtitle}</p>
                  </div>
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-slate-800 border-slate-700">
            <TabsTrigger value="overview" className="text-slate-300">Overview</TabsTrigger>
            <TabsTrigger value="classes" className="text-slate-300">Classes</TabsTrigger>
            <TabsTrigger value="quiz-generator" className="text-slate-300">Generate Quiz</TabsTrigger>
            <TabsTrigger value="analytics" className="text-slate-300">Analytics</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Classes */}
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    Recent Classes
                  </CardTitle>
                  <CardDescription className="text-slate-400">
                    Your most recently active classes
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {classes.length > 0 ? (
                    <div className="space-y-3">
                      {classes.slice(0, 3).map((cls) => (
                        <div key={cls.id} className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
                          <div>
                            <h4 className="font-medium text-white">{cls.title}</h4>
                            <p className="text-sm text-slate-400">
                              {cls.subject?.name} • {cls._count?.enrollments || 0} students
                            </p>
                          </div>
                          <Badge variant={cls.is_active ? 'default' : 'secondary'}>
                            {cls.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      ))}
                      {classes.length > 3 && (
                        <Link href="/dashboard/teacher/classes">
                          <Button variant="ghost" className="w-full text-blue-400 hover:text-blue-300">
                            View All Classes →
                          </Button>
                        </Link>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <BookOpen className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                      <p className="text-slate-400 mb-4">No classes yet</p>
                      <Button className="bg-blue-600 hover:bg-blue-700">
                        Create Your First Class
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    Quick Actions
                  </CardTitle>
                  <CardDescription className="text-slate-400">
                    Get started with common tasks
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button className="w-full justify-start bg-blue-600 hover:bg-blue-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Create New Class
                    </Button>
                    <Button className="w-full justify-start bg-green-600 hover:bg-green-700">
                      <Brain className="h-4 w-4 mr-2" />
                      Generate AI Quiz
                    </Button>
                    <Button className="w-full justify-start bg-purple-600 hover:bg-purple-700">
                      <Users className="h-4 w-4 mr-2" />
                      Manage Students
                    </Button>
                    <Button className="w-full justify-start bg-yellow-600 hover:bg-yellow-700">
                      <BarChart3 className="h-4 w-4 mr-2" />
                      View Reports
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Alerts and Notifications */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Alerts & Notifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                    <Clock className="h-4 w-4 text-yellow-500" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-yellow-400">
                        No recent student activity
                      </p>
                      <p className="text-xs text-yellow-300">
                        Students haven't completed any assessments in the past 3 days
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                    <TrendingUp className="h-4 w-4 text-blue-500" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-blue-400">
                        New features available
                      </p>
                      <p className="text-xs text-blue-300">
                        Try the new AI quiz generator for instant assessments
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Classes Tab */}
          <TabsContent value="classes" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">My Classes</h2>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Create Class
              </Button>
            </div>

            {classes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {classes.map((cls) => (
                  <Card key={cls.id} className="bg-slate-800 border-slate-700 hover:border-slate-600 transition-colors">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-white line-clamp-1">{cls.title}</CardTitle>
                        <Badge variant={cls.is_active ? 'default' : 'secondary'}>
                          {cls.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <CardDescription className="text-slate-400">
                        {cls.subject?.name}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400">Students</span>
                          <span className="text-white font-medium">{cls._count?.enrollments || 0}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400">Class Code</span>
                          <span className="text-white font-mono">{cls.class_code}</span>
                        </div>
                        <div className="flex gap-2 pt-2">
                          <Button size="sm" variant="outline" className="flex-1">
                            View Details
                          </Button>
                          <Button size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700">
                            Manage
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="text-center py-12">
                  <BookOpen className="h-16 w-16 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">No Classes Yet</h3>
                  <p className="text-slate-400 mb-6">
                    Create your first class to start managing students and assessments
                  </p>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First Class
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Quiz Generator Tab */}
          <TabsContent value="quiz-generator">
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">AI Quiz Generator</h2>
                <p className="text-slate-400">
                  Create engaging quizzes in seconds using AI powered by GPT-4
                </p>
              </div>
              <QuizGenerator />
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Analytics & Insights</h2>
              <p className="text-slate-400">
                Track student performance and identify learning trends
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Performance Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center text-slate-400">
                    Analytics charts will be implemented here
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Class Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center text-slate-400">
                    Class comparison charts will be implemented here
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Struggling Students</CardTitle>
                <CardDescription className="text-slate-400">
                  Students who may need additional support
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-slate-400">
                  <Users className="h-12 w-12 mx-auto mb-4" />
                  <p>No struggling students identified yet</p>
                  <p className="text-sm">Analytics will populate as students complete assessments</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}