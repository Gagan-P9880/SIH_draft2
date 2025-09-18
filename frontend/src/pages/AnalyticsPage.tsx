import Navbar from '../components/Navbar'
import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  ArrowLeft, 
  TrendingUp, 
  Users, 
  Calendar, 
  Clock, 
  BarChart3,
  PieChart,
  Activity,
  Target,
  CheckCircle,
  AlertCircle,
  Building2,
  BookOpen,
  GraduationCap
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'

const API_BASE_URL = 'http://localhost:8000/api'

type AnalyticsData = {
  totalClassrooms: number
  totalFaculty: number
  totalSubjects: number
  totalBatches: number
  totalTimetables: number
  approvedTimetables: number
  pendingTimetables: number
  averageUtilization: number
  facultyWorkload: Array<{ name: string; hours: number; utilization: number }>
  classroomUtilization: Array<{ name: string; utilization: number; capacity: number }>
  subjectDistribution: Array<{ name: string; count: number; percentage: number }>
  recentActivity: Array<{ action: string; timestamp: string; details: string }>
}

export default function AnalyticsPage() {
  const { token } = useAuth()
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    if (!token) return
    
    try {
      // Simulate API call - replace with actual endpoint
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock data for demonstration
      const mockData: AnalyticsData = {
        totalClassrooms: 12,
        totalFaculty: 25,
        totalSubjects: 18,
        totalBatches: 8,
        totalTimetables: 15,
        approvedTimetables: 12,
        pendingTimetables: 3,
        averageUtilization: 78.5,
        facultyWorkload: [
          { name: 'Dr. Smith', hours: 32, utilization: 85 },
          { name: 'Prof. Johnson', hours: 28, utilization: 74 },
          { name: 'Dr. Brown', hours: 35, utilization: 92 },
          { name: 'Prof. Davis', hours: 24, utilization: 63 },
          { name: 'Dr. Wilson', hours: 30, utilization: 79 }
        ],
        classroomUtilization: [
          { name: 'Room A101', utilization: 85, capacity: 50 },
          { name: 'Room A102', utilization: 72, capacity: 40 },
          { name: 'Lab B201', utilization: 90, capacity: 30 },
          { name: 'Room C301', utilization: 68, capacity: 60 },
          { name: 'Room C302', utilization: 76, capacity: 45 }
        ],
        subjectDistribution: [
          { name: 'Mathematics', count: 45, percentage: 25 },
          { name: 'Physics', count: 38, percentage: 21 },
          { name: 'Chemistry', count: 32, percentage: 18 },
          { name: 'Computer Science', count: 28, percentage: 16 },
          { name: 'English', count: 20, percentage: 11 },
          { name: 'Others', count: 15, percentage: 9 }
        ],
        recentActivity: [
          { action: 'Timetable Generated', timestamp: '2 hours ago', details: 'New timetable for Batch A created' },
          { action: 'Faculty Added', timestamp: '4 hours ago', details: 'Dr. Anderson joined the faculty' },
          { action: 'Classroom Updated', timestamp: '6 hours ago', details: 'Room A101 capacity increased to 50' },
          { action: 'Timetable Approved', timestamp: '1 day ago', details: 'Spring 2024 timetable approved' },
          { action: 'Subject Modified', timestamp: '2 days ago', details: 'Physics lab hours updated' }
        ]
      }
      
      setAnalytics(mockData)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <LoadingSpinner size="lg" text="Loading analytics..." />
      </div>
    )
  }

  if (!analytics) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-16">
            <AlertCircle className="w-16 h-16 mx-auto text-red-500 mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">Failed to load analytics</h3>
            <p className="text-gray-500">Please try again later</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <Link
              to="/"
              className="p-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                Analytics Dashboard
              </h1>
              <p className="text-gray-600 text-lg">Insights and performance metrics for your institution</p>
            </div>
          </div>
        </motion.div>

        {/* Key Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Timetables</p>
                <p className="text-3xl font-bold text-blue-600">{analytics.totalTimetables}</p>
                <p className="text-sm text-gray-500">
                  {analytics.approvedTimetables} approved, {analytics.pendingTimetables} pending
                </p>
              </div>
              <div className="p-3 bg-blue-50 rounded-xl">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Average Utilization</p>
                <p className="text-3xl font-bold text-green-600">{analytics.averageUtilization}%</p>
                <p className="text-sm text-gray-500">Resource efficiency</p>
              </div>
              <div className="p-3 bg-green-50 rounded-xl">
                <Target className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Active Faculty</p>
                <p className="text-3xl font-bold text-purple-600">{analytics.totalFaculty}</p>
                <p className="text-sm text-gray-500">Teaching staff</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-xl">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Classrooms</p>
                <p className="text-3xl font-bold text-orange-600">{analytics.totalClassrooms}</p>
                <p className="text-sm text-gray-500">Available spaces</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-xl">
                <Building2 className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Faculty Workload */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-50 rounded-xl">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Faculty Workload</h2>
            </div>
            
            <div className="space-y-4">
              {analytics.facultyWorkload.map((faculty, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-gray-900">{faculty.name}</span>
                      <span className="text-sm text-gray-500">{faculty.hours}h/week</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${faculty.utilization}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">{faculty.utilization}% utilization</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Classroom Utilization */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-green-50 rounded-xl">
                <PieChart className="w-6 h-6 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Classroom Utilization</h2>
            </div>
            
            <div className="space-y-4">
              {analytics.classroomUtilization.map((room, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-gray-900">{room.name}</span>
                      <span className="text-sm text-gray-500">{room.capacity} seats</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${room.utilization}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">{room.utilization}% utilized</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Subject Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-purple-50 rounded-xl">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Subject Distribution</h2>
            </div>
            
            <div className="space-y-3">
              {analytics.subjectDistribution.map((subject, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{subject.name}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${subject.percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-500 w-12 text-right">{subject.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-orange-50 rounded-xl">
                <Activity className="w-6 h-6 text-orange-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
            </div>
            
            <div className="space-y-4">
              {analytics.recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="p-1 bg-blue-100 rounded-full mt-1">
                    <CheckCircle className="w-3 h-3 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900 text-sm">{activity.action}</span>
                      <span className="text-xs text-gray-500">{activity.timestamp}</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{activity.details}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-xl p-8 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold mb-2">Need more insights?</h3>
              <p className="text-blue-100 mb-6">Generate detailed reports and export data for further analysis.</p>
            </div>
            <div className="flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2"
              >
                <TrendingUp className="w-5 h-5" />
                <span className="font-medium">Export Report</span>
              </motion.button>
              <Link to="/parameters">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2 bg-white text-blue-600 px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <Calendar className="w-5 h-5" />
                  Configure Parameters
                </motion.button>
              </Link>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  )
}
