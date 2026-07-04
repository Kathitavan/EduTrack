import { useState, useEffect } from 'react';
import { getExams, createExam, getStudents, addExamResults, notifyExamResults } from '../api';
import toast from 'react-hot-toast';
import { GraduationCap, Plus, Calendar, Target, Award, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Exams = () => {
  const [exams, setExams] = useState([]);
  const [students, setStudents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState('list'); 
  const [selectedExam, setSelectedExam] = useState(null);
  
  const [formData, setFormData] = useState({ title: '', date: '', totalMarks: '', subject: '' });
  const [marksData, setMarksData] = useState({});

  useEffect(() => {
    fetchExams();
    fetchStudents();
  }, []);

  const fetchExams = async () => {
    try { const res = await getExams(); setExams(res.data); } catch (err) { toast.error('Failed to load exams'); }
  };

  const fetchStudents = async () => {
    try { const res = await getStudents(); setStudents(res.data); } catch (err) { }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createExam(formData);
      toast.success('Exam created');
      setShowModal(false);
      fetchExams();
    } catch (err) { toast.error('Creation failed'); }
  };

  const openMarksEntry = (exam) => {
    setSelectedExam(exam);
    const initialMarks = {};
    exam.results.forEach(r => { 
        const sId = r.student?._id || r.student;
        initialMarks[sId] = r.marks; 
    });
    setMarksData(initialMarks);
    setActiveTab('entry');
  };

  const submitMarks = async () => {
    const results = Object.keys(marksData).map(sId => ({
      studentId: sId,
      marks: marksData[sId]
    }));

    try {
      await addExamResults(selectedExam._id, results);
      toast.success('Results updated');
      setActiveTab('list');
      fetchExams();
    } catch (err) { toast.error('Failed to save marks'); }
  };

  const notifyAll = async (id) => {
    try {
      await notifyExamResults(id);
      toast.success('Results broadcasted to parents');
    } catch (err) { toast.error('Notification failed'); }
  };

  return (
    <div className="space-y-6">
      {activeTab === 'list' ? (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">Exams</h2>
            <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 text-sm">
              <Plus size={18} /> New Exam
            </button>
          </div>

          <div className="space-y-4">
            {exams.map(exam => (
              <div key={exam._id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-slate-800">{exam.title}</h3>
                    <p className="text-xs text-slate-500">{exam.subject} • {new Date(exam.date).toLocaleDateString()}</p>
                  </div>
                  <div className="bg-primary-50 text-primary-600 px-2 py-1 rounded text-[10px] font-bold">{exam.totalMarks} Marks</div>
                </div>
                
                <div className="flex gap-2">
                  <button onClick={() => openMarksEntry(exam)} className="flex-1 py-2 bg-slate-100 rounded-lg text-xs font-semibold text-slate-700">Enter Marks</button>
                  <button onClick={() => notifyAll(exam._id)} className="px-4 py-2 bg-secondary-600 text-white rounded-lg text-xs font-bold flex items-center gap-2">
                    <Send size={14} /> Send Results
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setActiveTab('list')} className="p-2 bg-white rounded-lg border border-slate-100"><Calendar size={20}/></button>
            <div>
              <h2 className="font-bold text-slate-800">Results: {selectedExam.title}</h2>
              <p className="text-xs text-slate-500">Subject: {selectedExam.subject}</p>
            </div>
          </div>

          <div className="space-y-3">
            {students.map(student => (
              <div key={student._id} className="card flex items-center justify-between">
                <span className="font-medium text-sm">{student.name}</span>
                <div className="flex items-center gap-2">
                  <input 
                    type="number" 
                    className="w-20 px-3 py-1 border border-slate-200 rounded-lg text-center font-bold text-primary-600"
                    placeholder="Marks"
                    value={marksData[student._id] || ''}
                    onChange={(e) => setMarksData({...marksData, [student._id]: e.target.value})}
                  />
                  <span className="text-xs text-slate-400">/ {selectedExam.totalMarks}</span>
                </div>
              </div>
            ))}
          </div>

          <button onClick={submitMarks} className="w-full btn-primary py-4 sticky bottom-20 shadow-xl">
            Save All Marks
          </button>
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <motion.div initial={{scale:0.9, opacity:0}} animate={{scale:1, opacity:1}} className="bg-white w-full max-w-sm rounded-3xl p-6">
              <h3 className="text-xl font-bold mb-4">Create New Exam</h3>
              <form onSubmit={handleCreate} className="space-y-4">
                <input required className="input-field" placeholder="Exam Title" value={formData.title} onChange={(e)=>setFormData({...formData, title:e.target.value})} />
                <input required className="input-field" placeholder="Subject" value={formData.subject} onChange={(e)=>setFormData({...formData, subject:e.target.value})} />
                <input required type="date" className="input-field" value={formData.date} onChange={(e)=>setFormData({...formData, date:e.target.value})} />
                <input required type="number" className="input-field" placeholder="Total Marks" value={formData.totalMarks} onChange={(e)=>setFormData({...formData, totalMarks:e.target.value})} />
                <div className="flex gap-2">
                  <button type="button" onClick={()=>setShowModal(false)} className="flex-1 py-3 bg-slate-100 rounded-xl">Cancel</button>
                  <button type="submit" className="flex-1 btn-primary">Create</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Exams;
