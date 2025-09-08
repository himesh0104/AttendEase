import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {Loader2, AlertCircle} from 'lucide-react';

const MarkAttendance = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [sessionData, setSessionData] = useState(null);

  useEffect(() => {
    const fetchSessionData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setError('Please log in to mark attendance');
          setLoading(false);
          return;
        }

        const response = await fetch(`http://localhost:5000/api/attendance/session/${sessionId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch session data');
        }

        setSessionData(data.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching session data:', err);
        setError(err.message || 'Failed to fetch session data');
        setLoading(false);
      }
    };

    fetchSessionData();
  }, [sessionId]);

  const markAttendance = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('Please log in to mark attendance');
        setLoading(false);
        return;
      }

      const response = await fetch(`http://localhost:5000/api/attendance/mark`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          sessionId,
          classId: sessionData?.classId
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to mark attendance');
      }

      setSuccess(true);
      setLoading(false);
      
      // Redirect to dashboard after 3 seconds
      setTimeout(() => {
        navigate('/student-dashboard');
      }, 3000);
    } catch (err) {
      console.error('Error marking attendance:', err);
      setError(err.message || 'Failed to mark attendance');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 text-white animate-spin mx-auto" />
          <p className="text-white text-lg">Loading session data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 p-6">
        <Card className="w-full max-w-md bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader>
            <div className="flex items-center gap-2 text-red-400">
              <AlertCircle className="h-6 w-6" />
              <CardTitle className="text-xl">Error</CardTitle>
            </div>
            <CardDescription className="text-white/70">
              {error}
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button 
              onClick={() => navigate('/student-dashboard')}
              className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-400 hover:to-red-500"
            >
              Return to Dashboard
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 p-6">
        <Card className="w-full max-w-md bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader>
            <div className="flex items-center gap-2 text-green-400">
              <CheckCircle className="h-6 w-6" />
              <CardTitle className="text-xl">Attendance Marked</CardTitle>
            </div>
            <CardDescription className="text-white/70">
              Your attendance has been successfully recorded.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-white/80">
              <p><span className="font-medium">Class:</span> {sessionData?.className}</p>
              <p><span className="font-medium">Date:</span> {new Date(sessionData?.date).toLocaleDateString()}</p>
              <p><span className="font-medium">Time:</span> {new Date(sessionData?.date).toLocaleTimeString()}</p>
            </div>
          </CardContent>
          <CardFooter>
            <p className="text-white/60 text-sm">Redirecting to dashboard...</p>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 p-6">
      <Card className="w-full max-w-md bg-white/10 backdrop-blur-sm border-white/20">
        <CardHeader>
          <CardTitle className="text-xl text-white">Mark Attendance</CardTitle>
          <CardDescription className="text-white/70">
            Confirm your attendance for this session
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 text-white/80">
            <div>
              <p className="font-medium">Class:</p>
              <p>{sessionData?.className || 'Loading...'}</p>
            </div>
            <div>
              <p className="font-medium">Faculty:</p>
              <p>{sessionData?.facultyName || 'Loading...'}</p>
            </div>
            <div>
              <p className="font-medium">Date:</p>
              <p>{sessionData?.date ? new Date(sessionData.date).toLocaleDateString() : 'Loading...'}</p>
            </div>
            <div>
              <p className="font-medium">Time:</p>
              <p>{sessionData?.date ? new Date(sessionData.date).toLocaleTimeString() : 'Loading...'}</p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button 
            onClick={markAttendance}
            className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-400 hover:to-blue-400"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              'Mark Attendance'
            )}
          </Button>
          <Button 
            variant="outline" 
            className="w-full border-white/20 text-white hover:bg-white/10"
            onClick={() => navigate('/student-dashboard')}
          >
            Cancel
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default MarkAttendance;
import { CheckCircle } from 'lucide-react'; 