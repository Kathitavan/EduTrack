import { useState, useEffect } from 'react';
import { getFees, getNotifications, markPaid, sendFeeReminder } from '../api';
import toast from 'react-hot-toast';
import { Send, CheckCircle, IndianRupee, Bell } from 'lucide-react';
import { motion } from 'framer-motion';

const Fees = () => {
  const [fees, setFees] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('Pending');

  useEffect(() => {
    fetchData();
    const handleStateChange = () => fetchData();
    window.addEventListener('edutrack-state-change', handleStateChange);
    return () => window.removeEventListener('edutrack-state-change', handleStateChange);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [feeRes, notificationRes] = await Promise.all([getFees(), getNotifications()]);
      setFees(feeRes.data);
      setNotifications(notificationRes.data.filter(note => note.type === 'fee').slice(0, 5));
    } catch (err) {
      toast.error('Failed to load fees');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPaid = async (fee) => {
    try {
      await markPaid({
        studentId: fee.student._id,
        month: fee.month,
        amount: fee.amount,
      });
      toast.success('Payment recorded');
      fetchData();
    } catch (err) {
      toast.error('Failed to record payment');
    }
  };

  const handleReminder = async (feeId) => {
    try {
      await sendFeeReminder(feeId);
      toast.success('Simulated WhatsApp reminder sent');
      fetchData();
    } catch (err) {
      toast.error('Failed to log reminder');
    }
  };

  const pendingCount = fees.filter(fee => fee.status === 'Pending' || fee.status === 'Overdue').length;
  const visibleFees = fees.filter(fee => fee.status === filter);

  if (loading) return <div className="h-64 flex items-center justify-center">Loading fees...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-800">Fee Management</h2>
        <div className="text-secondary-600 bg-secondary-50 px-3 py-1 rounded-full text-xs font-bold border border-secondary-100 flex items-center gap-1">
          <IndianRupee size={12} /> {pendingCount} Pending
        </div>
      </div>

      <div className="flex gap-2 p-1 bg-slate-100 rounded-xl overflow-x-auto">
        {['Pending', 'Overdue', 'Paid'].map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`flex-1 min-w-24 py-2 text-sm font-medium rounded-lg transition-all ${filter === status ? 'bg-white text-primary-600 shadow-sm' : 'text-slate-500'}`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {visibleFees.map(fee => (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={fee._id} className="card">
            <div className="flex justify-between items-start mb-3 gap-4">
              <div>
                <h4 className="font-bold text-slate-800">{fee.student?.name || 'Student'}</h4>
                <p className="text-xs text-slate-500">
                  INR {fee.amount} | {fee.month} | Due {new Date(fee.dueDate).toLocaleDateString()}
                </p>
              </div>
              <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${fee.status === 'Paid' ? 'bg-green-50 text-green-600' : fee.status === 'Overdue' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>
                {fee.status}
              </div>
            </div>

            {fee.status === 'Paid' ? (
              <div className="flex items-center justify-between text-secondary-600 text-sm font-medium">
                <span>Received on {fee.paidDate ? new Date(fee.paidDate).toLocaleDateString() : 'N/A'}</span>
                <CheckCircle size={22} />
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => handleMarkPaid(fee)}
                  className="flex-1 py-2 bg-secondary-600 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                >
                  <CheckCircle size={14} /> Mark Paid
                </button>
                <button
                  onClick={() => handleReminder(fee._id)}
                  className="px-3 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg"
                  title="Send simulated WhatsApp reminder"
                >
                  <Send size={14} />
                </button>
              </div>
            )}
          </motion.div>
        ))}
        {visibleFees.length === 0 && (
          <div className="text-center py-10 text-slate-400 text-sm lg:col-span-2">
            No {filter.toLowerCase()} fee records.
          </div>
        )}
      </div>

      <div>
        <h3 className="section-title mb-4 flex items-center gap-2 font-bold text-slate-700">
          <Bell size={18} /> Notification Log
        </h3>
        <div className="space-y-3">
          {notifications.map(note => (
            <div key={note._id} className="p-3 bg-white rounded-xl border border-slate-100">
              <p className="text-sm font-medium text-slate-800">{note.message}</p>
              <p className="text-[10px] text-slate-400 mt-1">{new Date(note.createdAt).toLocaleString()}</p>
            </div>
          ))}
          {notifications.length === 0 && (
            <div className="text-sm text-slate-400 p-4 bg-white rounded-xl border border-slate-100">
              Send a reminder to populate the simulated WhatsApp log.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Fees;
