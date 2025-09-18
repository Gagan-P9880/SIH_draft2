import Navbar from '../components/Navbar'
import TimetableGrid from '../components/TimetableGrid'
import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, RefreshCw, Download, Plus, Filter, Search, Calendar, Clock, Users, Building2, Trash2, Edit, Save } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'

type Slot = { id?: string; day: string; time: string; subject: string; classroom: string; faculty: string; batch?: string }
type Timetable = { id: string; name: string; slots: Slot[]; approved?: boolean; created_at?: string }
type Faculty = { id: number; name: string; email: string; max_daily_hours: number }
type Subject = { id: number; name: string; code: string; hours_per_week: number; is_lab: boolean; faculty: number }
type Classroom = { id: number; name: string; capacity: number }
type Batch = { id: number; name: string; students: number; subjects: number[] }

const API_BASE_URL = 'http://localhost:8000/api'

export default function TimetablesPage() {
  const { token } = useAuth()
  const [timetables, setTimetables] = useState<Timetable[]>([])
  const [faculty, setFaculty] = useState<Faculty[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [classrooms, setClassrooms] = useState<Classroom[]>([])
  const [batches, setBatches] = useState<Batch[]>([])
  const [loading, setLoading] = useState(true)
  const [notifications, setNotifications] = useState<string[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'approved' | 'pending'>('all')
  const [isGenerating, setIsGenerating] = useState(false)
  const [editingTimetable, setEditingTimetable] = useState<string | null>(null)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const notificationWsRef = useRef<WebSocket | null>(null)
  const timetableWsRefs = useRef<{ [key: string]: WebSocket }>({})

  const fetchTimetables = async () => {
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/timetables/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
      if (response.ok) {
        const data = await response.json()
        setTimetables(data)
      } else {
        console.error('Failed to fetch timetables')
      }
    } catch (error) {
      console.error('Error fetching timetables:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchReferenceData = async () => {
    if (!token) return
    
    try {
      const [facultyRes, subjectsRes, classroomsRes, batchesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/faculty/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/subjects/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/classrooms/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/batches/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ])

      if (facultyRes.ok) setFaculty(await facultyRes.json())
      if (subjectsRes.ok) setSubjects(await subjectsRes.json())
      if (classroomsRes.ok) setClassrooms(await classroomsRes.json())
      if (batchesRes.ok) setBatches(await batchesRes.json())
    } catch (error) {
      console.error('Error fetching reference data:', error)
    }
  }

  useEffect(() => {
    fetchTimetables()
    fetchReferenceData()
  }, [])

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8000/ws/notifications/')
    notificationWsRef.current = ws

    ws.onopen = () => {
      console.log('Connected to notifications WebSocket')
    }

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === 'notification') {
        setNotifications(prev => [...prev, data.message])
      }
    }

    ws.onclose = () => {
      console.log('Disconnected from notifications WebSocket')
    }

    return () => {
      ws.close()
    }
  }, [])

  useEffect(() => {
    timetables.forEach(tt => {
      if (!timetableWsRefs.current[tt.id]) {
        const ws = new WebSocket(`ws://localhost:8000/ws/timetable/${tt.id}/`)
        timetableWsRefs.current[tt.id] = ws

        ws.onopen = () => {
          console.log(`Connected to timetable ${tt.id} WebSocket`)
        }

        ws.onmessage = (event) => {
          const data = JSON.parse(event.data)
          console.log('Timetable update:', data)
          fetchTimetables()
        }

        ws.onclose = () => {
          console.log(`Disconnected from timetable ${tt.id} WebSocket`)
          delete timetableWsRefs.current[tt.id]
        }
      }
    })
  }, [timetables])

  async function approve(id: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/timetables/${id}/approve/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
      if (response.ok) {
        setTimetables(prev => prev.map(tt => 
          tt.id === id ? { ...tt, approved: true } : tt
        ))
      } else {
        alert('Approval failed')
      }
    } catch (error) {
      console.error('Error approving timetable:', error)
      alert('Error approving timetable')
    }
  }

  async function reject(id: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/timetables/${id}/reject/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
      if (response.ok) {
        setTimetables(prev => prev.map(tt => 
          tt.id === id ? { ...tt, approved: false } : tt
        ))
      } else {
        alert('Rejection failed')
      }
    } catch (error) {
      console.error('Error rejecting timetable:', error)
      alert('Error rejecting timetable')
    }
  }

  function suggest(id: string) {
    alert(`Suggest rearrangement for ${id}`)
  }

  function exportTimetable(id: string, format: 'pdf' | 'xlsx') {
    alert(`Export ${id} as ${format} (coming soon)`)
  }

  async function deleteTimetable(id: string) {
    if (!confirm('Are you sure you want to delete this timetable? This action cannot be undone.')) return
    
    try {
      const response = await fetch(`${API_BASE_URL}/timetables/${id}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
      
      if (response.ok) {
        await fetchTimetables()
      } else {
        const errorData = await response.json()
        alert(`Failed to delete timetable: ${errorData.detail || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error deleting timetable:', error)
      alert(`Error deleting timetable: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  async function generateNewTimetable() {
    setIsGenerating(true)
    try {
      const response = await fetch(`${API_BASE_URL}/timetables/generate/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
      if (response.ok) {
        await fetchTimetables()
      } else {
        alert('Generation failed')
      }
    } catch (error) {
      console.error('Error generating timetable:', error)
      alert('Error generating timetable')
    } finally {
      setIsGenerating(false)
    }
  }

  // Slot management functions
  const handleSlotAdd = async (timetableId: string, slot: Omit<Slot, 'id'>) => {
    try {
      const response = await fetch(`${API_BASE_URL}/timetables/${timetableId}/slots/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(slot)
      })

      if (response.ok) {
        setHasUnsavedChanges(true)
        await fetchTimetables()
      } else {
        const errorData = await response.json()
        alert(`Failed to add slot: ${errorData.detail || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error adding slot:', error)
      alert('Error adding slot')
    }
  }

  const handleSlotEdit = async (timetableId: string, slotId: string, slot: Partial<Slot>) => {
    try {
      const response = await fetch(`${API_BASE_URL}/timetables/${timetableId}/slots/${slotId}/`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(slot)
      })

      if (response.ok) {
        setHasUnsavedChanges(true)
        await fetchTimetables()
      } else {
        const errorData = await response.json()
        alert(`Failed to edit slot: ${errorData.detail || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error editing slot:', error)
      alert('Error editing slot')
    }
  }

  const handleSlotDelete = async (timetableId: string, slotId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/timetables/${timetableId}/slots/${slotId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      })

      if (response.ok) {
        setHasUnsavedChanges(true)
        await fetchTimetables()
      } else {
        const errorData = await response.json()
        alert(`Failed to delete slot: ${errorData.detail || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error deleting slot:', error)
      alert('Error deleting slot')
    }
  }

  const toggleEditMode = (timetableId: string) => {
    if (editingTimetable === timetableId) {
      setEditingTimetable(null)
      setHasUnsavedChanges(false)
    } else {
      setEditingTimetable(timetableId)
    }
  }

  const filteredTimetables = timetables.filter(tt => {
    const matchesSearch = tt.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'all' || 
      (filterStatus === 'approved' && tt.approved) ||
      (filterStatus === 'pending' && !tt.approved)
    return matchesSearch && matchesFilter
  })

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <LoadingSpinner size="lg" text="Loading timetables..." />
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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-2">
                Timetables
              </h1>
              <p className="text-gray-600 text-lg">Manage and review your generated timetables</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={generateNewTimetable}
              disabled={isGenerating}
              className="flex items-center gap-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Generating...
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5" />
                  Generate New
                </>
              )}
            </motion.button>
          </div>
        </motion.div>

        {/* Notifications */}
        <AnimatePresence>
          {notifications.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl shadow-lg"
            >
              <h3 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Live Updates
              </h3>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {notifications.slice(-5).map((note, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-blue-700 text-sm"
                  >
                    {note}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-8"
        >
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search timetables..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Status Filter */}
              <div className="flex gap-2">
                {[
                  { key: 'all', label: 'All', icon: Calendar },
                  { key: 'pending', label: 'Pending', icon: Clock },
                  { key: 'approved', label: 'Approved', icon: CheckCircle }
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setFilterStatus(key as any)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl transition-all duration-200 ${
                      filterStatus === key
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Timetables Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 xl:grid-cols-2 gap-8"
        >
          <AnimatePresence>
            {filteredTimetables.map((tt, index) => (
              <motion.div
                key={tt.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300"
              >
                {/* Header */}
                <div className="p-6 border-b border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${
                        tt.approved ? 'bg-green-50' : 'bg-yellow-50'
                      }`}>
                        <Calendar className={`w-6 h-6 ${
                          tt.approved ? 'text-green-600' : 'text-yellow-600'
                        }`} />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">{tt.name}</h3>
                        <p className="text-sm text-gray-500">
                          {tt.slots.length} scheduled slots
                        </p>
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                      tt.approved 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {tt.approved ? 'Approved' : 'Pending'}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {new Set(tt.slots.map(s => s.subject)).size}
                      </div>
                      <div className="text-xs text-gray-500">Subjects</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {new Set(tt.slots.map(s => s.faculty)).size}
                      </div>
                      <div className="text-xs text-gray-500">Faculty</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">
                        {new Set(tt.slots.map(s => s.classroom)).size}
                      </div>
                      <div className="text-xs text-gray-500">Classrooms</div>
                    </div>
                  </div>
                </div>

                {/* Timetable Grid */}
                <div className="p-6">
                  <TimetableGrid 
                    timetable={tt} 
                    isEditable={editingTimetable === tt.id}
                    onSlotAdd={(slot) => handleSlotAdd(tt.id, slot)}
                    onSlotEdit={(slotId, slot) => handleSlotEdit(tt.id, slotId, slot)}
                    onSlotDelete={(slotId) => handleSlotDelete(tt.id, slotId)}
                    faculty={faculty}
                    subjects={subjects}
                    classrooms={classrooms}
                    batches={batches}
                  />
                </div>

                {/* Actions */}
                <div className="p-6 bg-gray-50 border-t border-gray-100">
                  <div className="flex flex-wrap gap-3">
                    {/* Edit Mode Toggle */}
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => toggleEditMode(tt.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors shadow-lg ${
                        editingTimetable === tt.id
                          ? 'bg-blue-600 hover:bg-blue-700 text-white'
                          : 'bg-gray-600 hover:bg-gray-700 text-white'
                      }`}
                    >
                      <Edit className="w-4 h-4" />
                      {editingTimetable === tt.id ? 'Exit Edit' : 'Edit Timetable'}
                    </motion.button>

                    {editingTimetable === tt.id && hasUnsavedChanges && (
                      <div className="flex items-center gap-2 text-orange-600 text-sm">
                        <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                        Unsaved changes
                      </div>
                    )}

                    {!tt.approved ? (
                      <>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => approve(tt.id)}
                          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl transition-colors shadow-lg"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Approve
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => reject(tt.id)}
                          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl transition-colors shadow-lg"
                        >
                          <RefreshCw className="w-4 h-4" />
                          Reject
                        </motion.button>
                      </>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => suggest(tt.id)}
                        className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-xl transition-colors shadow-lg"
                      >
                        <RefreshCw className="w-4 h-4" />
                        Suggest Changes
                      </motion.button>
                    )}
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => exportTimetable(tt.id, 'pdf')}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl transition-colors shadow-lg"
                    >
                      <Download className="w-4 h-4" />
                      PDF
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => exportTimetable(tt.id, 'xlsx')}
                      className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl transition-colors shadow-lg"
                    >
                      <Download className="w-4 h-4" />
                      Excel
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => deleteTimetable(tt.id)}
                      className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl transition-colors shadow-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Empty State */}
        {filteredTimetables.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No timetables found</h3>
            <p className="text-gray-500 mb-6">
              {searchTerm || filterStatus !== 'all' 
                ? 'Try adjusting your search or filter criteria'
                : 'Generate your first timetable to get started'
              }
            </p>
            {!searchTerm && filterStatus === 'all' && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={generateNewTimetable}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Generate First Timetable
              </motion.button>
            )}
          </motion.div>
        )}
      </main>
    </div>
  )
}