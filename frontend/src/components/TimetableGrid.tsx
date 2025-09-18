import { motion } from 'framer-motion'
import { Clock, MapPin, User, BookOpen, Plus, Edit, Trash2, X } from 'lucide-react'
import { useState } from 'react'

type Slot = {
  id?: string
  day: string
  time: string
  subject: string
  classroom: string
  faculty: string
  batch?: string
}

type Timetable = {
  id: string
  name: string
  slots: Slot[]
}

type Faculty = { id: number; name: string; email: string; max_daily_hours: number }
type Subject = { id: number; name: string; code: string; hours_per_week: number; is_lab: boolean; faculty: number }
type Classroom = { id: number; name: string; capacity: number }
type Batch = { id: number; name: string; students: number; subjects: number[] }

type TimetableGridProps = {
  timetable: Timetable
  isEditable?: boolean
  onSlotAdd?: (slot: Omit<Slot, 'id'>) => void
  onSlotEdit?: (slotId: string, slot: Partial<Slot>) => void
  onSlotDelete?: (slotId: string) => void
  faculty?: Faculty[]
  subjects?: Subject[]
  classrooms?: Classroom[]
  batches?: Batch[]
}

export default function TimetableGrid({ 
  timetable, 
  isEditable = false,
  onSlotAdd,
  onSlotEdit,
  onSlotDelete,
  faculty = [],
  subjects = [],
  classrooms = [],
  batches = []
}: TimetableGridProps) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  const times = Array.from({ length: 8 }, (_, i) => `${9 + i}:00`)
  
  // Modal states
  const [showSlotModal, setShowSlotModal] = useState(false)
  const [editingSlot, setEditingSlot] = useState<Slot | null>(null)
  const [selectedDay, setSelectedDay] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  
  // Form state
  const [slotForm, setSlotForm] = useState({
    subject: '',
    classroom: '',
    faculty: '',
    batch: ''
  })

  function findSlot(day: string, time: string) {
    return timetable.slots.find((s) => s.day === day && s.time === time)
  }

  const openAddModal = (day: string, time: string) => {
    setSelectedDay(day)
    setSelectedTime(time)
    setEditingSlot(null)
    setSlotForm({ subject: '', classroom: '', faculty: '', batch: '' })
    setShowSlotModal(true)
  }

  const openEditModal = (slot: Slot) => {
    setEditingSlot(slot)
    setSelectedDay(slot.day)
    setSelectedTime(slot.time)
    setSlotForm({
      subject: slot.subject,
      classroom: slot.classroom,
      faculty: slot.faculty,
      batch: slot.batch || ''
    })
    setShowSlotModal(true)
  }

  const handleSaveSlot = () => {
    if (editingSlot) {
      // Edit existing slot
      onSlotEdit?.(editingSlot.id!, {
        ...slotForm,
        day: selectedDay,
        time: selectedTime
      })
    } else {
      // Add new slot
      onSlotAdd?.({
        ...slotForm,
        day: selectedDay,
        time: selectedTime
      })
    }
    setShowSlotModal(false)
  }

  const handleDeleteSlot = (slot: Slot) => {
    if (confirm('Are you sure you want to delete this time slot?')) {
      onSlotDelete?.(slot.id!)
    }
  }

  const subjectColors = [
    { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800', accent: 'bg-blue-100' },
    { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', accent: 'bg-green-100' },
    { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-800', accent: 'bg-purple-100' },
    { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-800', accent: 'bg-orange-100' },
    { bg: 'bg-pink-50', border: 'border-pink-200', text: 'text-pink-800', accent: 'bg-pink-100' },
    { bg: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-800', accent: 'bg-indigo-100' },
  ]

  function getSubjectColor(subject: string) {
    const index = subject.length % subjectColors.length
    return subjectColors[index]
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="overflow-x-auto bg-white rounded-xl border border-gray-200"
    >
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-gradient-to-r from-gray-50 to-gray-100">
            <th className="px-3 py-4 text-left font-semibold text-gray-700 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                Time
              </div>
            </th>
            {days.map((d, index) => (
              <motion.th
                key={d}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="px-3 py-4 text-center font-semibold text-gray-700 border-b border-gray-200"
              >
                {d}
              </motion.th>
            ))}
          </tr>
        </thead>
        <tbody>
          {times.map((t, timeIndex) => (
            <motion.tr
              key={t}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: timeIndex * 0.05 }}
              className="hover:bg-gray-50/50 transition-colors"
            >
              <td className="px-3 py-4 font-semibold text-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  {t}
                </div>
              </td>
              {days.map((d) => {
                const slot = findSlot(d, t)
                return (
                  <td key={d} className="px-2 py-2 align-top border-b border-gray-100 min-h-[100px] relative group">
                    {slot ? (
                      <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        whileHover={{ scale: 1.02, y: -2 }}
                        className={`p-3 rounded-xl border-2 ${getSubjectColor(slot.subject).border} ${getSubjectColor(slot.subject).bg} shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group/slot`}
                        onClick={() => isEditable && openEditModal(slot)}
                      >
                        <div className="flex items-start gap-2 mb-2">
                          <div className={`p-1 rounded-lg ${getSubjectColor(slot.subject).accent}`}>
                            <BookOpen className="w-3 h-3 text-gray-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className={`font-bold text-sm ${getSubjectColor(slot.subject).text} truncate`}>
                              {slot.subject}
                            </div>
                          </div>
                          {isEditable && (
                            <div className="opacity-0 group-hover/slot:opacity-100 transition-opacity flex gap-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  openEditModal(slot)
                                }}
                                className="p-1 hover:bg-white/50 rounded transition-colors"
                                title="Edit slot"
                              >
                                <Edit className="w-3 h-3 text-gray-600" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleDeleteSlot(slot)
                                }}
                                className="p-1 hover:bg-red-100 rounded transition-colors"
                                title="Delete slot"
                              >
                                <Trash2 className="w-3 h-3 text-red-600" />
                              </button>
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <MapPin className="w-3 h-3 flex-shrink-0" />
                            <span className="truncate">{slot.classroom}</span>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <User className="w-3 h-3 flex-shrink-0" />
                            <span className="truncate">{slot.faculty}</span>
                          </div>
                          {slot.batch && (
                            <div className="flex items-center gap-1 text-xs text-gray-600">
                              <span className="truncate">Batch: {slot.batch}</span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ) : (
                      <div 
                        className="h-full flex items-center justify-center min-h-[100px] relative group/empty"
                        onClick={() => isEditable && openAddModal(d, t)}
                      >
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center group-hover/empty:bg-gray-200 transition-colors">
                          <span className="text-gray-300 text-lg group-hover/empty:text-gray-400">—</span>
                        </div>
                        {isEditable && (
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/empty:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                openAddModal(d, t)
                              }}
                              className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg transition-colors"
                              title="Add slot"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </td>
                )
              })}
            </motion.tr>
          ))}
        </tbody>
      </table>
      
      {/* Slot Edit/Add Modal */}
      {showSlotModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 w-full max-w-md mx-4"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">
                {editingSlot ? 'Edit Time Slot' : 'Add Time Slot'}
              </h3>
              <button
                onClick={() => setShowSlotModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Day
                  </label>
                  <select
                    value={selectedDay}
                    onChange={(e) => setSelectedDay(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={!!editingSlot}
                  >
                    <option value="">Select Day</option>
                    {days.map(day => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Time
                  </label>
                  <select
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={!!editingSlot}
                  >
                    <option value="">Select Time</option>
                    {times.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subject
                </label>
                <select
                  value={slotForm.subject}
                  onChange={(e) => setSlotForm({ ...slotForm, subject: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Subject</option>
                  {subjects.map(subject => (
                    <option key={subject.id} value={subject.name}>
                      {subject.code} - {subject.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Classroom
                </label>
                <select
                  value={slotForm.classroom}
                  onChange={(e) => setSlotForm({ ...slotForm, classroom: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Classroom</option>
                  {classrooms.map(classroom => (
                    <option key={classroom.id} value={classroom.name}>
                      {classroom.name} ({classroom.capacity} seats)
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Faculty
                </label>
                <select
                  value={slotForm.faculty}
                  onChange={(e) => setSlotForm({ ...slotForm, faculty: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Faculty</option>
                  {faculty.map(f => (
                    <option key={f.id} value={f.name}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Batch
                </label>
                <select
                  value={slotForm.batch}
                  onChange={(e) => setSlotForm({ ...slotForm, batch: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Batch</option>
                  {batches.map(batch => (
                    <option key={batch.id} value={batch.name}>
                      {batch.name} ({batch.students} students)
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowSlotModal(false)}
                className="flex-1 px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSlot}
                disabled={!selectedDay || !selectedTime || !slotForm.subject || !slotForm.classroom || !slotForm.faculty}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                {editingSlot ? 'Update' : 'Add'} Slot
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  )
}


