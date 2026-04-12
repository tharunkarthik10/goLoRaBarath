import React, { useState } from 'react';
import { NetworkProvider, useNetwork } from './context/NetworkContext';
import { MessageSquare, Target, AlertTriangle, Clock, BarChart2, LayoutGrid, Wifi } from 'lucide-react';
import './App.css';

// Import Pages
import Nearby from './pages/Nearby';
import History from './pages/History';
import SOS from './pages/SOS';
import Analytics from './pages/Analytics';
import Compose from './pages/Compose';

const Header = () => {
  const { bridgeConnected, isSimulation, setIsSimulation } = useNetwork();
  
  return (
    <header className="app-header">
      <div className="flex-row">
        <img src="/alai-logo.png" alt="ALAI Logo" style={{ height: '36px', width: 'auto', objectFit: 'contain' }} />
        <div>
          <h1 className="app-title" style={{ color: '#e02424', letterSpacing: '1px', fontSize: '16px', margin: 0, lineHeight: 1.2 }}>ALAI</h1>
          <p className="app-subtitle" style={{ fontSize: '8px', textTransform: 'uppercase', letterSpacing: '0.5px', lineHeight: 1.1, color: '#777', margin: 0 }}>
            Your safety is<br/>now our<br/>responsibility
          </p>
        </div>
      </div>
      
      <div className="flex-row" style={{gap: '12px'}}>
        <div 
          className="simulation-toggle flex-center" 
          onClick={() => setIsSimulation(!isSimulation)} 
          style={{
            backgroundColor: isSimulation ? 'var(--primary-light)' : '#f1f5f9',
            color: isSimulation ? 'var(--primary)' : 'var(--text-muted)',
            padding: '6px 10px', 
            borderRadius: '12px', 
            fontSize: '10px', 
            fontWeight: 'bold', 
            cursor: 'pointer',
            border: isSimulation ? '1px solid var(--primary)' : '1px solid transparent'
          }}
        >
          {isSimulation ? 'Sim: ON' : 'Live Data'}
        </div>
        
        <div className={`bridge-status ${bridgeConnected ? 'connected' : 'disconnected'}`}>
          <div className={`status-dot ${bridgeConnected ? 'online' : 'offline'}`}></div>
          <Wifi size={14} className="bridge-icon"/>
          <span className="bridge-text">Bridge<br/>Connected</span>
        </div>
      </div>
    </header>
  );
};

const BottomNav = ({ currentTab, setCurrentTab }) => {
  const tabs = [
    { id: 'compose', label: 'Compose', icon: <MessageSquare size={22} /> },
    { id: 'nearby', label: 'Nearby', icon: <Target size={22} /> },
    { id: 'sos', label: 'SOS', icon: <AlertTriangle size={22} className={currentTab === 'sos' ? 'text-danger' : ''} /> },
    { id: 'history', label: 'History', icon: <Clock size={22} /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart2 size={22} /> },
    { id: 'status', label: 'Status', icon: <LayoutGrid size={22} /> },
  ];

  return (
    <nav className="bottom-nav">
      {tabs.map(tab => (
        <div 
          key={tab.id}
          className={`nav-item ${currentTab === tab.id ? 'active' : ''} ${tab.id === 'sos' && currentTab === 'sos' ? 'sos-active' : ''}`}
          onClick={() => setCurrentTab(tab.id)}
        >
          {tab.icon}
          <span className="nav-label">{tab.label}</span>
        </div>
      ))}
    </nav>
  );
};

const Placeholder = ({ title }) => (
  <div className="card flex-center" style={{ height: '60vh', flexDirection: 'column', textAlign: 'center' }}>
    <h2 style={{color: 'var(--text-muted)'}}>{title}</h2>
    <p>This screen is under development for demonstration.</p>
  </div>
);

const AppContent = () => {
  const [currentTab, setCurrentTab] = useState('nearby');
  const [selectedNode, setSelectedNode] = useState(null);

  const handleNodeSelect = (node) => {
    setSelectedNode(node);
    setCurrentTab('compose');
  };

  const renderScreen = () => {
    switch(currentTab) {
      case 'nearby': return <Nearby onNodeSelect={handleNodeSelect} />;
      case 'history': return <History />;
      case 'sos': return <SOS />;
      case 'analytics': return <Analytics />;
      case 'compose': return <Compose selectedNode={selectedNode} />;
      case 'status': return <Placeholder title="Node Status" />;
      default: return <Nearby onNodeSelect={handleNodeSelect} />;
    }
  };

  return (
    <>
      <Header />
      <main className="app-content">
        {renderScreen()}
      </main>
      <BottomNav currentTab={currentTab} setCurrentTab={setCurrentTab} />
    </>
  );
};

function App() {
  return (
    <NetworkProvider>
      <AppContent />
    </NetworkProvider>
  );
}

export default App;
