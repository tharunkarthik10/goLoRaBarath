import React from 'react';
import { useNetwork } from '../context/NetworkContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { BarChart, RadioReceiver, ArrowDownUp, TrendingUp, Activity } from 'lucide-react';
import './Analytics.css';

const Analytics = () => {
  const { metrics } = useNetwork();

  return (
    <div className="page analytics-page">
      <div className="page-header flex-row" style={{alignItems: 'center'}}>
        <BarChart size={24} style={{marginRight: '8px', color: 'var(--primary)'}} />
        <div>
          <h1 className="page-title" style={{marginBottom: 0}}>Analytics</h1>
          <p className="page-subtitle">Mesh network performance metrics</p>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="card metric-card">
          <div className="metric-header flex-row">
            <RadioReceiver size={14} color="var(--primary)" />
            <span>Total Messages</span>
          </div>
          <div className="metric-value text-primary">{metrics.totalMessages}</div>
        </div>

        <div className="card metric-card">
          <div className="metric-header flex-row">
            <ArrowDownUp size={14} color="#f59e0b" />
            <span>Total Hops</span>
          </div>
          <div className="metric-value text-warning">{metrics.totalHops}</div>
        </div>

        <div className="card metric-card">
          <div className="metric-header flex-row">
            <TrendingUp size={14} color="var(--text-main)" />
            <span>Avg Hops/Msg</span>
          </div>
          <div className="metric-value">{metrics.avgHopsPerMsg}</div>
        </div>

        <div className="card metric-card">
          <div className="metric-header flex-row">
            <Activity size={14} color="var(--success)" />
            <span>Avg PDR</span>
          </div>
          <div className="metric-value text-success">{metrics.avgPdr.toFixed(1)} <span style={{fontSize: '14px'}}>%</span></div>
        </div>
      </div>

      <div className="card chart-card">
        <h4 className="chart-title">Packet Delivery Ratio (%)</h4>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={metrics.pdrHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={true} horizontal={true} stroke="#e5e7eb" />
              <XAxis dataKey="time" tick={{fontSize: 10}} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{fontSize: 10}} tickLine={false} axisLine={false} />
              <Area type="monotone" dataKey="value" stroke="var(--success)" fill="var(--success-bg)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card chart-card" style={{marginTop: '16px'}}>
        <h4 className="chart-title">End-to-End Delay (ms)</h4>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={metrics.delayHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={true} horizontal={true} stroke="#e5e7eb" />
              <XAxis dataKey="time" tick={{fontSize: 10}} tickLine={false} axisLine={false} />
              <YAxis tick={{fontSize: 10}} tickLine={false} axisLine={false} />
              <Area type="monotone" dataKey="value" stroke="var(--primary)" fill="var(--primary-light)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
