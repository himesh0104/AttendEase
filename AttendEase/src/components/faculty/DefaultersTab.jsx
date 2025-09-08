import { useEffect, useState } from 'react';
import { useFaculty } from '../../contexts/FacultyContext';
import { CheckCircle } from 'lucide-react';

export default function DefaultersTab() {
  const { 
    defaulters, 
    defaultersLoading, 
    fetchDefaulters, 
    notifyDefaulter,
    notifyAllDefaulters 
  } = useFaculty();
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    if (!hasLoaded) {
      const loadData = async () => {
        try {
          setHasLoaded(true);
          await fetchDefaulters();
        } catch (err) {
          setError('Failed to load defaulters data');
          console.error(err);
        }
      };
      loadData();
    }
  }, [fetchDefaulters, hasLoaded]);

  const handleNotifyDefaulter = async (studentId, classId) => {
    try {
      await notifyDefaulter(studentId, classId);
      setSuccess('Notification sent successfully');
      await fetchDefaulters(); // Refresh the list
    } catch (err) {
      setError('Failed to send notification');
      console.error(err);
    }
  };

  const handleNotifyAll = async () => {
    try {
      await notifyAllDefaulters();
      setSuccess('Notifications sent to all defaulters');
      await fetchDefaulters(); // Refresh the list
    } catch (err) {
      setError('Failed to send notifications');
      console.error(err);
    }
  };

  // Clear messages after 5 seconds
  useEffect(() => {
    if (success || error) {
      const timer = setTimeout(() => {
        setSuccess(null);
        setError(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [success, error]);

  if (defaultersLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      </div>
    );
  }

  const criticalDefaulters = defaulters?.filter(d => d.attendancePercentage < 50).length || 0;
  const warningDefaulters = defaulters?.filter(d => d.attendancePercentage >= 50 && d.attendancePercentage < 75).length || 0;

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-500/20 border border-green-500/50 text-green-200 px-4 py-3 rounded-lg">
          {success}
        </div>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-400" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
          </svg>
          Defaulters Management
        </h2>
        {defaulters?.length > 0 && (
          <button 
            onClick={handleNotifyAll}
            className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold shadow-lg hover:shadow-purple-500/25 transition-all duration-200"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
            </svg>
            Notify All Defaulters
          </button>
        )}
      </div>

      {/* Summary Card */}
      <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 backdrop-blur-lg border border-purple-500/20 rounded-xl p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-purple-400" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Attendance Summary
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-white/10 rounded-lg border border-white/10">
            <div className="text-3xl font-bold text-white mb-2">{defaulters?.length || 0}</div>
            <div className="text-purple-200 text-sm font-medium">Total Defaulters</div>
          </div>
          <div className="text-center p-4 bg-red-500/10 rounded-lg border border-red-500/20">
            <div className="text-3xl font-bold text-red-400 mb-2">
              {criticalDefaulters}
            </div>
            <div className="text-red-200 text-sm font-medium">Critical ({"<"} 50%)</div>
          </div>
          <div className="text-center p-4 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
            <div className="text-3xl font-bold text-yellow-400 mb-2">
              {warningDefaulters}
            </div>
            <div className="text-yellow-200 text-sm font-medium">Warning (50-75%)</div>
          </div>
        </div>
      </div>

      {(!defaulters || defaulters.length === 0) ? (
        <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-12 text-center shadow-xl">
          <div className="flex flex-col items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center border border-green-500/30">
              <CheckCircle className="w-10 h-10 text-green-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-3">No Defaulters Found</h3>
              <p className="text-purple-300 text-lg">All students are maintaining good attendance (75% or above).</p>
              <p className="text-purple-400 text-sm mt-2">Great job! Your students are performing well.</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-6">
          {defaulters.map((defaulter) => (
            <div 
              key={`${defaulter.studentId}-${defaulter.courseId}`}
              className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold text-lg">
                        {defaulter.studentName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">
                        {defaulter.studentName}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                          defaulter.attendancePercentage < 50 
                            ? 'bg-red-500/20 text-red-300 border-red-500/30' 
                            : 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
                        }`}>
                          {defaulter.attendancePercentage}% Attendance
                        </span>
                        <span className="text-purple-300 text-sm">
                          {defaulter.rollNumber || defaulter.studentId}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-purple-300">📧</span>
                        <span className="text-white">{defaulter.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-purple-300">📚</span>
                        <span className="text-white">{defaulter.courseName} ({defaulter.courseCode})</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-purple-300">Total Classes:</span>
                        <span className="text-white font-semibold">{defaulter.totalClasses}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-green-300">Present:</span>
                        <span className="text-green-200 font-semibold">{defaulter.presentClasses}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-red-300">Absent:</span>
                        <span className="text-red-200 font-semibold">{defaulter.missedClasses}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <button
                    onClick={() => handleNotifyDefaulter(defaulter.studentId, defaulter.courseId)}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-all duration-200 shadow-lg hover:shadow-blue-500/25 font-semibold"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                    </svg>
                    Send Notification
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
} 