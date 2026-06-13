import React, { useState } from 'react';
import { Award, CheckCircle, Flame, Users, Calendar, Sparkles, Lightbulb, Bike, Droplets, Thermometer, Trash2, Utensils } from 'lucide-react';
const API_URL = import.meta.env.VITE_API_URL || '';
export default function Gamification({ profile, recommendations, leaderboard, onChallengeClaimed }) {
  const [claimingId, setClaimingId] = useState(null);

  const handleClaim = async (id) => {
    setClaimingId(id);
    try {
      const res = await fetch(`${API_URL}/api/recommendations/claim`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (res.ok) {
        onChallengeClaimed(data);
      } else {
        alert(data.error || 'Failed to complete challenge.');
      }
    } catch (error) {
      console.error('Error claiming challenge:', error);
      alert('Failed to connect to the backend server.');
    } finally {
      setClaimingId(null);
    }
  };

  const getChallengeIcon = (iconName) => {
    switch (iconName) {
      case 'Lightbulb': return <Lightbulb size={20} />;
      case 'Utensils': return <Utensils size={20} />;
      case 'Bike': return <Bike size={20} />;
      case 'Droplets': return <Droplets size={20} />;
      case 'Thermometer': return <Thermometer size={20} />;
      case 'Trash2': return <Trash2 size={20} />;
      default: return <Award size={20} />;
    }
  };

  // List of all possible badges in the system to showcase locked ones
  const allBadges = [
    { name: 'Eco Pioneer', desc: 'Completed onboarding footprint quiz', unlocked: true },
    { name: 'Low-Carbon Commuter', desc: 'Claimed a Transportation challenge', unlocked: profile?.badges.includes('Low-Carbon Commuter') },
    { name: 'Grid Saver', desc: 'Claimed a Home Energy challenge', unlocked: profile?.badges.includes('Grid Saver') },
    { name: 'Streak Novice', desc: 'Maintained a 3-day action logging streak', unlocked: profile?.badges.includes('Streak Novice') },
    { name: 'Green Warrior', desc: 'Maintained a 7-day action logging streak', unlocked: profile?.badges.includes('Green Warrior') },
    { name: 'Level 2 EcoStar', desc: 'Reached 300+ total reward points', unlocked: profile?.badges.includes('Level 2 EcoStar') }
  ];

  return (
    <div className="profile-grid">
      {/* Left Column: Streaks and Leaderboard */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Streak card */}
        <div className="glass-panel" style={{ padding: '1.75rem', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(255, 159, 10, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-orange)'
            }}>
              <Flame size={32} />
            </div>
          </div>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
            {profile?.streak || 0} Day Streak
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Log daily actions to preserve your streak and earn streak-multiplier XP!
          </p>
        </div>

        {/* Leaderboard */}
        <div className="leaderboard-panel glass-panel">
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={20} className="text-eco-green" /> Global Leaderboard
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>
            Compare your score with global carbon savers
          </p>

          <div className="leaderboard-list">
            {leaderboard.map((player) => (
              <div
                key={player.name}
                className={`leaderboard-row ${player.name === 'You' ? 'highlight' : ''}`}
              >
                <span className={`leaderboard-rank leaderboard-rank-${player.rank}`}>
                  #{player.rank}
                </span>
                <img
                  src={player.avatar}
                  alt={player.name}
                  className="leaderboard-player-avatar"
                />
                <span className="leaderboard-player-name">
                  {player.name === 'You' ? `${profile?.name} (You)` : player.name}
                </span>
                <span className="leaderboard-player-points">
                  {player.points} XP
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Challenges and Badges */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Active Challenges */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Sparkles size={18} className="text-orange" /> Recommended Eco Goals
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1.25rem' }}>
            Commit to these high-impact tasks. Click claim once you implement them!
          </p>

          <div className="challenges-list">
            {recommendations.map((challenge) => (
              <div
                key={challenge.id}
                className={`challenge-item-card ${challenge.claimed ? 'claimed' : ''}`}
              >
                <div className="challenge-left">
                  <div style={{
                    padding: '0.65rem',
                    borderRadius: '12px',
                    background: challenge.claimed ? 'rgba(255,255,255,0.03)' : 'rgba(52, 199, 89, 0.08)',
                    color: challenge.claimed ? 'var(--text-muted)' : 'var(--primary)'
                  }}>
                    {getChallengeIcon(challenge.icon)}
                  </div>
                  <div className="challenge-details">
                    <h4>{challenge.title}</h4>
                    <p>
                      <span className={`difficulty-pill ${challenge.difficulty.toLowerCase()}`}>
                        {challenge.difficulty}
                      </span>
                      • Saves ~{challenge.co2Saved} kg CO2/yr
                    </p>
                  </div>
                </div>

                <div>
                  {challenge.claimed ? (
                    <span style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      color: 'var(--text-secondary)',
                      fontSize: '0.85rem',
                      fontWeight: 600
                    }}>
                      <CheckCircle size={14} className="text-eco-green" /> Claimed
                    </span>
                  ) : (
                    <button
                      className="btn btn-primary"
                      style={{ padding: '0.5rem 0.85rem', fontSize: '0.8rem' }}
                      disabled={claimingId === challenge.id}
                      onClick={() => handleClaim(challenge.id)}
                    >
                      {claimingId === challenge.id ? 'Claiming...' : `+${challenge.points} XP`}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Unlocked Badges */}
        <div className="badges-panel glass-panel">
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award size={20} className="text-blue" /> Achievement Badges
          </h3>

          <div className="badges-grid">
            {allBadges.map((badge) => (
              <div
                key={badge.name}
                className="badge-item"
                style={{ opacity: badge.unlocked ? 1 : 0.4 }}
              >
                <div className="badge-icon-wrap" style={{
                  background: badge.unlocked
                    ? 'linear-gradient(135deg, rgba(52, 199, 89, 0.2) 0%, rgba(52, 199, 89, 0.05) 100%)'
                    : 'rgba(255, 255, 255, 0.02)',
                  color: badge.unlocked ? 'var(--primary)' : 'var(--text-muted)'
                }}>
                  <Award size={24} />
                </div>
                <div className="badge-name">{badge.name}</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                  {badge.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
