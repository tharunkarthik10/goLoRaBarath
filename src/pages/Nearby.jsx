import React, { useState } from 'react';
import { useNetwork } from '../context/NetworkContext';
import { RefreshCw, ArrowDownUp, Shield, Battery, Signal, Zap } from 'lucide-react';
import './Nearby.css';

const NodeCard = ({ node, onClick }) => {
  return (
    <div className="card node-card" onClick={() => onClick(node)} style={{ cursor: 'pointer' }}>
      <div className="node-avatar" style={{ backgroundColor: node.type === 'station' ? '#fee2e2' : '#ffedd5' }}>
        {node.type === 'station' ? (
          node.name.includes('Police') ? <span className="avatar-icon">👮</span> : <span className="avatar-icon">🚒</span>
        ) : (
          <span className="avatar-initial">{node.name.charAt(0)}</span>
        )}
      </div>
      
      <div className="node-info">
        <div className="flex-between">
          <h3 className="node-name">{node.name}</h3>
          <div className="node-status-badge">
            <span className="status-bars">
              <Signal size={14} color={node.status === 'Online' ? 'var(--success)' : 'var(--text-muted)'} />
            </span>
            <span className={`status-text ${node.status === 'Online' ? 'text-success' : 'text-muted'}`}>
              {node.status}
            </span>
          </div>
        </div>
        
        <p className="node-meta">
          {node.hops} {node.hops === 1 ? 'hop' : 'hops'} • {node.signal}
        </p>
        
        <div className="node-stats flex-row">
          <span className="stat-item text-success flex-row" style={{gap: '4px'}}>
            <Battery size={14} /> {node.battery}%
          </span>
          <span className="stat-item flex-row" style={{gap: '4px', color: '#f59e0b'}}>
            <Shield size={14} /> {node.pdr.toFixed(2)}
          </span>
        </div>
        
        {node.hops > 1 && (
          <p className="node-mesh-path">Reachable via mesh ({node.hops} hops)</p>
        )}
      </div>
    </div>
  );
};

const Nearby = ({ onNodeSelect }) => {
  const { nodes, simulateScan } = useNetwork();
  const [isScanning, setIsScanning] = useState(false);
  
  const handleScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      simulateScan();
      setIsScanning(false);
    }, 1000);
  };

  const people = nodes.filter(n => n.type === 'person');
  const stations = nodes.filter(n => n.type === 'station');

  return (
    <div className="page nearby-page">
      <div className="flex-between page-header">
        <div>
          <h1 className="page-title">Nearby</h1>
          <p className="page-subtitle">Discover nodes in mesh range</p>
        </div>
        <button className="btn-primary" onClick={handleScan}>
          <RefreshCw size={16} className={isScanning ? 'spin' : ''} />
          Scan
        </button>
      </div>
      
      <div className="filter-row">
        <button className="btn-outline">
          <ArrowDownUp size={14} />
          Strongest Link
        </button>
      </div>

      <div className="section">
        <h4 className="section-title">PEOPLE ({people.length})</h4>
        <div className="node-list">
          {people.map(node => <NodeCard key={node.id} node={node} onClick={onNodeSelect} />)}
        </div>
      </div>

      <div className="section" style={{marginTop: '24px'}}>
        <h4 className="section-title">EMERGENCY STATIONS ({stations.length})</h4>
        <div className="node-list">
          {stations.map(node => <NodeCard key={node.id} node={node} onClick={onNodeSelect} />)}
        </div>
      </div>
    </div>
  );
};

export default Nearby;
