importfrom 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, BookOpen, AlertCircle } from 'lucide-react';
import { useStudent } from '@/contexts/StudentContext';
import { format } from 'date-fns';

const UpcomingClassesTab = () => {
  const { upcomingClasses, loading } = useStudent();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400"></div>
      </div>
    );
  }

  if (!upcomingClasses || upcomingClasses.length === 0) {
    return (
      <div className="space-y-6">
        <Card className="bg-white/5 backdrop-blur-lg border-white/10 shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
              <Calendar className="h-6 w-6 text-purple-400" />
              Upcoming Classes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <AlertCircle className="h-16 w-16 text-purple-400 mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Upcoming Classes</h3>
              <p className="text-purple-200">
                You don't have any scheduled classes at the moment. Check back later for updates.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/5 backdrop-blur-lg border-white/10 shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
            <Calendar className="h-6 w-6 text-purple-400" />
            Upcoming Classes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {upcomingClasses.map((session) => {
              const sessionDate = new Date(session.date);
              const isToday = format(sessionDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
              const isPast = sessionDate < new Date();
              
              return (
                <div
                  key={session.id}
                  className={`p-6 rounded-xl border transition-all duration-200 ${
                    isToday
                      ? 'bg-gradient-to-r from-purple-500/20 to-blue-500/20 border-purple-500/30'
                      : isPast
                      ? 'bg-white/5 border-white/10 opacity-60'
                      : 'bg-white/5 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
                          <BookOpen className="text-white h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-white">{session.subject}</h3>
                          <div className="flex items-center gap-4 text-sm text-purple-200">
                            <span className="flex items-center gap-1">
                              <User className="h-4 w-4" />
                              {session.faculty.name}
                            </span>
                            {session.topic && (
                              <span className="text-purple-300">• {session.topic}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-center gap-2 text-purple-200">
                          <Calendar className="h-4 w-4" />
                          <span>{format(sessionDate, 'EEEE, MMMM d, yyyy')}</span>
                        </div>
                        <div className="flex items-center gap-2 text-purple-200">
                          <Clock className="h-4 w-4" />
                          <span>{session.time} ({session.duration} min)</span>
                        </div>
                        <div className="flex items-center gap-2 text-purple-200">
                          <MapPin className="h-4 w-4" />
                          <span>{session.room || 'Room TBD'}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="ml-4">
                      {isToday && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-300 border border-green-500/30">
                          Today
                        </span>
                      )}
                      {isPast && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-500/20 text-gray-300 border border-gray-500/30">
                          Past
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UpcomingClassesTab;
import { User } from 'lucide-react';
import { Clock } from 'lucide-react';
import { Calendar } from 'lucide-react'; 