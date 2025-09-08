import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog';
import toast from 'react-hot-toast';
import Select from 'react-select';

const AdminClassManagement = () => {
  const [courses, setCourses] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [students, setStudents] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [form, setForm] = useState({
    name: '', code: '', department: '', semester: '', facultyId: '', room: '', schedule: '', studentIds: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [search, setSearch] = useState('');
  const [formTouched, setFormTouched] = useState({});
  // 1. Add state for expanded class rows
  const [expandedClassId, setExpandedClassId] = useState(null);
  // 1. Add state for assign students modal
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignFaculty, setAssignFaculty] = useState(null);
  const [assignableStudents, setAssignableStudents] = useState([]);
  const [selectedStudentsToAssign, setSelectedStudentsToAssign] = useState([]);
  // After fetching both classes and courses, merge and normalize them for display
  const [mergedData, setMergedData] = useState([]);
  // Add state and function for view students modal
  const [viewStudentsModalOpen, setViewStudentsModalOpen] = useState(false);
  const [viewStudentsList, setViewStudentsList] = useState([]);
  const [viewStudentsTitle, setViewStudentsTitle] = useState('');

  useEffect(() => {
    fetchAllData();
    fetchFaculty();
    fetchStudents();
  }, []);

  const fetchAllData = async () => {
    try {
      const token = localStorage.getItem('token');
      // Fetch both classes and courses in parallel
      const [coursesRes] = await Promise.all([
        fetch('/api/admin/courses', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      const coursesData = await coursesRes.json();
      // Normalize classes
      const courseRows = (coursesData.data || []).map(course => ({
        id: course.id,
        name: course.name || 'Unknown Course',
        code: course.code || 'N/A',
        department: course.department,
        semester: course.semester || 'N/A',
        faculty: course.faculty?.name || '-',
        room: course.room || '-',
        schedule: course.schedule || '-',
        type: 'course',
        raw: course
      }));
      setMergedData(courseRows);
      setCourses(coursesData.data || []);
    } catch (e) {
      console.error('Error fetching courses:', e);
      setMergedData([]);
      setCourses([]);
    }
  };
  const fetchFaculty = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/faculty', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setFacultyList(data.data || []);
    } catch (e) { 
      console.error('Error fetching faculty:', e);
      setFacultyList([]); 
    }
  };
  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/users?role=STUDENT', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setStudents(Array.isArray(data) ? data : data.data || []);
    } catch (e) { 
      console.error('Error fetching students:', e);
      setStudents([]); 
    }
  };

  const openAddModal = () => {
    setIsEdit(false);
    setSelectedCourse(null);
    setForm({ name: '', code: '', department: '', semester: '', facultyId: '', room: '', schedule: '', studentIds: [] });
    setFormTouched({}); // Reset touched fields
    setModalOpen(true);
  };
  const openEditModal = (course) => {
    if (!course) {
      toast.error('Invalid course data');
      return;
    }
    
    setIsEdit(true);
    setSelectedCourse({ ...course, type: 'course' });
    setForm({
      name: course.name || '',
      code: course.code || '',
      department: course.department || '',
      semester: course.semester || '',
      facultyId: course.faculty?.id || '',
      room: course.room || '',
      schedule: course.schedule || '',
      studentIds: course.students ? course.students.map(s => s.id) : []
    });
    setFormTouched({}); // Reset touched fields
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
  };

  const handleSave = async () => {
    setLoading(true);
    setError('');
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setError('Please fill all required fields.');
      setLoading(false);
      return;
    }
    try {
      const token = localStorage.getItem('token');
      let method = isEdit ? 'PUT' : 'POST';
      let url;
      if (isEdit) {
        url = `/api/admin/courses/${selectedCourse.id}`;
      } else {
        url = '/api/admin/courses';
      }
      // Log the payload for debugging
      console.log('Submitting course:', form);
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to save');
      await fetchAllData(); // Use fetchAllData to update both classes and courses
      setModalOpen(false);
      toast.success(isEdit ? 'Course updated!' : 'Course added!');
    } catch (e) {
      setError(e.message || 'Failed to save');
      toast.error(e.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!courseToDelete) return;
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/courses/${courseToDelete.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to delete');
      await fetchAllData();
      setDeleteDialogOpen(false);
      toast.success('Deleted!');
    } catch (e) {
      setError(e.message || 'Failed to delete');
      toast.error(e.message || 'Failed to delete');
    } finally {
      setLoading(false);
      setCourseToDelete(null);
    }
  };

  const filteredCourses = courses.filter(course =>
    (!search || course.name.toLowerCase().includes(search.toLowerCase()) || course.code.toLowerCase().includes(search.toLowerCase()))
  );

  const validateForm = () => {
    const errors = {};
    if (!form.name) errors.name = 'Course name is required';
    if (!form.code) errors.code = 'Course code is required';
    if (!form.facultyId) errors.facultyId = 'Faculty is required';
    if (!form.semester) errors.semester = 'Semester is required';
    if (!form.studentIds || form.studentIds.length === 0) errors.studentIds = 'At least one student must be assigned';
    return errors;
  };

  const handleFieldChange = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
    setFormTouched(t => ({ ...t, [field]: true }));
  };

  const selectStyles = {
    control: (base, state) => ({
      ...base,
      background: 'rgba(30, 27, 75, 0.7)',
      borderColor: state.isFocused ? '#a78bfa' : '#6d28d9',
      boxShadow: state.isFocused ? '0 0 0 2px #a78bfa' : 'none',
      color: 'white',
      minHeight: 40,
      borderRadius: 8,
      fontSize: 16,
    }),
    menu: base => ({
      ...base,
      background: 'rgba(30, 27, 75, 0.97)',
      color: 'white',
      borderRadius: 8,
      boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
      zIndex: 100,
    }),
    option: (base, state) => ({
      ...base,
      background: state.isSelected
        ? 'linear-gradient(90deg, #7c3aed 0%, #6366f1 100%)'
        : state.isFocused
        ? 'rgba(139, 92, 246, 0.2)'
        : 'transparent',
      color: 'white',
      cursor: 'pointer',
    }),
    multiValue: base => ({
      ...base,
      background: 'rgba(139, 92, 246, 0.3)',
      color: 'white',
      borderRadius: 6,
    }),
    multiValueLabel: base => ({
      ...base,
      color: 'white',
    }),
    multiValueRemove: base => ({
      ...base,
      color: '#f87171',
      ':hover': { background: '#f87171', color: 'white' },
    }),
    input: base => ({
      ...base,
      color: 'white',
    }),
    placeholder: base => ({
      ...base,
      color: '#a5b4fc',
    }),
    singleValue: base => ({
      ...base,
      color: 'white',
    }),
    indicatorSeparator: base => ({ ...base, background: '#a78bfa' }),
    dropdownIndicator: base => ({ ...base, color: '#a78bfa' }),
  };

  // Add a function to open the assign modal
  const openAssignModal = (item) => {
    if (!item) {
      toast.error('Invalid item data');
      return;
    }
    
    setAssignFaculty(item.faculty ? { id: item.facultyId || item.faculty.id, name: item.faculty.name } : null);
    // Only include users with role 'STUDENT'
    const allStudents = students.filter(s => s.role === 'STUDENT');
    // For classes, use item.students; for courses, use item.students if available, else []
    const assignedStudentIds = item.students ? item.students.map(s => s.id) : [];
    setAssignableStudents(allStudents);
    setSelectedStudentsToAssign(assignedStudentIds);
    setAssignModalOpen(true);
  };

  // Add a function to handle assignment
  const handleAssignStudents = async () => {
    if (!assignFaculty || selectedStudentsToAssign.length === 0) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/assign-students-to-faculty`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ facultyId: assignFaculty.id, studentIds: selectedStudentsToAssign })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to assign');
      setAssignModalOpen(false);
      await fetchAllData(); // Use fetchAllData to update both classes and courses
      toast.success('Students assigned!');
    } catch (e) {
      toast.error(e.message || 'Failed to assign');
    } finally {
      setLoading(false);
    }
  };

  // Add state and function for view students modal
  const openViewStudentsModal = (item) => {
    if (!item) {
      toast.error('Invalid item data');
      return;
    }
    
    setViewStudentsTitle(item.name || 'Unknown Course');
    // For classes, use item.students; for courses, use item.students if available, else []
    setViewStudentsList(Array.isArray(item.students) ? item.students : []);
    setViewStudentsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-2xl text-white">Course Management</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between mb-4">
              <input
                type="text"
                placeholder="Search by course name or code..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="px-4 py-2 rounded-lg bg-black/30 border border-purple-800/40 text-white placeholder:text-purple-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Button onClick={openAddModal} className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">+ Add Course</Button>
            </div>
            {error && <div className="text-red-400 mb-2 animate-fade-in">{error}</div>}
            <div className="overflow-x-auto rounded-xl shadow-lg">
              <table className="min-w-full bg-gradient-to-br from-purple-900/60 to-blue-900/60 text-white rounded-xl">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-purple-200">Name</th>
                    <th className="px-4 py-3 text-left font-semibold text-purple-200">Code</th>
                    <th className="px-4 py-3 text-left font-semibold text-purple-200">Department</th>
                    <th className="px-4 py-3 text-left font-semibold text-purple-200">Semester</th>
                    <th className="px-4 py-3 text-left font-semibold text-purple-200">Faculty</th>
                    <th className="px-4 py-3 text-left font-semibold text-purple-200">Total Students</th>
                    <th className="px-4 py-3 text-left font-semibold text-purple-200">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCourses.map(course => (
                    <tr key={course.id} className="hover:bg-purple-800/30 transition-all">
                      <td className="px-4 py-3">{course.name}</td>
                      <td className="px-4 py-3">{course.code}</td>
                      <td className="px-4 py-3">{typeof course.department === 'object' && course.department !== null ? course.department.name : (course.department || '-')}</td>
                      <td className="px-4 py-3">{course.semester}</td>
                      <td className="px-4 py-3">{typeof course.faculty === 'object' && course.faculty !== null ? course.faculty.name : (course.faculty || '-')}</td>
                      <td className="px-4 py-3">{Array.isArray(course.raw?.students) ? course.raw.students.length : (Array.isArray(course.students) ? course.students.length : 0)}</td>
                      <td className="px-4 py-3 flex gap-2">
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg" onClick={() => openEditModal(course.raw || course)}>Edit</Button>
                        <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg" onClick={() => openViewStudentsModal(course.raw || course)}>View Students</Button>
                        <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white rounded-lg" onClick={() => { setCourseToDelete(course.raw || course); setDeleteDialogOpen(true); }}>Delete</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        {/* Add/Edit Modal */}
        <Dialog open={modalOpen} onOpenChange={closeModal}>
          <DialogContent onClose={closeModal} className="max-w-2xl w-full">
            <DialogHeader>
              <DialogTitle>{isEdit ? 'Edit Course' : 'Add Course'}</DialogTitle>
            </DialogHeader>
            <form className="space-y-4 py-2" onSubmit={e => { e.preventDefault(); handleSave(); }}>
              <div>
                <label className="block text-white mb-1">Course Name<span className="text-red-400">*</span></label>
                <input autoFocus className="w-full rounded-lg bg-white/10 border border-purple-700/40 text-white px-4 py-2" placeholder="Course Name" value={form.name} onChange={e => handleFieldChange('name', e.target.value)} />
                {formTouched.name && !form.name && <div className="text-red-400 text-xs mt-1">Course name is required</div>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white mb-1">Course Code<span className="text-red-400">*</span></label>
                  <input className="w-full rounded-lg bg-white/10 border border-purple-700/40 text-white px-4 py-2" placeholder="Course Code" value={form.code} onChange={e => handleFieldChange('code', e.target.value)} />
                  {formTouched.code && !form.code && <div className="text-red-400 text-xs mt-1">Course code is required</div>}
                </div>
                <div>
                  <label className="block text-white mb-1">Faculty<span className="text-red-400">*</span></label>
                  <Select
                    classNamePrefix="react-select"
                    options={facultyList.map(fac => ({ value: fac.id, label: fac.department ? `${fac.name} (${fac.department})` : fac.name }))}
                    value={facultyList.find(f => f.id === form.facultyId) ? { value: form.facultyId, label: facultyList.find(f => f.id === form.facultyId)?.department ? `${facultyList.find(f => f.id === form.facultyId)?.name} (${facultyList.find(f => f.id === form.facultyId)?.department})` : facultyList.find(f => f.id === form.facultyId)?.name } : null}
                    onChange={opt => handleFieldChange('facultyId', opt ? opt.value : '')}
                    placeholder="Select Faculty"
                    isSearchable
                    styles={selectStyles}
                  />
                  {formTouched.facultyId && !form.facultyId && <div className="text-red-400 text-xs mt-1">Faculty is required</div>}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white mb-1">Semester<span className="text-red-400">*</span></label>
                  <input className="w-full rounded-lg bg-white/10 border border-purple-700/40 text-white px-4 py-2" placeholder="Semester" value={form.semester} onChange={e => handleFieldChange('semester', e.target.value)} />
                  {formTouched.semester && !form.semester && <div className="text-red-400 text-xs mt-1">Semester is required</div>}
                </div>
              </div>
              <div>
                <label className="block text-white mb-1">Students<span className="text-red-400">*</span></label>
                <Select
                  classNamePrefix="react-select"
                  options={students.filter(s => s.role === 'STUDENT').map(s => ({ value: s.id, label: `${s.name} (${s.email})` }))}
                  value={students.filter(s => s.role === 'STUDENT' && form.studentIds.includes(s.id)).map(s => ({ value: s.id, label: `${s.name} (${s.email})` }))}
                  onChange={opts => handleFieldChange('studentIds', opts ? opts.map(o => o.value) : [])}
                  isMulti
                  isSearchable
                  placeholder="Select students..."
                  styles={selectStyles}
                />
                {formTouched.studentIds && (!form.studentIds || form.studentIds.length === 0) && <div className="text-red-400 text-xs mt-1">At least one student must be assigned</div>}
              </div>
              {error && <div className="text-red-400 mb-2 animate-fade-in">{error}</div>}
              <DialogFooter>
                <button variant="outline" onClick={closeModal} disabled={loading}>Cancel</button>
                <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white" type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Course</DialogTitle>
            </DialogHeader>
            <div className="py-4 text-white">Are you sure you want to delete this course? This action cannot be undone.</div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} disabled={loading}>Cancel</Button>
              <Button className="bg-red-600 text-white" onClick={handleDelete} disabled={loading}>{loading ? 'Deleting...' : 'Delete'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        {/* Assign Students Modal */}
        <Dialog open={assignModalOpen} onOpenChange={setAssignModalOpen}>
          <DialogContent onClose={() => setAssignModalOpen(false)} className="max-w-lg w-full">
            <DialogHeader>
              <DialogTitle>Assign Students to {assignFaculty?.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <label className="block text-white mb-1">Select students to assign:</label>
              <Select
                classNamePrefix="react-select"
                options={assignableStudents.map(s => ({ value: s.id, label: `${s.name} (${s.email})` }))}
                value={assignableStudents.filter(s => selectedStudentsToAssign.includes(s.id)).map(s => ({ value: s.id, label: `${s.name} (${s.email})` }))}
                onChange={opts => setSelectedStudentsToAssign(opts ? opts.map(o => o.value) : [])}
                isMulti
                isSearchable
                placeholder="Select students..."
                styles={selectStyles}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAssignModalOpen(false)} disabled={loading}>Cancel</Button>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white" onClick={handleAssignStudents} disabled={loading || selectedStudentsToAssign.length === 0}>{loading ? 'Assigning...' : 'Assign'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        {/* View Students Modal */}
        <Dialog open={viewStudentsModalOpen} onOpenChange={setViewStudentsModalOpen}>
          <DialogContent onClose={() => setViewStudentsModalOpen(false)} className="max-w-lg w-full">
            <DialogHeader>
              <DialogTitle>Students Enrolled in {viewStudentsTitle}</DialogTitle>
            </DialogHeader>
            <div className="space-y-2 py-2">
              {viewStudentsList.length === 0 ? (
                <div className="text-purple-200">No students enrolled.</div>
              ) : (
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {viewStudentsList.map(s => (
                    <li key={s.id} className="bg-purple-900/60 rounded px-3 py-2 text-white flex flex-col">
                      <span>{s.name}</span>
                      <span className="text-xs text-purple-300">{s.email}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setViewStudentsModalOpen(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default AdminClassManagement;
import { Edit } from 'lucide-react';
import { Search } from 'lucide-react'; 