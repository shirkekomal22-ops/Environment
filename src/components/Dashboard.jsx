import React from 'react';
import { 
  TrendingDown, 
  Award, 
  Leaf, 
  Zap, 
  Car, 
  Utensils, 
  Home, 
  Trash2, 
  ChevronRight 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  Legend, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid 
} from 'recharts';

export default function Dashboard({ profile, recentLogs, recommendations, setActiveTab }) {
  if (!profile) return null;

  // Breakdown chart data
  const breakdownData = Object.keys(profile.breakdown).map(key => ({
    name: key,
    value: profile.breakdown[key]
  }));

  const COLORS = ['#34C759', '#FF9F0A', '#0A84FF', '#FF453A'];

  // History chart data (Mock aggregate of logs or actual log data)
  // Let's create a beautiful set of historical emissions reduction bars
  const historyData = [
    { day: 'Mon', saved: 2.1, spent: 8.5 },
    { day: 'Tue', saved: 4.8, spent: 6.2 },
    { day: 'Wed', saved: 3.5, spent: 7.8 },
    { day: 'Thu', saved: 6.2, spent: 5.1 },
    { day: 'Fri', saved: 1.8, spent: 9.3 },
    { day: 'Sat', saved: 7.5, spent: 4.2 },
    { day: 'Sun', saved: 0, spent: 0 } // Current day (populated by actual logs)
  ];

  // Integrate today's logs dynamically into the historyData
  let todaySaved = 0;
  let todaySpent = 0;
  recentLogs.forEach(log => {
    // Check if the log is from today
    const logDate = new Date(log.timestamp).toDateString();
    const todayDate = new Date().toDateString();
    if (logDate === todayDate) {
      todaySaved += (log.co2Saved || 0);
      todaySpent += (log.co2Spent || 0);
    }
  });

  // Assign today's values (Sunday in mock, or let's map it dynamically by weekday)
  const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const todayName = weekdayNames[new Date().getDay()];
  const todayIdx = historyData.findIndex(h => h.day === todayName);
  if (todayIdx !== -1) {
    historyData[todayIdx].saved = parseFloat(todaySaved.toFixed(1));
    historyData[todayIdx].spent = parseFloat(todaySpent.toFixed(1));
  }

  // Calculate sum total saved
  const totalSaved = recentLogs.reduce((acc, log) => acc + (log.co2Saved || 0), 0);

  // Filter incomplete recommendations to show on dashboard as quick challenges
  const activeChallenges = recommendations.filter(r => !r.claimed).slice(0, 2);

  const getLogIcon = (type) => {
    switch (type) {
      case 'transport': return <Car size={16} />;
      case 'diet': return <Utensils size={16} />;
      case 'energy': return <Zap size={16} />;
      case 'consumption': return <Trash2 size={16} />;
      default: return <Leaf size={16} />;
    }
  };

  const getLogColorClass = (type) => {
    switch (type) {
      case 'transport': return 'transport';
      case 'diet': return 'diet';
      case 'energy': return 'energy';
      case 'consumption': return 'consumption';
      default: return '';
    }
  };

  return (
    <div>
      {/* Metrics Row */}
      <div className="stats-cards-row">
        <div className="stat-widget glass-panel">
          <div className="stat-label">
            <Leaf className="text-eco-green" size={16} /> Annual Baseline
          </div>
          <div className="stat-val gradient-text">{profile.baseline.toLocaleString()} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>kg CO2</span></div>
          <div className="stat-footer">Based on initial habits</div>
        </div>

        <div className="stat-widget glass-panel">
          <div className="stat-label">
            <TrendingDown className="text-orange" size={16} /> Daily Green Target
          </div>
          <div className="stat-val" style={{ color: 'var(--accent-orange)' }}>
            {profile.dailyTarget} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>kg CO2</span>
          </div>
          <div className="stat-footer">20% lower than baseline average</div>
        </div>

        <div className="stat-widget glass-panel">
          <div className="stat-label">
            <Award className="text-blue" size={16} /> Eco Reward Points
          </div>
          <div className="stat-val" style={{ color: 'var(--accent-blue)' }}>
            {profile.points} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>pts</span>
          </div>
          <div className="stat-footer">Level {profile.level} EcoStar</div>
        </div>

        <div className="stat-widget glass-panel">
          <div className="stat-label">
            <TrendingDown className="text-eco-green" size={16} /> Total Saved Today
          </div>
          <div className="stat-val" style={{ color: 'var(--primary)' }}>
            {todaySaved.toFixed(1)} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>kg CO2</span>
          </div>
          <div className="stat-footer">{todaySpent.toFixed(1)} kg CO2 emitted</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="charts-row">
        <div className="chart-card glass-panel">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Emissions Trend vs Carbon Saved (kg CO2)</h3>
          <div style={{ width: '100%', height: '85%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={historyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" stroke="var(--text-secondary)" fontSize={11} />
                <YAxis stroke="var(--text-secondary)" fontSize={11} />
                <Tooltip 
                  contentStyle={{ 
                    background: 'var(--bg-secondary)', 
                    borderColor: 'var(--border-color)', 
                    color: 'var(--text-primary)',
                    borderRadius: '8px'
                  }} 
                />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Bar name="CO2 Saved" dataKey="saved" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                <Bar name="CO2 Emitted" dataKey="spent" fill="var(--accent-red)" opacity={0.75} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card glass-panel">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Carbon Breakdown (kg/yr)</h3>
          <div style={{ width: '100%', height: '85%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={breakdownData}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {breakdownData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    background: 'var(--bg-secondary)', 
                    borderColor: 'var(--border-color)', 
                    color: 'var(--text-primary)',
                    borderRadius: '8px'
                  }} 
                />
                <Legend 
                  layout="horizontal" 
                  verticalAlign="bottom" 
                  align="center"
                  iconSize={8}
                  wrapperStyle={{ fontSize: 10 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Two-Column details */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
        {/* Recent logs */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Recent Logged Activities</h3>
            <button className="btn btn-text" style={{ padding: 0 }} onClick={() => setActiveTab('tracker')}>
              View Tracker <ChevronRight size={14} />
            </button>
          </div>

          {recentLogs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              No activities logged today. Go to the Tracker to log your first action!
            </div>
          ) : (
            <div className="recent-logs-list">
              {recentLogs.map((log) => (
                <div key={log.id} className="recent-log-item">
                  <div className="log-item-left">
                    <div className={`log-icon-container ${getLogColorClass(log.type)}`}>
                      {getLogIcon(log.type)}
                    </div>
                    <div>
                      <div className="log-text-title">{log.text}</div>
                      <div className="log-time">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'end' }}>
                    <div className="log-pts">+{log.points} XP</div>
                    {log.co2Saved > 0 ? (
                      <div style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>Saved {log.co2Saved}kg CO2</div>
                    ) : log.co2Spent > 0 ? (
                      <div style={{ fontSize: '0.75rem', color: 'var(--accent-red)' }}>+{log.co2Spent}kg CO2</div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick recommendation cards */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Active Goals</h3>
            <button className="btn btn-text" style={{ padding: 0 }} onClick={() => setActiveTab('gamification')}>
              All Goals <ChevronRight size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {activeChallenges.map(challenge => (
              <div 
                key={challenge.id} 
                className="glass-card" 
                style={{ cursor: 'pointer' }}
                onClick={() => setActiveTab('gamification')}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                  <span className={`difficulty-pill ${challenge.difficulty.toLowerCase()}`}>
                    {challenge.difficulty}
                  </span>
                  <span style={{ fontSize: '0.875rem', color: 'var(--primary)', fontWeight: 700 }}>
                    +{challenge.points} XP
                  </span>
                </div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>{challenge.title}</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                  Action saves ~{(challenge.co2Saved / 10).toFixed(0)}kg CO2 per day.
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
