import React, { createContext, useContext, useState, useEffect } from 'react';

const NetworkContext = createContext(null);

const MOCK_NODES = [
  { id: 1, name: 'Rahul', type: 'person', hops: 1, signal: 'Strong signal', battery: 72, pdr: 0.93, status: 'Online' },
  { id: 2, name: 'Rescue Volunteer', type: 'person', hops: 2, signal: 'Medium signal', battery: 43, pdr: 0.81, status: 'Online' },
  { id: 3, name: 'Priya', type: 'person', hops: 1, signal: 'Medium signal', battery: 31, pdr: 0.60, status: 'Offline' },
  { id: 4, name: 'Field Medic', type: 'person', hops: 3, signal: 'Weak signal', battery: 59, pdr: 0.75, status: 'Online' },
  { id: 5, name: 'Police Station Central', type: 'station', hops: 3, signal: 'Weak signal', battery: 100, pdr: 0.92, status: 'Online' },
  { id: 6, name: 'District Police Office', type: 'station', hops: 4, signal: 'Weak signal', battery: 100, pdr: 0.88, status: 'Online' },
  { id: 7, name: 'Fire & Rescue HQ', type: 'station', hops: 4, signal: 'Weak signal', battery: 100, pdr: 0.85, status: 'Online' },
  { id: 8, name: 'Emergency Fire Station', type: 'station', hops: 5, signal: 'Weak signal', battery: 100, pdr: 0.78, status: 'Online' }
];

const MOCK_MESSAGES = [
  { id: 1, text: 'Are you safe? We are moving to the high ground.', time: 'Mar 3, 14:10:00', location: 'Unknown', status: 'Delivered', priority: 'Normal', direction: 'in', nodeId: 1, hops: 1 },
  { id: 2, text: 'Need food and water urgently', time: 'Mar 3, 14:18:38', location: '10.927481, 76.924637', status: 'Queued', priority: 'SOS', direction: 'out', hops: 0 },
  { id: 3, text: 'hi', time: 'Jan 12, 17:54:31', location: '11.024096, 76.958105', status: 'Queued', priority: 'Normal', direction: 'out', nodeId: 2, hops: 0 }
];

const MOCK_METRICS = {
  totalMessages: 67, totalHops: 106, avgHopsPerMsg: 1.6, avgPdr: 85.1,
  pdrHistory: [{time: '13:25', value: 78}, {time: '13:30', value: 79}, {time: '13:35', value: 73}, {time: '13:40', value: 75}, {time: '13:45', value: 83}, {time: '13:50', value: 87}, {time: '13:55', value: 96}, {time: '14:00', value: 97}, {time: '14:05', value: 92}, {time: '14:10', value: 93}, {time: '14:15', value: 87}, {time: '14:20', value: 83}],
  delayHistory: [{time: '13:25', value: 2550}, {time: '13:30', value: 1200}, {time: '13:35', value: 800}, {time: '13:40', value: 850}, {time: '13:45', value: 3000}, {time: '13:50', value: 1500}, {time: '13:55', value: 600}, {time: '14:00', value: 1100}, {time: '14:05', value: 3100}, {time: '14:10', value: 900}, {time: '14:15', value: 800}, {time: '14:20', value: 850}]
};

const EMPTY_METRICS = {
  totalMessages: 0, totalHops: 0, avgHopsPerMsg: 0, avgPdr: 0,
  pdrHistory: [], delayHistory: []
};

export const NetworkProvider = ({ children }) => {
  const [isSimulation, setIsSimulation] = useState(true);
  const [bridgeConnected, setBridgeConnected] = useState(true);
  
  const [nodes, setNodes] = useState(MOCK_NODES);
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const [metrics, setMetrics] = useState(MOCK_METRICS);

  // When simulation mode toggles, swap data
  useEffect(() => {
    if (isSimulation) {
      setBridgeConnected(true);
      setNodes([...MOCK_NODES]);
      setMessages([...MOCK_MESSAGES]);
      setMetrics({...MOCK_METRICS});
    } else {
      setBridgeConnected(false); // Hardware not connected initially in live mode
      setNodes([]);
      setMessages([]);
      setMetrics({...EMPTY_METRICS});
      // In a real app, you would initiate Bluetooth scan here
    }
  }, [isSimulation]);

  // Simulator loop to occasionally dispatch messages
  useEffect(() => {
    if (!isSimulation) return;
    
    const interval = setInterval(() => {
      setMessages(prev => prev.map(msg => {
        if (msg.status === 'Queued') {
          // 30% chance to send a queued message each tick if bridge connected
          if (bridgeConnected && Math.random() > 0.7) {
            return { ...msg, status: 'Sent', sentTime: new Date().toLocaleTimeString() };
          }
        }
        return msg;
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, [bridgeConnected, isSimulation]);

  const broadcastEmergency = (type, addText = '') => {
    const newMessage = {
      id: Date.now(),
      text: `[EMERGENCY: ${type}] ${addText}`,
      time: new Date().toLocaleTimeString([], { hour12: false }),
      location: '10.927481, 76.924637',
      status: 'Queued',
      priority: 'SOS',
      hops: 0
    };
    setMessages(prev => [newMessage, ...prev]);
    
    if (isSimulation) {
      setMetrics(prev => ({
        ...prev,
        totalMessages: prev.totalMessages + 1,
        totalHops: prev.totalHops + Math.floor(Math.random() * 5) + 1
      }));
    }
  };

  const sendDirectMessage = (text, nodeId) => {
    const targetNode = nodes.find(n => n.id === nodeId);
    const newMessage = {
      id: Date.now(),
      text: text,
      time: new Date().toLocaleTimeString([], { hour12: false }),
      location: '10.927481, 76.924637',
      status: 'Queued',
      priority: 'Normal',
      direction: 'out',
      nodeId: nodeId,
      hops: 0
    };
    
    setMessages(prev => [newMessage, ...prev]);
    
    if (isSimulation) {
      setMetrics(prev => ({
        ...prev,
        totalMessages: prev.totalMessages + 1,
        totalHops: prev.totalHops + (targetNode ? targetNode.hops : 1)
      }));
    }
  };

  const simulateScan = () => {
    if (!isSimulation) return;
    setNodes(prev => [...prev].sort(() => Math.random() - 0.5));
  };

  return (
    <NetworkContext.Provider value={{
      isSimulation,
      setIsSimulation,
      bridgeConnected,
      setBridgeConnected,
      nodes,
      messages,
      metrics,
      broadcastEmergency,
      sendDirectMessage,
      simulateScan
    }}>
      {children}
    </NetworkContext.Provider>
  );
};

export const useNetwork = () => useContext(NetworkContext);
