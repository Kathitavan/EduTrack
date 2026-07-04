import { useState, useEffect } from 'react';
import { getAnnouncements, createAnnouncement } from '../api';
import toast from 'react-hot-toast';
import { Megaphone, Send, History, Bell } from 'lucide-react';
import { motion } from 'framer-motion';

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [formData, setFormData] = useState({ title: '', message: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const res = await getAnnouncements();
      setAnnouncements(res.data);
    } catch (err) {
      toast.error('Failed to load history');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createAnnouncement(formData);
      toast.success('Announcement broadcasted to all parents!');
      setFormData({ title: '', message: '' });
      fetchAnnouncements();
    } catch (err) {
      toast.error('Failed to send broadcast');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Megaphone className="text-primary-600" size={24} />
        <h2 className="text-xl font-bold text-slate-800">Broadcast Notice</h2>
      </div>

      <div className="card border-primary-100 bg-primary-50/30">
        <form onSubmit={handleSubmit} className="space-y-4">
          <input 
            required 
            className="input-field" 
            placeholder="Notice Title" 
            value={formData.title} 
            onChange={(e) => setFormData({ ...formData, title: e.target.value })} 
          />
          <textarea 
            required 
            rows="4" 
            className="input-field resize-none" 
            placeholder="Type your message to all parents here..." 
            value={formData.message} 
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          />
          <button 
            type="submit" 
            disabled={loading}
            className="w-full btn-primary py-4 flex items-center justify-center gap-2 shadow-lg shadow-primary-200"
          >
            {loading ? 'Sending...' : <><Send size={18} /> Broadcast via WhatsApp</>}
          </button>
        </form>
      </div>

      <div>
        <h3 className="section-title mb-4 flex items-center gap-2 font-bold text-slate-700">
          <History size={18} /> Sent History
        </h3>
        <div className="space-y-4">
          {announcements.map(ann => (
            <div key={ann._id} className="card bg-white">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                  <Bell size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-800">{ann.title}</h4>
                  <p className="text-sm text-slate-600 mt-1">{ann.message}</p>
                  <p className="text-[10px] text-slate-400 mt-2 uppercase font-medium">Sent on {new Date(ann.createdAt).toLocaleString()}</p>
                </div>
              </div>
            </div>
          ))}
          {announcements.length === 0 && (
            <p className="text-center py-10 text-slate-400 text-sm italic">No announcements sent yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Announcements;
