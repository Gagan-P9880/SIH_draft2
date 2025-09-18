import Navbar from '../components/Navbar'
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Clock, 
  Calendar, 
  Users, 
  Settings, 
  ArrowLeft, 
  ArrowRight,
  Plus,
  Minus,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

const API_BASE_URL = 'http://localhost:8000/api'

export default function ParametersPage() {
  const navigate = useNavigate()
  const { token } = useAuth()
  const [maxDailyHours, setMaxDailyHours] = useState(6)
  const [days, setDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'])
  const [startHour, setStartHour] = useState(9)
  const [endHour, setEndHour] = useState(17)
  const [isGenerating, setIsGenerating] = useState(false)

  const workingDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  function toggleDay(day: string) {
    if (days.includes(day)) {
      setDays(days.filter(d => d !== day))
    } else {
      setDays([...days, day])
    }
  }

  async function generate() {
    if (!token) {
      alert('Please log in to generate timetables')
      return
    }

    setIsGenerating(true)
    
    try {
      // First, save the parameters
      const parameters = {
        max_daily_hours: maxDailyHours,
        working_days: days,
        start_hour: startHour,
        end_hour: endHour
      }

      const paramsResponse = await fetch(`${API_BASE_URL}/parameters/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(parameters)
      })

      if (!paramsResponse.ok) {
        throw new Error('Failed to save parameters')
      }

      // Then generate the timetable
      const generateResponse = await fetch(`${API_BASE_URL}/timetables/generate/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (generateResponse.ok) {
        navigate('/timetables')
      } else {
        const errorData = await generateResponse.json()
        throw new Error(errorData.detail || 'Failed to generate timetable')
      }
    } catch (error) {
      console.error('Error generating timetable:', error)
      alert(`Error generating timetable: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
                Scheduling Parameters
              </h1>
              <p className="text-gray-600 text-lg">Configure your timetable generation settings</p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Parameters */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-2 space-y-6"
          >
            {/* Time Settings */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-50 rounded-xl">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Time Settings</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Start Hour (24h format)
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setStartHour(Math.max(6, startHour - 1))}
                      className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="number"
                      value={startHour}
                      onChange={(e) => setStartHour(Number(e.target.value))}
                      className="w-20 text-center text-lg font-semibold border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      min="6"
                      max="12"
                    />
                    <button
                      onClick={() => setStartHour(Math.min(12, startHour + 1))}
                      className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    End Hour (24h format)
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEndHour(Math.max(startHour + 1, endHour - 1))}
                      className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="number"
                      value={endHour}
                      onChange={(e) => setEndHour(Number(e.target.value))}
                      className="w-20 text-center text-lg font-semibold border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      min={startHour + 1}
                      max="22"
                    />
                    <button
                      onClick={() => setEndHour(Math.min(22, endHour + 1))}
                      className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Working Days */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-green-50 rounded-xl">
                  <Calendar className="w-6 h-6 text-green-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Working Days</h2>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {workingDays.map((day) => (
                  <motion.button
                    key={day}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => toggleDay(day)}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                      days.includes(day)
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-sm font-medium">{day}</div>
                      {days.includes(day) && (
                        <CheckCircle className="w-4 h-4 mx-auto mt-1 text-blue-600" />
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Faculty Constraints */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-50 rounded-xl">
                  <Users className="w-6 h-6 text-purple-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Faculty Constraints</h2>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Maximum Daily Hours per Faculty
                </label>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setMaxDailyHours(Math.max(1, maxDailyHours - 1))}
                    className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">{maxDailyHours}</div>
                    <div className="text-sm text-gray-500">hours per day</div>
                  </div>
                  <button
                    onClick={() => setMaxDailyHours(Math.min(12, maxDailyHours + 1))}
                    className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Summary Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-6"
          >
            {/* Summary Card */}
            <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl shadow-xl p-6 text-white">
              <h3 className="text-xl font-bold mb-4">Configuration Summary</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5" />
                  <span className="text-blue-100">
                    {startHour}:00 - {endHour}:00
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5" />
                  <span className="text-blue-100">
                    {days.length} working days
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5" />
                  <span className="text-blue-100">
                    Max {maxDailyHours}h per faculty
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <div className="space-y-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={generate}
                  disabled={isGenerating || days.length === 0}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {isGenerating ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <Settings className="w-5 h-5" />
                      Generate Timetables
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </motion.button>

                {days.length === 0 && (
                  <div className="flex items-center gap-2 text-red-600 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    Please select at least one working day
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}


