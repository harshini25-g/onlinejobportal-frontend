import { createContext, useState, useContext } from 'react';
 
const NotificationContext = createContext();
 
export const useNotification = () => {
  return useContext(NotificationContext);
};
 
export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
 
  const addNotification = (message, type = 'info', duration = 5000) => {
    const id = Date.now() + Math.random();
    const notification = { id, message, type, duration };
    
    setNotifications(prev => [...prev, notification]);
    
    setTimeout(() => {
      removeNotification(id);
    }, duration);
  };
 
  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };
 
  const success = (message, duration) => {
    addNotification(message, 'success', duration);
  };
 
  const error = (message, duration) => {
    addNotification(message, 'error', duration);
  };
 
  const info = (message, duration) => {
    addNotification(message, 'info', duration);
  };
 
  const warning = (message, duration) => {
    addNotification(message, 'warning', duration);
  };
 
  const value = {
    notifications,
    success,
    error,
    info,
    warning,
    removeNotification
  };
 
  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};
