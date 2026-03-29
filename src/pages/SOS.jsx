import React, { useState } from 'react';
import { AlertTriangle, RadioReceiver, Shield as ShieldAlert, Flame } from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import './SOS.css';

const SOS = () => {
  const { broadcastEmergency } = useNetwork();
  const [description, setDescription] = useState('');
  const [sent, setSent] = useState(false);

  const handleSend = (type) => {
    broadcastEmergency(type, description);
    setDescription('');
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <div className="page sos-page">
      <div className="sos-header flex-row">
        <div className="sos-icon-container">
          <AlertTriangle size={28} color="var(--danger)" />
        </div>
        <div>
          <h1 className="page-title" style={{marginBottom: 0}}>Emergency</h1>
          <p className="page-subtitle">Send priority alerts</p>
        </div>
      </div>
      
      <div className="card sos-input-card">
        <textarea 
          placeholder="Describe your emergency (optional)..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows="3"
        ></textarea>
      </div>

      <div className="section">
        <h4 className="section-title">SEND EMERGENCY ALERT</h4>
        
        {sent && <div className="success-banner">Emergency Alert Sent!</div>}
        
        <div className="action-buttons">
          <button className="sos-btn broadcast-btn" onClick={() => handleSend('BROADCAST')}>
            <div className="btn-icon">
              <RadioReceiver size={24} color="var(--danger)" />
              <span className="emoji">🚨</span>
            </div>
            <div className="btn-content">
              <h3>Broadcast to All</h3>
              <p>Send alert to every reachable node</p>
            </div>
          </button>

          <button className="sos-btn police-btn" onClick={() => handleSend('POLICE')}>
            <div className="btn-icon">
              <ShieldAlert size={24} color="#ea580c" />
              <span className="emoji">👮</span>
            </div>
            <div className="btn-content">
              <h3>Send to Police</h3>
              <p>Alert all police stations</p>
            </div>
          </button>

          <button className="sos-btn fire-btn" onClick={() => handleSend('FIRE')}>
            <div className="btn-icon">
              <Flame size={24} color="#ea580c" />
              <span className="emoji">🚒</span>
            </div>
            <div className="btn-content">
              <h3>Send to Fire</h3>
              <p>Alert fire & rescue stations</p>
            </div>
          </button>
        </div>
      </div>

      <p className="sos-footer">
        Emergency messages have highest priority and skip acknowledgement requirements.
      </p>
    </div>
  );
};

export default SOS;
