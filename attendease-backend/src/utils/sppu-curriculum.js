const SPPU_CURRICULUM = {
  COMP: {
    TE: {
      semester: 5,
      totalCredits: 22,
      theoryCredits: 15,
      practicalCredits: 7,
      subjects: [
        { code: '310241', name: 'Theory of Computation', credits: 3, type: 'TH' },
        { code: '310242', name: 'Database Management Systems', credits: 3, type: 'TH' },
        { code: '310243', name: 'Software Engineering and Project Management', credits: 3, type: 'TH' },
        { code: '310244', name: 'Information Systems and Engineering Economics', credits: 3, type: 'TH' },
        { code: '310245', name: 'Computer Networks', credits: 3, type: 'TH' },
        { code: '310246', name: 'DBMS Laboratory', credits: 2, type: 'PR' },
        { code: '310247', name: 'CN Laboratory', credits: 2, type: 'PR' },
        { code: '310248', name: 'SE Laboratory', credits: 2, type: 'PR' },
        { code: '310249', name: 'Audit Course 5', credits: 0, type: 'AC' }
      ]
    },
    SE: {
      semester: 3,
      totalCredits: 22,
      theoryCredits: 15,
      practicalCredits: 7,
      subjects: [
        { code: '210241', name: 'Discrete Mathematics', credits: 3, type: 'TH' },
        { code: '210242', name: 'Fundamentals of Data Structures', credits: 3, type: 'TH' },
        { code: '210243', name: 'Object Oriented Programming', credits: 3, type: 'TH' },
        { code: '210244', name: 'Computer Graphics', credits: 3, type: 'TH' },
        { code: '210245', name: 'Digital Electronics and Logic Design', credits: 3, type: 'TH' },
      ]
    }
  },
  IT: {
    TE: {
      semester: 5,
      totalCredits: 22,
      theoryCredits: 15,
      practicalCredits: 7,
      subjects: [
        { code: '314441', name: 'Theory of Computation', credits: 3, type: 'TH' },
        { code: '314442', name: 'Operating Systems', credits: 3, type: 'TH' },
        { code: '314443', name: 'Machine Learning', credits: 3, type: 'TH' },
        { code: '314444', name: 'Human Computer Interaction', credits: 3, type: 'TH' },
      ]
    }
  }
};

module.exports = SPPU_CURRICULUM;
