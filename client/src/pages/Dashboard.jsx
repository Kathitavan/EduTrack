import { useState, useEffect } from 'react';
import { getStudents, getAttendanceByDate, getFees, getExams, getNotifications } from '../api';
import {
  Users,
  CalendarCheck,
  CreditCard,
  GraduationCap,
  TrendingUp,
  AlertCircle,
  Bell,
} from 'lucide-react';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const [stats, setStats] = useState({
    students: 0,
    attendanceToday: { present: 0, total: 0 },
    monthlyAttendance: 0,
    pendingFees: 0,
    upcomingExams: 0,
  });
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const date = new Date();
        const today = date.toISOString().split('T')[0];
        const [students, attendance, fees, exams, notes] = await Promise.all([
          getStudents(),
          getAttendanceByDate(today),
          getFees(),
          getExams(),
          getNotifications(),
        ]);

        const monthPrefix = today.slice(0, 7);
        const daysElapsed = date.getDate();
        const monthlyRecords = [];
        for (let day = 1; day <= daysElapsed; day += 1) {
          const dayDate = `${monthPrefix}-${String(day).padStart(2, '0')}`;
          const dayAttendance = await getAttendanceByDate(dayDate);
          monthlyRecords.push(...dayAttendance.data);
        }

        const monthPresent = monthlyRecords.filter(item => item.status === 'Present' || item.status === 'Late').length;
        const pendingFees = fees.data.filter(fee => fee.status === 'Pending' || fee.status === 'Overdue').length;
        const upcomingExams = exams.data.filter(exam => new Date(exam.date) > new Date()).length;

        setStats({
          students: students.data.length,
          attendanceToday: {
            present: attendance.data.filter(item => item.status === 'Present' || item.status === 'Late').length,
            total: students.data.length,
          },
          monthlyAttendance: monthlyRecords.length ? Math.round((monthPresent / monthlyRecords.length) * 100) : 0,
          pendingFees,
          upcomingExams,
        });
        setNotifications(notes.data.slice(0, 4));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    const handleStateChange = () => fetchStats();
    window.addEventListener('edutrack-state-change', handleStateChange);
    return () => window.removeEventListener('edutrack-state-change', handleStateChange);
  }, []);

  const cards = [
    {
      title: 'Total Students',
      value: stats.students,
      icon: Users,
      color: 'bg-blue-50 text-blue-600',
      detail: 'Registered active pupils',
    },
    {
      title: 'Month Attendance',
      value: `${stats.monthlyAttendance}%`,
      icon: CalendarCheck,
      color: 'bg-green-50 text-green-600',
      detail: `${stats.attendanceToday.present}/${stats.attendanceToday.total} present today`,
    },
    {
      title: 'Fees Pending',
      value: stats.pendingFees,
      icon: CreditCard,
      color: 'bg-red-50 text-red-600',
      detail: 'Pending or overdue',
    },
    {
      title: 'Upcoming Exams',
      value: stats.upcomingExams,
      icon: GraduationCap,
      color: 'bg-purple-50 text-purple-600',
      detail: 'Scheduled ahead',
    },
  ];

  if (loading) return <div className="h-64 flex items-center justify-center">Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Hi, Teacher</h2>
          <p className="text-slate-500">Here's what's happening today</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card, idx) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="card flex flex-col justify-between min-h-36"
          >
            <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center mb-3`}>
              <card.icon size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{card.value}</p>
              <p className="text-xs text-slate-500 font-medium">{card.title}</p>
              <p className="text-[10px] text-slate-400 mt-1">{card.detail}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="card bg-primary-600 text-white relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <TrendingUp size={18} /> Performance Tip
          </h3>
          <p className="text-primary-100 text-sm mt-2">
            Attendance and fee follow-ups are fully simulated in this browser demo.
          </p>
        </div>
        <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
      </div>

      <div>
        <h3 className="section-title mb-4 flex items-center gap-2 font-bold text-slate-700">
          <AlertCircle size={18} /> Notification Log
        </h3>
        <div className="space-y-3">
          {notifications.map((notification) => (
            <div key={notification._id} className="flex gap-3 items-start p-3 bg-white rounded-xl border border-slate-100">
              <div className="w-8 h-8 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                <Bell size={16} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-800">{notification.message}</p>
                <p className="text-[10px] text-slate-400">{new Date(notification.createdAt).toLocaleString()}</p>
              </div>
            </div>
          ))}
          {notifications.length === 0 && (
            <div className="text-sm text-slate-400 p-4 bg-white rounded-xl border border-slate-100">
              No simulated notifications yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
