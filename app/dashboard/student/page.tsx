import { requireStudent, getUserClasses } from '@/lib/auth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BookOpen, Brain, TrendingUp, Plus, Clock, CheckCircle, Play, Target, Award } from 'lucide-react'
import Link from 'next/link'

async function getStudentAnalytics(studentId: string) {
  // This would typically fetch real analytics data
  // For now, return mock data
  return {
    enrolledClasses: 0,
    completedAssessments: 0,
    averageScore: 0,
    completionRate: 0,
    recentActivity: [],
    upcomingAssignments: [],
    strengths: [],
    improvementAreas: []
  }
}

export default async function StudentDashboard() {
  const user = await requireStudent()
  const classes = await getUserClasses(user.clerkUser.id)
  const analytics = await getStudentAnalytics(user.profile?.id || '')

  const statsCards = [
    {
      title: 'Enrolled Classes',
      value: classes.length,
      subtitle: 'Active classes',
      icon: BookOpen,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10'
    },
    {
      title: 'Completed',
      value: analytics.completedAssessments,
      subtitle: 'Assessments done',
      icon: CheckCircle,
      color: 'text-green-400',
      bgColor: 'bg-green-500/10'
    },
    {
      title: 'Avg Score',
      value: analytics.averageScore > 0 ? `${analytics.averageScore}%` : '-',
      subtitle: 'Overall performance',
      icon: Award,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/10'
    },
    {
      title: 'Progress',
      value: analytics.completionRate > 0 ? `${analytics.completionRate}%` : '-',
      subtitle: 'Completion rate',
      icon: TrendingUp,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10'
    }
  ]

  return (
    <div className="min-h-screen bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Student Dashboard</h1>
          <p className="text-blue-300 mt-2">
            Welcome back, {user.profile?.full_name || 'Student'}!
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
            <TabsTrigger value="classes" className="text-slate-300">My Classes</TabsTrigger>
            <TabsTrigger value="assignments" className="text-slate-300">Assignments</TabsTrigger>
            <TabsTrigger value="progress" className="text-slate-300">Progress</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Classes */}
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    My Classes
                  </CardTitle>
                  <CardDescription className="text-slate-400">
                    Classes you're currently enrolled in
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
                              {cls.teacher?.full_name} • {cls.subject?.name}
                            </p>
                          </div>
                          <Button size="sm" variant="outline">
                            View
                          </Button>
                        </div>
                      ))}
                      {classes.length > 3 && (
                        <Button variant="ghost" className="w-full text-blue-400 hover:text-blue-300">
                          View All Classes →
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <BookOpen className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                      <p className="text-slate-400 mb-4">No classes yet</p>
                      <Button className="bg-blue-600 hover:bg-blue-700">
                        <Plus className="h-4 w-4 mr-2" />
                        Join a Class
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Target className="h-5 w-5" />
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
                      Join New Class
                    </Button>
                    <Button className="w-full justify-start bg-green-600 hover:bg-green-700">
                      <Play className="h-4 w-4 mr-2" />
                      Continue Quiz
                    </Button>
                    <Button className="w-full justify-start bg-purple-600 hover:bg-purple-700">
                      <Brain className="h-4 w-4 mr-2" />
                      Practice Mode
                    </Button>
                    <Button className="w-full justify-start bg-yellow-600 hover:bg-yellow-700">
                      <Award className="h-4 w-4 mr-2" />
                      View Certificates
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-green-400">
                        No recent activity
                      </p>
                      <p className="text-xs text-green-300">
                        Start taking quizzes to see your progress here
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
                Join Class
              </Button>
            </div>

            {classes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {classes.map((cls) => (
                  <Card key={cls.id} className="bg-slate-800 border-slate-700 hover:border-slate-600 transition-colors">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-white line-clamp-1">{cls.title}</CardTitle>
                        <Badge variant="default">Active</Badge>
                      </div>
                      <CardDescription className="text-slate-400">
                        {cls.subject?.name} • {cls.teacher?.full_name}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400">Teacher</span>
                          <span className="text-white font-medium">{cls.teacher?.full_name}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400">Progress</span>
                          <span className="text-white font-medium">0%</span>
                        </div>
                        <div className="w-full bg-slate-700 rounded-full h-2">
                          <div className="bg-blue-600 h-2 rounded-full" style={{ width: '0%' }}></div>
                        </div>
                        <div className="flex gap-2 pt-2">
                          <Button size="sm" variant="outline" className="flex-1">
                            View Details
                          </Button>
                          <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700">
                            <Play className="h-3 w-3 mr-1" />
                            Start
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
                    Join a class using a class code from your teacher
                  </p>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Join Your First Class
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Assignments Tab */}
          <TabsContent value="assignments" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Assignments</h2>
              <p className="text-slate-400">
                View and complete your assigned assessments
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Pending Assignments</CardTitle>
                  <CardDescription className="text-slate-400">
                    Assessments waiting for you to complete
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-slate-400">
                    <Brain className="h-12 w-12 mx-auto mb-4" />
                    <p>No pending assignments</p>
                    <p className="text-sm">Check back later for new assessments from your teachers</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Completed Assignments</CardTitle>
                  <CardDescription className="text-slate-400">
                    Assessments you've already completed
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-slate-400">
                    <CheckCircle className="h-12 w-12 mx-auto mb-4" />
                    <p>No completed assignments yet</p>
                    <p className="text-sm">Your completed assessments will appear here</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">My Progress</h2>
              <p className="text-slate-400">
                Track your learning journey and performance
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Performance Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-400">Overall Progress</span>
                        <span className="text-white font-medium">0%</span>
                      </div>
                      <Progress value={0} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-400">Quiz Completion</span>
                        <span className="text-white font-medium">0%</span>
                      </div>
                      <Progress value={0} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-400">Average Score</span>
                        <span className="text-white font-medium">-</span>
                      </div>
                      <Progress value={0} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Learning Insights</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-white mb-2">Strengths</h4>
                      <div className="text-sm text-slate-400">
                        Complete more assessments to discover your strengths
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-white mb-2">Areas to Improve</h4>
                      <div className="text-sm text-slate-400">
                        Your improvement areas will appear here as you complete quizzes
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Achievements</CardTitle>
                <CardDescription className="text-slate-400">
                  Earn badges and certificates as you learn
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-slate-400">
                  <Award className="h-12 w-12 mx-auto mb-4" />
                  <p>No achievements yet</p>
                  <p className="text-sm">Start completing assessments to earn your first achievements</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}