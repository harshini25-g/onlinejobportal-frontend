import { useNotification } from '../../context/NotificationContext';
 
const Notification = () => {
  const { notifications, removeNotification } = useNotification();
 
  const getNotificationStyles = (type) => {
    const baseStyles = "alert d-flex align-items-center show shadow-lg mb-3";
    
    switch (type) {
      case 'success':
        return `${baseStyles} alert-success`;
      case 'error':
        return `${baseStyles} alert-danger`;
      case 'warning':
        return `${baseStyles} alert-warning`;
      case 'info':
        return `${baseStyles} alert-info`;
      default:
        return `${baseStyles} alert-primary`;
    }
  };
 
  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return 'fas fa-check-circle';
      case 'error':
        return 'fas fa-exclamation-circle';
      case 'warning':
        return 'fas fa-exclamation-triangle';
      case 'info':
        return 'fas fa-info-circle';
      default:
        return 'fas fa-bell';
    }
  };
 
  if (notifications.length === 0) return null;
 
  return (
    <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 9999, width: '350px' }}>
      {notifications.map(notification => (
        <div
          key={notification.id}
          className={getNotificationStyles(notification.type)}
          role="alert"
          style={{ cursor: 'pointer' }}
          onClick={() => removeNotification(notification.id)}
        >
          <i className={`${getIcon(notification.type)} me-2`}></i>
          <div className="flex-grow-1">
            {notification.message}
          </div>
          <button
            type="button"
            className="btn-close ms-2"
            onClick={(e) => {
              e.stopPropagation();
              removeNotification(notification.id);
            }}
          ></button>
        </div>
      ))}
    </div>
  );
};
 
export default Notification;