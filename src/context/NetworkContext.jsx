import React, { createContext, useContext, useState, useEffect } from 'react';
import { io } from "socket.io-client";

const NetworkContext = createContext(null);
const socket = io("http://localhost:5001");

// ---------------- MOCK DATA ----------------
const MOCK_NODES = [
  { id: 1, name: 'Rahul', type: 'person', hops: 1, signal: 'Strong signal', battery: 72, pdr: 0.93, status: 'Online' },
  { id: 2, name: 'Rescue Volunteer', type: 'person', hops: 2, signal: 'Medium signal', battery: 43, pdr: 0.81, status: 'Online' },
];

const MOCK_MESSAGES = [
  { id: 1, text: 'Are you safe?', time: '14:10:00', status: 'Delivered', direction: 'in', nodeId: 1 },
];

const MOCK_METRICS = { totalMessages: 67, totalHops: 106, avgHopsPerMsg: 1.6, avgPdr: 85.1 };
const EMPTY_METRICS = { totalMessages: 0, totalHops: 0, avgHopsPerMsg: 0, avgPdr: 0 };

// ---------------- PROVIDER ----------------
export const NetworkProvider = ({ children }) => {

  const [isSimulation, setIsSimulation] = useState(true);
  const [bridgeConnected, setBridgeConnected] = useState(true);

  const [nodes, setNodes] = useState(MOCK_NODES);
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const [metrics, setMetrics] = useState(MOCK_METRICS);

  // ---------------- MODE SWITCH ----------------
  useEffect(() => {
    if (isSimulation) {
      setBridgeConnected(true);
      setNodes([...MOCK_NODES]);
      setMessages([...MOCK_MESSAGES]);
      setMetrics({ ...MOCK_METRICS });
    } else {
      setBridgeConnected(true);
      setNodes([]);
      setMessages([]);
      setMetrics({ ...EMPTY_METRICS });
    }
  }, [isSimulation]);

  // ---------------- 🔥 LORA LISTENER (FIXED PROPERLY) ----------------
  useEffect(() => {
    if (isSimulation) return;

    socket.on("message", ({ nodeId, text }) => {
      console.log("📡 Incoming:", nodeId, text);

      let mappedId;

      setNodes(prevNodes => {
        const existing = prevNodes.find(n => n.loraId === nodeId);

        if (!existing) {
          mappedId = Date.now();

          const newNode = {
            id: mappedId,
            loraId: nodeId,
            name: `Node ${nodeId.slice(-4)}`,
            type: 'person',
            hops: 1,
            signal: 'Live',
            battery: 100,
            pdr: 1,
            status: 'Online'
          };

          return [newNode, ...prevNodes];
        } else {
          mappedId = existing.id;
          return prevNodes;
        }
      });

      // 🔥 FIX: ensure correct mapping even on first message
      setMessages(prev => [
        {
          id: Date.now(),
          text,
          time: new Date().toLocaleTimeString(),
          location: 'Live',
          status: 'Delivered',
          priority: 'Normal',
          direction: 'in',
          nodeId: mappedId, // ALWAYS valid now
          hops: 1
        },
        ...prev
      ]);
    });

    return () => socket.off("message");

  }, [isSimulation]);

  // ---------------- SEND MESSAGE ----------------
  const sendDirectMessage = (text, nodeId) => {
    const targetNode = nodes.find(n => n.id === nodeId);
    if (!targetNode) return;

    // 🔥 Send to LoRa backend
    if (!isSimulation && targetNode.loraId) {
      socket.emit("sendMessage", {
        text,
        nodeId: targetNode.loraId
      });
    }

    // 🔥 Add to UI chat immediately
    const newMessage = {
      id: Date.now(),
      text,
      time: new Date().toLocaleTimeString(),
      location: 'Live',
      status: 'Sent',
      priority: 'Normal',
      direction: 'out',
      nodeId, // critical for correct chat box
      hops: 0
    };

    setMessages(prev => [newMessage, ...prev]);
  };

  // ---------------- EMERGENCY ----------------
  const broadcastEmergency = (type, addText = '') => {
    const newMessage = {
      id: Date.now(),
      text: `[EMERGENCY: ${type}] ${addText}`,
      time: new Date().toLocaleTimeString(),
      status: 'Queued',
      priority: 'SOS',
      hops: 0
    };

    setMessages(prev => [newMessage, ...prev]);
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