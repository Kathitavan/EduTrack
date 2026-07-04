import { useState, useEffect } from 'react';
import { getStudents, getFees, addStudent, updateStudent, deleteStudent } from '../api';
import toast from 'react-hot-toast';
import { Plus, Search, UserPlus, Edit2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const emptyForm = { name: '', classGrade: '', parentName: '', parentWhatsApp: '', monthlyFee: '' };

const Students = () => {
  const [students, setStudents] = useState([]);
  const [fees, setFees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [feeFilter, setFeeFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    fetchStudents();
    const handleStateChange = () => fetchStudents();
    window.addEventListener('edutrack-state-change', handleStateChange);
    return () => window.removeEventListener('edutrack-state-change', handleStateChange);
  }, []);

  const fetchStudents = async () => {
    try {
      const [studentRes, feeRes] = await Promise.all([getStudents(), getFees()]);
      setStudents(studentRes.data);
      setFees(feeRes.data);
    } catch (err) {
      toast.error('Failed to load students');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingStudent) {
        await updateStudent(editingStudent._id, formData);
        toast.success('Student updated');
      } else {
        await addStudent(formData);
        toast.success('Student added');
      }
      setShowModal(false);
      setEditingStudent(null);
      setFormData(emptyForm);
      fetchStudents();
    } catch (err) {
      toast.error('Operation failed');
    }
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setFormData({
      name: student.name,
      classGrade: student.classGrade,
      parentName: student.parentName,
      parentWhatsApp: student.parentWhatsApp,
      monthlyFee: student.monthlyFee,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this student?')) {
      try {
        await deleteStudent(id);
        toast.success('Student removed');
        fetchStudents();
      } catch (err) {
        toast.error('Delete failed');
      }
    }
  };

  const feeStatusFor = (studentId) => {
    const fee = fees.find(item => (item.student?._id || item.student) === studentId);
    return fee?.status || 'Pending';
  };

  const filteredStudents = students.filter((student) => {
    const query = searchTerm.toLowerCase();
    const status = feeStatusFor(student._id);
    const matchesSearch =
      student.name.toLowerCase().includes(query) ||
      student.classGrade.toLowerCase().includes(query) ||
      status.toLowerCase().includes(query);
    const matchesFee = feeFilter === 'All' || status === feeFilter;
    return matchesSearch && matchesFee;
  });

  const openAddModal = () => {
    setEditingStudent(null);
    setFormData(emptyForm);
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-800">Students ({students.length})</h2>
        <button onClick={openAddModal} className="btn-primary flex items-center gap-2 text-sm whitespace-nowrap">
          <Plus size={18} /> Add New
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="text"
          placeholder="Search name, class, or fee status..."
          className="input-field pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {['All', 'Paid', 'Pending', 'Overdue'].map(status => (
          <button
            key={status}
            onClick={() => setFeeFilter(status)}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all whitespace-nowrap ${feeFilter === status ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-slate-500 border-slate-100'}`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredStudents.length > 0 ? filteredStudents.map(student => {
          const feeStatus = feeStatusFor(student._id);
          return (
            <motion.div layout key={student._id} className="card flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-lg shrink-0">
                {student.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-800 truncate">{student.name}</h3>
                <p className="text-xs text-slate-500">Grade: {student.classGrade} | Parent: {student.parentName}</p>
                <span className={`inline-flex mt-2 px-2 py-1 rounded text-[10px] font-bold uppercase ${feeStatus === 'Paid' ? 'bg-green-50 text-green-600' : feeStatus === 'Overdue' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>
                  {feeStatus}
                </span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(student)} className="p-2 text-slate-400 hover:text-primary-600" title="Edit student">
                  <Edit2 size={16} />
                </button>
                <button onClick={() => handleDelete(student._id)} className="p-2 text-slate-400 hover:text-red-600" title="Delete student">
                  <Trash2 size={16} />
                </button>
              </div>
            </motion.div>
          );
        }) : (
          <div className="text-center py-10 text-slate-400 lg:col-span-2">
            <UserPlus size={48} className="mx-auto mb-2 opacity-20" />
            <p>No students found</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white w-full max-w-sm rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <h3 className="text-xl font-bold mb-4">{editingStudent ? 'Edit Student' : 'Add New Student'}</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input required className="input-field" placeholder="Student Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                <input required className="input-field" placeholder="Class/Grade (e.g. 10th)" value={formData.classGrade} onChange={(e) => setFormData({ ...formData, classGrade: e.target.value })} />
                <input required className="input-field" placeholder="Parent Name" value={formData.parentName} onChange={(e) => setFormData({ ...formData, parentName: e.target.value })} />
                <input required className="input-field" placeholder="WhatsApp (e.g. +91 98765 43210)" value={formData.parentWhatsApp} onChange={(e) => setFormData({ ...formData, parentWhatsApp: e.target.value })} />
                <input required type="number" className="input-field" placeholder="Monthly Fee (INR)" value={formData.monthlyFee} onChange={(e) => setFormData({ ...formData, monthlyFee: e.target.value })} />

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-3 bg-slate-100 rounded-xl font-medium">Cancel</button>
                  <button type="submit" className="flex-1 btn-primary py-3">Save</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Students;
