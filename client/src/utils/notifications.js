import toast from 'react-hot-toast';

export const showSimulatedNotification = (message) => {
  toast(message, {
    icon: 'OK',
    style: {
      borderRadius: '12px',
      background: '#fef3c7',
      color: '#92400e',
      fontSize: '13px',
      fontWeight: '600',
    },
  });
};
