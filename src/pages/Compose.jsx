import React, { useState, useEffect, useRef } from 'react';
import { useNetwork } from '../context/NetworkContext';
import { Send, User, Clock, CheckCircle2 } from 'lucide-react';
import './Compose.css';

const Compose = ({ selectedNode }) => {
  const { nodes, messages, sendDirectMessage, isSimulation } = useNetwork();
  const [recipientId, setRecipientId] = useState(selectedNode ? selectedNode.id : (nodes.length > 0 ? nodes[0].id : ''));
  const [text, setText] = useState('');
  const chatEndRef = useRef(null);

  const recipient = nodes.find(n => n.id === Number(recipientId));
  
  // Filter messages for the selected node and sort chronologically
  const chatHistory = messages
    .filter(m => m.nodeId === Number(recipientId))
    .sort((a, b) => a.id - b.id);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !recipientId) return;
    
    sendDirectMessage(text, Number(recipientId));
    setText('');
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory.length]);

  return (
    <div className="page compose-page">
      <div className="page-header">
        <h1 className="page-title">Direct Message</h1>
        <p className="page-subtitle">Secure end-to-end routing</p>
      </div>

      <div className="compose-container">
        <div className="recipient-selector card" style={{marginBottom: 0}}>
          <label className="input-label">Chatting With:</label>
          {nodes.length > 0 ? (
            <select 
              className="select-input" 
              value={recipientId} 
              onChange={(e) => setRecipientId(e.target.value)}
            >
              {nodes.map(node => (
                <option key={node.id} value={node.id}>
                  {node.name} ({node.hops} hop{node.hops !== 1 && 's'})
                </option>
              ))}
            </select>
          ) : (
            <div className="empty-state">
              <User size={16} />
              <span>{isSimulation ? 'No nodes available' : 'Scanning for real-time nodes...'}</span>
            </div>
          )}
        </div>

        {recipient ? (
          <div className="chat-window card">
            <div className="chat-history">
              {chatHistory.length === 0 ? (
                <div className="chat-empty">No messages yet. Send a message to start communicating.</div>
              ) : (
                chatHistory.map((msg) => (
                  <div key={msg.id} className={`chat-bubble-wrapper ${msg.direction === 'in' ? 'incoming' : 'outgoing'}`}>
                    <div className="chat-bubble">
                      <p>{msg.text}</p>
                      <div className="chat-meta">
                        <span>{msg.time}</span>
                        {msg.direction === 'out' && (
                          <span className="status-icon">
                            {msg.status === 'Queued' ? <Clock size={10} /> : <CheckCircle2 size={10} />}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
              <div ref={chatEndRef} />
            </div>

            <form className="chat-input-row" onSubmit={handleSend}>
              <input
                className="chat-input"
                placeholder="Type your message..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={!recipient}
              />
              <button 
                type="submit" 
                className="btn-primary icon-only-btn" 
                disabled={!text.trim() || !recipient}
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default Compose;
