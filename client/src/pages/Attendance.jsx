import { useState, useEffect } from 'react';
import { getStudents, markAttendance, getAttendanceByDate } from '../api';
import toast from 'react-hot-toast';
import { Check, X, Clock, ChevronLeft, ChevronRight } from 'lucide-react';

const Attendance = () => {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
    const handleStateChange = () => fetchData();
    window.addEventListener('edutrack-state-change', handleStateChange);
    return () => window.removeEventListener('edutrack-state-change', handleStateChange);
  }, [date]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentRes, attendanceRes] = await Promise.all([
        getStudents(),
        getAttendanceByDate(date),
      ]);
      setStudents(studentRes.data);

      const attMap = {};
      attendanceRes.data.forEach(item => {
        attMap[item.student?._id || item.student] = item.status;
      });
      setAttendance(attMap);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleMark = async (student, status) => {
    try {
      setAttendance(prev => ({ ...prev, [student._id]: status }));
      await markAttendance({
        studentId: student._id,
        date,
        status,
      });

      if (status === 'Absent') {
        toast.success(`WhatsApp alert logged for ${student.parentName}`);
      } else {
        toast.success(`${student.name} marked ${status.toLowerCase()}`);
      }
    } catch (err) {
      toast.error('Failed to update attendance');
    }
  };

  const changeDate = (days) => {
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + days);
    setDate(nextDate.toISOString().split('T')[0]);
  };

  const presentCount = Object.values(attendance).filter(status => status === 'Present' || status === 'Late').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Attendance</h2>
          <p className="text-xs text-slate-500">{presentCount}/{students.length} present or late</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-slate-100 shadow-sm">
          <button onClick={() => changeDate(-1)} className="p-1 text-slate-400" title="Previous day">
            <ChevronLeft size={20} />
          </button>
          <input
            type="date"
            className="text-sm font-semibold bg-transparent outline-none w-32"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
          <button onClick={() => changeDate(1)} className="p-1 text-slate-400" title="Next day">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {loading ? <div className="text-center py-10 lg:col-span-2">Loading students...</div> : students.map(student => (
          <div key={student._id} className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="font-semibold text-slate-800">{student.name}</h4>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider">{student.classGrade}</p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => handleMark(student, 'Present')}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${attendance[student._id] === 'Present' ? 'bg-green-500 text-white shadow-lg shadow-green-100' : 'bg-slate-100 text-slate-400'}`}
                title="Mark present"
              >
                <Check size={18} />
              </button>
              <button
                onClick={() => handleMark(student, 'Absent')}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${attendance[student._id] === 'Absent' ? 'bg-red-500 text-white shadow-lg shadow-red-100' : 'bg-slate-100 text-slate-400'}`}
                title="Mark absent"
              >
                <X size={18} />
              </button>
              <button
                onClick={() => handleMark(student, 'Late')}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${attendance[student._id] === 'Late' ? 'bg-amber-500 text-white shadow-lg shadow-amber-100' : 'bg-slate-100 text-slate-400'}`}
                title="Mark late"
              >
                <Clock size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Attendance;
