import React from 'react';
import { Trash2, MapPin, Clock, Send, Clock3, AlertCircle } from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import './History.css';

const MessageCard = ({ message }) => {
  const getStatusColor = () => {
    switch(message.status) {
      case 'Queued': return 'var(--warning)';
      case 'Sent': 
      case 'Delivered': return 'var(--success)';
      case 'Failed': return 'var(--danger)';
      default: return 'var(--text-muted)';
    }
  };

  const getStatusBg = () => {
    switch(message.status) {
      case 'Queued': return '#fffbeb';
      case 'Sent':
      case 'Delivered': return '#f0fdf4';
      case 'Failed': return '#fef2f2';
      default: return 'var(--card-bg)';
    }
  };

  return (
    <div className="card message-card" style={{ backgroundColor: getStatusBg(), borderColor: 'transparent' }}>
      <div className="flex-row message-header">
        <div className="status-indicator" style={{ backgroundColor: getStatusColor() }}></div>
        <p className="message-text">{message.text}</p>
      </div>

      <div className="flex-between message-meta-row" style={{marginBottom: '12px'}}>
        <div className="meta-item flex-row">
          <MapPin size={12} /> {message.location}
        </div>
        <div className="meta-item flex-row">
          <Clock size={12} /> {message.time}
        </div>
      </div>

      <div className="flex-between message-status-footer">
        <div className="meta-status flex-row" style={{color: getStatusColor()}}>
          {message.status === 'Queued' && <Clock3 size={14} />}
          {(message.status === 'Sent' || message.status === 'Delivered') && <Send size={14} />}
          {message.status === 'Failed' && <AlertCircle size={14} />}
          {message.status} {message.hops}
        </div>
        
        <div className="meta-action flex-row" style={{color: getStatusColor()}}>
          <Send size={14} /> 
          {message.status === 'Queued' ? 'Waiting for connection' : (message.status === 'Sent' || message.status === 'Delivered') ? `Delivered at ${message.sentTime || message.time.split(', ')[1] || 'now'}` : 'Delivery failed'}
        </div>
      </div>
    </div>
  );
};

const History = () => {
  const { messages } = useNetwork();
  
  const total = messages.length;
  const sent = messages.filter(m => m.status === 'Sent' || m.status === 'Delivered').length;
  const queued = messages.filter(m => m.status === 'Queued').length;
  const failed = messages.filter(m => m.status === 'Failed').length;

  return (
    <div className="page history-page">
      <div className="flex-between page-header">
        <div>
          <h1 className="page-title">Message History</h1>
        </div>
        <button className="icon-btn">
          <Trash2 size={20} />
        </button>
      </div>
      
      <div className="stats-row flex-between">
        <span className="stat-text">Total: <strong>{total}</strong></span>
        <span className="stat-text" style={{color: 'var(--success)'}}>Sent: <strong>{sent}</strong></span>
        <span className="stat-text" style={{color: 'var(--warning)'}}>Queued: <strong>{queued}</strong></span>
        <span className="stat-text" style={{color: 'var(--danger)'}}>Failed: <strong>{failed}</strong></span>
      </div>

      <div className="message-list">
        {messages.map(msg => <MessageCard key={msg.id} message={msg} />)}
      </div>
    </div>
  );
};

export default History;
