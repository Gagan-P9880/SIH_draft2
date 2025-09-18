import Navbar from '../components/Navbar'
import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../auth/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import { 
  Building2, 
  Users, 
  BookOpen, 
  GraduationCap, 
  Plus, 
  ArrowRight,
  Calendar,
  TrendingUp,
  Edit,
  Trash2,
  Eye,
  X
} from 'lucide-react'

type Classroom = { id?: number; name: string; capacity: number }
type Faculty = { id?: number; name: string; email: string; max_daily_hours: number }
type Subject = { id?: number; name: string; code: string; hours_per_week: number; is_lab: boolean; faculty: number }
type Batch = { id?: number; name: string; students: number; subjects: number[] }

const API_BASE_URL = 'http://localhost:8000/api'

export default function DashboardPage() {
  const { token, refreshToken } = useAuth()
  const [classrooms, setClassrooms] = useState<Classroom[]>([])
  const [faculty, setFaculty] = useState<Faculty[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [batches, setBatches] = useState<Batch[]>([])
  const [loading, setLoading] = useState(true)
  
  // Modal states
  const [showClassroomModal, setShowClassroomModal] = useState(false)
  const [showFacultyModal, setShowFacultyModal] = useState(false)
  const [showSubjectModal, setShowSubjectModal] = useState(false)
  const [showBatchModal, setShowBatchModal] = useState(false)
  const [editingItem, setEditingItem] = useState<any>(null)
  
  // Form states
  const [classroomForm, setClassroomForm] = useState({ name: '', capacity: 30 })
  const [facultyForm, setFacultyForm] = useState({ name: '', email: '', max_daily_hours: 6 })
  const [subjectForm, setSubjectForm] = useState({ name: '', code: '', hours_per_week: 3, is_lab: false, faculty: 0 })
  const [batchForm, setBatchForm] = useState({ name: '', students: 30, subjects: [] as number[] })

  // Helper function to make authenticated API calls with automatic token refresh
  const makeAuthenticatedRequest = async (url: string, options: RequestInit = {}) => {
    let currentToken = token
    
    const makeRequest = async (authToken: string) => {
      return fetch(url, {
        ...options,
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
          ...options.headers,
        },
      })
    }

    let response = await makeRequest(currentToken!)
    
    // If we get a 401, try to refresh the token
    if (response.status === 401) {
      console.log('Token expired, attempting refresh...')
      const newToken = await refreshToken()
      if (newToken) {
        currentToken = newToken
        response = await makeRequest(newToken)
      }
    }
    
    return response
  }

  useEffect(() => {
    console.log('Dashboard mounted, token:', token ? 'Present' : 'Missing')
    console.log('Is authenticated:', !!token)
    fetchData()
  }, [])

  const fetchData = async () => {
    if (!token) {
      console.log('No token available for fetchData')
      setLoading(false)
      return
    }
    
    console.log('Fetching data with token:', token.substring(0, 20) + '...')
    
    try {
      const [classroomsRes, facultyRes, subjectsRes, batchesRes] = await Promise.all([
        makeAuthenticatedRequest(`${API_BASE_URL}/classrooms/`),
        makeAuthenticatedRequest(`${API_BASE_URL}/faculty/`),
        makeAuthenticatedRequest(`${API_BASE_URL}/subjects/`),
        makeAuthenticatedRequest(`${API_BASE_URL}/batches/`)
      ])

      console.log('API responses:', {
        classrooms: classroomsRes.status,
        faculty: facultyRes.status,
        subjects: subjectsRes.status,
        batches: batchesRes.status
      })

      if (classroomsRes.ok) setClassrooms(await classroomsRes.json())
      if (facultyRes.ok) setFaculty(await facultyRes.json())
      if (subjectsRes.ok) setSubjects(await subjectsRes.json())
      if (batchesRes.ok) setBatches(await batchesRes.json())
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Modal handlers
  const openAddModal = (type: string) => {
    setEditingItem(null)
    switch (type) {
      case 'classroom':
        setClassroomForm({ name: '', capacity: 30 })
        setShowClassroomModal(true)
        break
      case 'faculty':
        setFacultyForm({ name: '', email: '', max_daily_hours: 6 })
        setShowFacultyModal(true)
        break
      case 'subject':
        setSubjectForm({ name: '', code: '', hours_per_week: 3, is_lab: false, faculty: 0 })
        setShowSubjectModal(true)
        break
      case 'batch':
        setBatchForm({ name: '', students: 30, subjects: [] })
        setShowBatchModal(true)
        break
    }
  }

  const openEditModal = (type: string, item: any) => {
    setEditingItem(item)
    switch (type) {
      case 'classroom':
        setClassroomForm({ name: item.name, capacity: item.capacity })
        setShowClassroomModal(true)
        break
      case 'faculty':
        setFacultyForm({ name: item.name, email: item.email, max_daily_hours: item.max_daily_hours })
        setShowFacultyModal(true)
        break
      case 'subject':
        setSubjectForm({ name: item.name, code: item.code, hours_per_week: item.hours_per_week, is_lab: item.is_lab, faculty: item.faculty })
        setShowSubjectModal(true)
        break
      case 'batch':
        setBatchForm({ name: item.name, students: item.students, subjects: item.subjects || [] })
        setShowBatchModal(true)
        break
    }
  }

  // CRUD operations
  const saveClassroom = async () => {
    try {
      const url = editingItem ? `${API_BASE_URL}/classrooms/${editingItem.id}/` : `${API_BASE_URL}/classrooms/`
      const method = editingItem ? 'PUT' : 'POST'
      
      const response = await makeAuthenticatedRequest(url, {
        method,
        body: JSON.stringify(classroomForm)
      })
      
      if (response.ok) {
        setShowClassroomModal(false)
        fetchData()
      } else {
        const errorData = await response.json()
        alert(`Failed to save classroom: ${errorData.detail || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error saving classroom:', error)
      alert(`Error saving classroom: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  const saveFaculty = async () => {
    try {
      const url = editingItem ? `${API_BASE_URL}/faculty/${editingItem.id}/` : `${API_BASE_URL}/faculty/`
      const method = editingItem ? 'PUT' : 'POST'
      
      const response = await makeAuthenticatedRequest(url, {
        method,
        body: JSON.stringify(facultyForm)
      })
      
      if (response.ok) {
        setShowFacultyModal(false)
        fetchData()
      } else {
        const errorData = await response.json()
        alert(`Failed to save faculty: ${errorData.detail || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error saving faculty:', error)
      alert(`Error saving faculty: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  const saveSubject = async () => {
    try {
      const url = editingItem ? `${API_BASE_URL}/subjects/${editingItem.id}/` : `${API_BASE_URL}/subjects/`
      const method = editingItem ? 'PUT' : 'POST'
      
      const response = await makeAuthenticatedRequest(url, {
        method,
        body: JSON.stringify(subjectForm)
      })
      
      if (response.ok) {
        setShowSubjectModal(false)
        fetchData()
      } else {
        const errorData = await response.json()
        alert(`Failed to save subject: ${errorData.detail || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error saving subject:', error)
      alert(`Error saving subject: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  const saveBatch = async () => {
    try {
      const url = editingItem ? `${API_BASE_URL}/batches/${editingItem.id}/` : `${API_BASE_URL}/batches/`
      const method = editingItem ? 'PUT' : 'POST'
      
      const response = await makeAuthenticatedRequest(url, {
        method,
        body: JSON.stringify(batchForm)
      })
      
      if (response.ok) {
        setShowBatchModal(false)
        fetchData()
      } else {
        const errorData = await response.json()
        alert(`Failed to save batch: ${errorData.detail || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error saving batch:', error)
      alert(`Error saving batch: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  const deleteItem = async (type: string, id: number) => {
    if (!confirm('Are you sure you want to delete this item?')) return
    
    console.log(`Attempting to delete ${type} with ID ${id}`)
    console.log(`Token: ${token ? 'Present' : 'Missing'}`)
    console.log(`URL: ${API_BASE_URL}/${type}/${id}/`)
    
    try {
      const response = await makeAuthenticatedRequest(`${API_BASE_URL}/${type}/${id}/`, {
        method: 'DELETE'
      })
      
      console.log(`Response status: ${response.status}`)
      console.log(`Response headers:`, Object.fromEntries(response.headers.entries()))
      
      if (response.ok) {
        fetchData()
      } else {
        // Try to parse as JSON first, if that fails, show the raw response
        let errorMessage = 'Unknown error'
        try {
          const errorData = await response.json()
          errorMessage = errorData.detail || errorData.message || JSON.stringify(errorData)
        } catch (jsonError) {
          // If JSON parsing fails, get the text response
          const textResponse = await response.text()
          console.log(`Raw response: ${textResponse}`)
          errorMessage = `Server returned ${response.status}: ${textResponse.substring(0, 200)}`
        }
        alert(`Failed to delete ${type}: ${errorMessage}`)
      }
    } catch (error) {
      console.error(`Error deleting ${type}:`, error)
      alert(`Error deleting ${type}: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  const stats = [
    {
      title: 'Classrooms',
      value: classrooms.length,
      icon: Building2,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600'
    },
    {
      title: 'Faculty',
      value: faculty.length,
      icon: Users,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600'
    },
    {
      title: 'Subjects',
      value: subjects.length,
      icon: BookOpen,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600'
    },
    {
      title: 'Batches',
      value: batches.length,
      icon: GraduationCap,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-600'
    }
  ]

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <LoadingSpinner size="lg" text="Loading dashboard..." />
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
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-2">
            Dashboard
          </h1>
          <p className="text-gray-600 text-lg">Welcome to your timetable management system</p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 + index * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                  <p className={`text-3xl font-bold ${stat.textColor}`}>{stat.value}</p>
                </div>
                <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                  <stat.icon className={`w-6 h-6 ${stat.textColor}`} />
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Data Overview Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-purple-50 rounded-xl">
              <Eye className="w-6 h-6 text-purple-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Data Overview</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-xl p-4">
              <h3 className="font-medium text-blue-900 mb-2">Classrooms ({classrooms.length})</h3>
              <div className="space-y-1">
                {classrooms.slice(0, 3).map((room) => (
                  <div key={room.id} className="text-sm text-blue-700">
                    {room.name} ({room.capacity} seats)
                  </div>
                ))}
                {classrooms.length > 3 && (
                  <div className="text-sm text-blue-600 font-medium">
                    +{classrooms.length - 3} more...
                  </div>
                )}
              </div>
            </div>
            
            <div className="bg-green-50 rounded-xl p-4">
              <h3 className="font-medium text-green-900 mb-2">Faculty ({faculty.length})</h3>
              <div className="space-y-1">
                {faculty.slice(0, 3).map((f) => (
                  <div key={f.id} className="text-sm text-green-700">
                    {f.name}
                  </div>
                ))}
                {faculty.length > 3 && (
                  <div className="text-sm text-green-600 font-medium">
                    +{faculty.length - 3} more...
                  </div>
                )}
              </div>
            </div>
            
            <div className="bg-purple-50 rounded-xl p-4">
              <h3 className="font-medium text-purple-900 mb-2">Subjects ({subjects.length})</h3>
              <div className="space-y-1">
                {subjects.slice(0, 3).map((s) => (
                  <div key={s.id} className="text-sm text-purple-700">
                    {s.code} - {s.name}
                  </div>
                ))}
                {subjects.length > 3 && (
                  <div className="text-sm text-purple-600 font-medium">
                    +{subjects.length - 3} more...
                  </div>
                )}
              </div>
            </div>
            
            <div className="bg-orange-50 rounded-xl p-4">
              <h3 className="font-medium text-orange-900 mb-2">Batches ({batches.length})</h3>
              <div className="space-y-1">
                {batches.slice(0, 3).map((b) => (
                  <div key={b.id} className="text-sm text-orange-700">
                    {b.name} ({b.students} students)
                  </div>
                ))}
                {batches.length > 3 && (
                  <div className="text-sm text-orange-600 font-medium">
                    +{batches.length - 3} more...
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8"
        >
          {/* Classrooms Section */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-xl">
                  <Building2 className="w-6 h-6 text-blue-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Classrooms</h2>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => openAddModal('classroom')}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl transition-colors shadow-lg"
              >
                <Plus className="w-4 h-4" />
                Add Classroom
              </motion.button>
            </div>
            
            <div className="space-y-3">
              {classrooms.map((room, index) => (
                <motion.div
                  key={room.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div>
                      <span className="font-medium text-gray-900">{room.name}</span>
                      <p className="text-sm text-gray-500">{room.capacity} seats</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEditModal('classroom', room)}
                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                      title="Edit classroom"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteItem('classrooms', room.id!)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      title="Delete classroom"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
              {classrooms.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Building2 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No classrooms added yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Faculty Section */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-50 rounded-xl">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Faculty</h2>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => openAddModal('faculty')}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl transition-colors shadow-lg"
              >
                <Plus className="w-4 h-4" />
                Add Faculty
              </motion.button>
            </div>
            
            <div className="space-y-3">
              {faculty.map((f, index) => (
                <motion.div
                  key={f.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div>
                      <span className="font-medium text-gray-900">{f.name}</span>
                      <p className="text-sm text-gray-500">{f.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded-full">
                      Max {f.max_daily_hours}h/day
                    </span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEditModal('faculty', f)}
                        className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                        title="Edit faculty"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteItem('faculty', f.id!)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                        title="Delete faculty"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
              {faculty.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No faculty added yet</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Subjects and Batches Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8"
        >
          {/* Subjects Section */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-50 rounded-xl">
                  <BookOpen className="w-6 h-6 text-purple-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Subjects</h2>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => openAddModal('subject')}
                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl transition-colors shadow-lg"
              >
                <Plus className="w-4 h-4" />
                Add Subject
              </motion.button>
            </div>
            
            <div className="space-y-3">
              {subjects.map((subject, index) => (
                <motion.div
                  key={subject.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <div>
                      <span className="font-medium text-gray-900">{subject.code}</span>
                      <p className="text-sm text-gray-500">{subject.name}</p>
                      <p className="text-xs text-gray-400">{subject.hours_per_week}h/week • {subject.is_lab ? 'Lab' : 'Theory'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEditModal('subject', subject)}
                      className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors"
                      title="Edit subject"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteItem('subjects', subject.id!)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      title="Delete subject"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
              {subjects.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No subjects added yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Batches Section */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-50 rounded-xl">
                  <GraduationCap className="w-6 h-6 text-orange-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Batches</h2>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => openAddModal('batch')}
                className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-xl transition-colors shadow-lg"
              >
                <Plus className="w-4 h-4" />
                Add Batch
              </motion.button>
            </div>
            
            <div className="space-y-3">
              {batches.map((batch, index) => (
                <motion.div
                  key={batch.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    <div>
                      <span className="font-medium text-gray-900">{batch.name}</span>
                      <p className="text-sm text-gray-500">{batch.students} students</p>
                      <p className="text-xs text-gray-400">{batch.subjects?.length || 0} subjects</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEditModal('batch', batch)}
                      className="p-2 text-orange-600 hover:bg-orange-100 rounded-lg transition-colors"
                      title="Edit batch"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteItem('batches', batch.id!)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      title="Delete batch"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
              {batches.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <GraduationCap className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No batches added yet</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Quick Start Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-xl p-8 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold mb-2">Ready to generate timetables?</h3>
              <p className="text-blue-100 mb-6">Configure your parameters and create optimized schedules for your institution.</p>
              <div className="flex items-center gap-4">
                <Link to="/parameters">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 cursor-pointer"
                  >
                    <Calendar className="w-5 h-5" />
                    <span className="font-medium">Configure Parameters</span>
                  </motion.div>
                </Link>
                <Link to="/analytics">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 cursor-pointer"
                  >
                    <TrendingUp className="w-5 h-5" />
                    <span className="font-medium">View Analytics</span>
                  </motion.div>
                </Link>
              </div>
            </div>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Link
                to="/parameters"
                className="flex items-center gap-3 bg-white text-blue-600 px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Get Started
                <ArrowRight className="w-5 h-5" />
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </main>

      {/* Classroom Modal */}
      {showClassroomModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 w-full max-w-md mx-4"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">
                {editingItem ? 'Edit Classroom' : 'Add New Classroom'}
              </h3>
              <button
                onClick={() => setShowClassroomModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Classroom Name
                </label>
                <input
                  type="text"
                  value={classroomForm.name}
                  onChange={(e) => setClassroomForm({ ...classroomForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter classroom name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Capacity
                </label>
                <input
                  type="number"
                  value={classroomForm.capacity}
                  onChange={(e) => setClassroomForm({ ...classroomForm, capacity: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter capacity"
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowClassroomModal(false)}
                className="flex-1 px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveClassroom}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                {editingItem ? 'Update' : 'Add'} Classroom
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Faculty Modal */}
      {showFacultyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 w-full max-w-md mx-4"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">
                {editingItem ? 'Edit Faculty' : 'Add New Faculty'}
              </h3>
              <button
                onClick={() => setShowFacultyModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Faculty Name
                </label>
                <input
                  type="text"
                  value={facultyForm.name}
                  onChange={(e) => setFacultyForm({ ...facultyForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter faculty name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={facultyForm.email}
                  onChange={(e) => setFacultyForm({ ...facultyForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter email address"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Daily Hours
                </label>
                <input
                  type="number"
                  value={facultyForm.max_daily_hours}
                  onChange={(e) => setFacultyForm({ ...facultyForm, max_daily_hours: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter max daily hours"
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowFacultyModal(false)}
                className="flex-1 px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveFaculty}
                className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
              >
                {editingItem ? 'Update' : 'Add'} Faculty
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Subject Modal */}
      {showSubjectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 w-full max-w-md mx-4"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">
                {editingItem ? 'Edit Subject' : 'Add New Subject'}
              </h3>
              <button
                onClick={() => setShowSubjectModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subject Name
                </label>
                <input
                  type="text"
                  value={subjectForm.name}
                  onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter subject name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subject Code
                </label>
                <input
                  type="text"
                  value={subjectForm.code}
                  onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter subject code"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Hours per Week
                </label>
                <input
                  type="number"
                  value={subjectForm.hours_per_week}
                  onChange={(e) => setSubjectForm({ ...subjectForm, hours_per_week: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter hours per week"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Faculty
                </label>
                <select
                  value={subjectForm.faculty}
                  onChange={(e) => setSubjectForm({ ...subjectForm, faculty: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value={0}>Select Faculty</option>
                  {faculty.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_lab"
                  checked={subjectForm.is_lab}
                  onChange={(e) => setSubjectForm({ ...subjectForm, is_lab: e.target.checked })}
                  className="mr-2"
                />
                <label htmlFor="is_lab" className="text-sm font-medium text-gray-700">
                  This is a lab subject
                </label>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowSubjectModal(false)}
                className="flex-1 px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveSubject}
                className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
              >
                {editingItem ? 'Update' : 'Add'} Subject
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Batch Modal */}
      {showBatchModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 w-full max-w-md mx-4"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">
                {editingItem ? 'Edit Batch' : 'Add New Batch'}
              </h3>
              <button
                onClick={() => setShowBatchModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Batch Name
                </label>
                <input
                  type="text"
                  value={batchForm.name}
                  onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Enter batch name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Number of Students
                </label>
                <input
                  type="number"
                  value={batchForm.students}
                  onChange={(e) => setBatchForm({ ...batchForm, students: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Enter number of students"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subjects
                </label>
                <div className="max-h-32 overflow-y-auto border border-gray-300 rounded-lg p-2">
                  {subjects.map((subject) => (
                    <label key={subject.id} className="flex items-center mb-2">
                      <input
                        type="checkbox"
                        checked={batchForm.subjects.includes(subject.id!)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setBatchForm({
                              ...batchForm,
                              subjects: [...batchForm.subjects, subject.id!]
                            })
                          } else {
                            setBatchForm({
                              ...batchForm,
                              subjects: batchForm.subjects.filter(id => id !== subject.id)
                            })
                          }
                        }}
                        className="mr-2"
                      />
                      <span className="text-sm">{subject.code} - {subject.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowBatchModal(false)}
                className="flex-1 px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveBatch}
                className="flex-1 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors"
              >
                {editingItem ? 'Update' : 'Add'} Batch
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}