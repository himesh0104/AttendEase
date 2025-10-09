import { useState, useEffect } from 'react';
import { useFaculty } from '@/contexts/FacultyContext';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from 'react-hot-toast';
import { Skeleton } from '@/components/ui/skeleton';

const ClassesTab = () => {
  const { 
    classes, 
    classesLoading, 
    createClassLoading
  } = useFaculty();

  const [showQRGenerator, setShowQRGenerator] = useState(false);
  const [qrCodeData, setQrCodeData] = useState(null);
  const [error, setError] = useState(null);

  // Reset states on component mount or as needed
  useEffect(() => {
    setShowQRGenerator(false);
    setQrCodeData(null);
    setError(null);
  }, []);

  if (classesLoading) {
    return (
      <div className="space-y-4 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="h-6 w-6 rounded" />
            <Skeleton className="h-5 w-48" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-9 w-28 rounded-lg" />
            <Skeleton className="h-9 w-28 rounded-lg" />
          </div>
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-3 mb-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-20" />
            </div>
            <Skeleton className="h-3 w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {error && (
        <Alert className="bg-red-500/20 border-red-500/50 text-red-200">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {/* Add your main content here, e.g., classes list */}
      <div className="p-6">
        {/* Placeholder for classes rendering */}
        {classes?.length > 0 ? (
          classes.map((cls) => (
            <div key={cls.id} className="p-4 rounded-xl bg-white/5 border border-white/10 mb-4">
              {/* Render class details */}
              <div>{cls.name}</div>
            </div>
          ))
        ) : (
          <p>No classes found.</p>
        )}
      </div>
    </div>
  );
};

export default ClassesTab;