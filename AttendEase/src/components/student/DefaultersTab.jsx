import React from 'react';
import { useStudent } from '../../contexts/StudentContext';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Loader2, Bell, ArrowRight } from 'lucide-react';

const DefaultersTab = () => {
  const { courses, loading, getAttendanceStats } = useStudent();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    );
  }

  const stats = getAttendanceStats();
  const warningThreshold = 75; // Percentage below which warning is shown
  const criticalThreshold = 60; // Percentage below which critical warning is shown

  // Get courses with low attendance
  const defaultingCourses = courses.filter(course => {
    const courseStats = stats.courseWiseAttendance[course.code] || { percentage: 0 };
    return courseStats.percentage < warningThreshold;
  });

  // Calculate required classes to reach 75% for each course
  const getRequiredClasses = (course) => {
    const courseStats = stats.courseWiseAttendance[course.code] || {
      total: 0,
      attended: 0,
      percentage: 0
    };

    const currentTotal = courseStats.total;
    const currentAttended = courseStats.attended;
    let requiredClasses = 0;

    // Calculate how many consecutive classes need to be attended to reach 75%
    while ((currentAttended + requiredClasses) / (currentTotal + requiredClasses) < 0.75) {
      requiredClasses++;
      if (requiredClasses > 50) break; // Prevent infinite loop
    }

    return requiredClasses;
  };

  return (
    <div className="space-y-6">
      {/* Overall Status Card */}
      <Card className="p-6 bg-white/5 backdrop-blur-sm border-white/10">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-semibold text-white">Attendance Status</h3>
            <p className="text-purple-200 mt-1">
              {defaultingCourses.length === 0
                ? 'All courses are in good standing'
                : `Warning: ${defaultingCourses.length} ${
                    defaultingCourses.length === 1 ? 'course' : 'courses'
                  } below attendance threshold`}
            </p>
          </div>
          <div className={`p-3 rounded-full ${
            defaultingCourses.length === 0
              ? 'bg-green-500/20'
              : 'bg-yellow-500/20'
          }`}>
            {defaultingCourses.length === 0 ? (
              <Bell className="h-6 w-6 text-green-400" />
            ) : (
              <AlertTriangle className="h-6 w-6 text-yellow-400" />
            )}
          </div>
        </div>
      </Card>

      {/* Defaulting Courses */}
      {defaultingCourses.length > 0 && (
        <div className="space-y-4">
          {defaultingCourses.map((course) => {
            const courseStats = stats.courseWiseAttendance[course.code] || {
              total: 0,
              attended: 0,
              percentage: 0
            };
            const requiredClasses = getRequiredClasses(course);
            const isCritical = courseStats.percentage < criticalThreshold;

            return (
              <Card
                key={course.id}
                className={`p-6 border-l-4 ${
                  isCritical
                    ? 'border-l-red-500 bg-red-500/5'
                    : 'border-l-yellow-500 bg-yellow-500/5'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <AlertCircle className={`h-5 w-5 ${
                        isCritical ? 'text-red-400' : 'text-yellow-400'
                      }`} />
                      <h4 className="text-lg font-semibold text-white">
                        {course.name}
                      </h4>
                    </div>
                    <p className="text-sm text-purple-200">{course.code}</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                    isCritical
                      ? 'bg-red-500/20 text-red-400'
                      : 'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {courseStats.percentage.toFixed(1)}%
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-purple-400" />
                    <span className="text-purple-200">
                      {courseStats.attended} classes attended out of {courseStats.total}
                    </span>
                  </div>
                  
                  <div className="bg-white/5 rounded-lg p-4">
                    <h5 className="text-sm font-medium text-white mb-2">
                      Action Required
                    </h5>
                    <p className="text-sm text-purple-200">
                      {isCritical ? (
                        <span className="text-red-400">
                          Critical: Attendance severely below requirement.
                        </span>
                      ) : (
                        <span className="text-yellow-400">
                          Warning: Attendance below requirement.
                        </span>
                      )}
                      {requiredClasses > 0 && (
                        <span className="block mt-1">
                          Need to attend next {requiredClasses} consecutive classes to reach 75%
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <Button
                      variant="ghost"
                      className={`text-sm ${
                        isCritical
                          ? 'text-red-400 hover:bg-red-500/10'
                          : 'text-yellow-400 hover:bg-yellow-500/10'
                      }`}
                    >
                      View Details
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      className="text-purple-200 hover:text-white hover:bg-white/10"
                    >
                      Request Leave
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* No Defaulters Message */}
      {defaultingCourses.length === 0 && (
        <Card className="p-8 bg-white/5 backdrop-blur-sm border-white/10">
          <div className="text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center mb-4">
              <Bell className="h-6 w-6 text-green-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Good Standing
            </h3>
            <p className="text-purple-200">
              Your attendance is above the minimum requirement in all courses.
              Keep up the good work!
            </p>
          </div>
        </Card>
      )}

      {/* Attendance Guidelines */}
      <Card className="p-6 bg-white/5 backdrop-blur-sm border-white/10">
        <h3 className="text-lg font-semibold text-white mb-4">
          Attendance Guidelines
        </h3>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="p-1.5 rounded-full bg-green-500/20">
              <div className="w-2 h-2 rounded-full bg-green-400" />
            </div>
            <p className="text-sm text-purple-200">
              Minimum required attendance: 75%
            </p>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-1.5 rounded-full bg-yellow-500/20">
              <div className="w-2 h-2 rounded-full bg-yellow-400" />
            </div>
            <p className="text-sm text-purple-200">
              Warning level: Below 75%
            </p>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-1.5 rounded-full bg-red-500/20">
              <div className="w-2 h-2 rounded-full bg-red-400" />
            </div>
            <p className="text-sm text-purple-200">
              Critical level: Below 60%
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default DefaultersTab;
import { AlertTriangle } from 'lucide-react';
import { Calendar } from 'lucide-react'; 