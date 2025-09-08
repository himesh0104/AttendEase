import { useState, useEffect } from 'react';
import { useFaculty } from '@/contexts/FacultyContext';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from 'react-hot-toast';
const ClassesTab = () => {
  const { 
    classes, 
    classesLoading, 
    createClassLoading,
    createClass, 
    updateClass, 
    deleteClass, 
    generateQRCode, 
    fetchClasses 
  } = useFaculty();
  
  const [showQRGenerator, setShowQRGenerator] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [duration, setDuration] = useState(15);
  const [qrCodeData, setQrCodeData] = useState(null);
  const [error, setError] = useState(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [newClassData, setNewClassData] = useState({
    name: "",
    code: "",
    semester: ""
  });
  const [editClassData, setEditClassData] = useState({
    name: "",
    code: "",
    semester: ""
  });
  const [selectedSemester, setSelectedSemester] = useState('all');
  const [courseSearch, setCourseSearch] = useState('');

  useEffect(() => {
    // Fetch classes on mount
    const fetchClassesData = async () => {
      try {
        await fetchClasses();
      } catch (err) {
        toast.error('Failed to fetch classes');
      }
    };
    fetchClassesData();
  }, [fetchClasses]);

  const handleGenerateQR = async (cls) => {
    try {
      setSelectedClass(cls);
      setShowQRGenerator(true);
      setQrCodeData(null); // Reset QR code while generating
      setError(null); // Reset any previous errors
      
      console.log('Generating QR code for class:', cls.id, 'with duration:', duration);
      const response = await generateQRCode(cls.id, duration);
      console.log('QR Code Response:', response);
      
      if (response.error) {
        throw new Error(response.error);
      }
      
      setQrCodeData(response);
    } catch (error) {
      console.error('Error generating QR code:', error);
      setError(error.message || 'Failed to generate QR code. Please try again.');
    }
  };

  const handleCreateClass = async () => {
    try {
      if (!newClassData.name || !newClassData.code || !newClassData.semester) {
        setError('Please fill in all fields');
        return;
      }
      const result = await createClass(newClassData);
      console.log('Class created:', result);
      setNewClassData({ name: "", code: "", semester: "" });
      setError(null);
    } catch (error) {
      console.error('Error creating class:', error);
      setError(error.message || 'Failed to create class');
    }
  };

  const handleEditClass = (cls) => {
    setEditingClass(cls);
    setEditClassData({
      name: cls.name,
      code: cls.code,
      semester: cls.semester.toString()
    });
    setShowEditDialog(true);
  };

  const handleUpdateClass = async () => {
    try {
      if (!editClassData.name || !editClassData.code || !editClassData.semester) {
        setError('Please fill in all fields');
        return;
      }
      await updateClass(editingClass.id, editClassData);
      setShowEditDialog(false);
      setEditingClass(null);
      setError(null);
    } catch (error) {
      console.error('Error updating class:', error);
      setError(error.message || 'Failed to update class');
    }
  };

  const handleDeleteClass = async (id) => {
    try {
      await deleteClass(id);
      setError(null);
    } catch (error) {
      console.error('Error deleting class:', error);
      setError(error.message || 'Failed to delete class');
    }
  };

  const handleBackToClasses = () => {
    setSelectedClass(null);
    setShowQRGenerator(false);
    setQrCodeData(null);
    setError(null);
  };

  if (classesLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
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
    </div>
  );
};

export default ClassesTab; 