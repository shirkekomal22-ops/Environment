import React, { useState, useEffect } from 'react';
import { Leaf, Activity, MessageSquare, Award, Flame, User, LogOut } from 'lucide-react';
import Calculator from './components/Calculator';
import Dashboard from './components/Dashboard';
import Tracker from './components/Tracker';
import AICoach from './components/AICoach';
import Gamification from './components/Gamification';
import './App.css';
const API_URL = import.meta.env.VITE_API_URL || '';

export default function App() {
  const [profile, setProfile] = useState(null);
  const [recentLogs, setRecentLogs] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  // Fetch initial profile/data on mount
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`${API_URL}/api/profile`);
      const data = await res.json();
      if (data.profile) {
        setProfile(data.profile);
        setRecentLogs(data.recentLogs);
        setRecommendations(data.recommendations);
        setLeaderboard(data.leaderboard);
      }
    } catch (error) {
      console.error('Error fetching initial profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOnboardingComplete = (newProfile) => {
    setProfile(newProfile);
    setActiveTab('dashboard');
    fetchProfile(); // reload complete state
  };

  const handleLogAdded = (data) => {
    setProfile(data.profile);
    setRecentLogs(data.recentLogs);
    setLeaderboard(data.leaderboard);
  };

  const handleChallengeClaimed = (data) => {
    setProfile(data.profile);
    setRecentLogs(data.recentLogs);
    setLeaderboard(data.leaderboard);
    setRecommendations(data.recommendations);
  };

  // Reset function to clear and start onboarding over
  const handleReset = async () => {
    if (confirm('Are you sure you want to reset your profile and restart your footprint tracking?')) {
      setLoading(true);
      // Simply override with empty onboarding trigger or mock
      setProfile(null);
      setRecentLogs([]);
      setRecommendations([]);
      setActiveTab('dashboard');

      // Let's create an endpoint or just overwrite client-side profile to null by overriding onboarding quiz
      try {
        await fetch(`${API_URL}/api/onboarding`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: '', commuteDistance: 0, commuteMode: 'active', cleanEnergy: true, diet: 'vegan' })
        });
        // We set local profile to null so wizard shows up
        setProfile(null);
      } catch (err) {
        console.error('Error resetting:', err);
      } finally {
        setLoading(false);
      }
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: 'var(--bg-primary)',
        color: 'var(--primary)'
      }}>
        <div className="loader-ring"></div>
        <p style={{ marginTop: '1rem', fontWeight: 600, fontFamily: 'var(--font-display)' }}>Loading EcoTrack AI...</p>
        <style>{`
          .loader-ring {
            width: 48px;
            height: 48px;
            border: 4px solid var(--bg-tertiary);
            border-top: 4px solid var(--primary);
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // If profile is not set up, show the onboarding calculator
  if (!profile) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        padding: '2rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '2rem'
        }}>
          <Leaf className="brand-logo" size={32} />
          <span className="brand-name" style={{ fontSize: '2rem' }}>EcoTrack AI</span>
        </div>
        <Calculator onComplete={handleOnboardingComplete} />
      </div>
    );
  }

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Carbon Dashboard';
      case 'tracker': return 'Eco Tracker';
      case 'aicoach': return 'AI Eco-Coach';
      case 'gamification': return 'Goals & Streaks';
      default: return 'EcoTrack AI';
    }
  };

  const getPageSubtitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Track your carbon balance and recent emissions.';
      case 'tracker': return 'Log daily activities to see immediate carbon reductions.';
      case 'aicoach': return 'Get customized, interactive advice to shrink your footprint.';
      case 'gamification': return 'Complete eco-challenges, climb rankings, and view achievements.';
      default: return '';
    }
  };

  return (
    <div className="app-container">
      {/* 1. Sidebar Navigation (Desktop Only) */}
      <aside className="sidebar">
        <div className="brand-section">
          <Leaf className="brand-logo" size={28} />
          <span className="brand-name">EcoTrack AI</span>
        </div>

        <nav className="nav-menu">
          <button
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <Activity className="nav-item-icon" />
            <span>Dashboard</span>
          </button>

          <button
            className={`nav-item ${activeTab === 'tracker' ? 'active' : ''}`}
            onClick={() => setActiveTab('tracker')}
          >
            <Leaf className="nav-item-icon" />
            <span>Log Actions</span>
          </button>

          <button
            className={`nav-item ${activeTab === 'aicoach' ? 'active' : ''}`}
            onClick={() => setActiveTab('aicoach')}
          >
            <MessageSquare className="nav-item-icon" />
            <span>AI Eco-Coach</span>
          </button>

          <button
            className={`nav-item ${activeTab === 'gamification' ? 'active' : ''}`}
            onClick={() => setActiveTab('gamification')}
          >
            <Award className="nav-item-icon" />
            <span>Goals & Leaderboard</span>
          </button>
        </nav>

        {/* User Card & Reset at bottom of sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: 'auto' }}>
          <div className="user-status-card">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60"
              alt="Avatar"
              className="user-avatar"
            />
            <div className="user-info-text">
              <div className="user-name">{profile.name}</div>
              <div className="user-level">Level {profile.level} EcoStar</div>
            </div>
          </div>

          <button
            className="btn btn-secondary"
            style={{ padding: '0.65rem', display: 'flex', gap: '0.5rem', justifyContent: 'center' }}
            onClick={handleReset}
          >
            <LogOut size={14} /> Recalculate Baseline
          </button>
        </div>
      </aside>

      {/* 2. Bottom Navigation Bar (Mobile Only) */}
      <nav className="mobile-nav">
        <button
          className={`mobile-nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <Activity size={20} />
          <span>Dashboard</span>
        </button>

        <button
          className={`mobile-nav-item ${activeTab === 'tracker' ? 'active' : ''}`}
          onClick={() => setActiveTab('tracker')}
        >
          <Leaf size={20} />
          <span>Tracker</span>
        </button>

        <button
          className={`mobile-nav-item ${activeTab === 'aicoach' ? 'active' : ''}`}
          onClick={() => setActiveTab('aicoach')}
        >
          <MessageSquare size={20} />
          <span>Eco-Coach</span>
        </button>

        <button
          className={`mobile-nav-item ${activeTab === 'gamification' ? 'active' : ''}`}
          onClick={() => setActiveTab('gamification')}
        >
          <Award size={20} />
          <span>Goals</span>
        </button>
      </nav>

      {/* 3. Main Content Wrapper */}
      <main className="main-content">
        <header className="app-header">
          <div className="header-title-section">
            <h1>{getPageTitle()}</h1>
            <p>{getPageSubtitle()}</p>
          </div>

          <div className="header-actions">
            {profile.streak > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--accent-orange)', fontWeight: 700 }}>
                <Flame size={20} />
                <span>{profile.streak} Day Streak</span>
              </div>
            )}
            <div className="points-pill">
              <Award size={18} />
              <span>{profile.points} XP</span>
            </div>
          </div>
        </header>

        {/* Tab Routing Content Panels */}
        <div style={{ flex: 1 }}>
          {activeTab === 'dashboard' && (
            <Dashboard
              profile={profile}
              recentLogs={recentLogs}
              recommendations={recommendations}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'tracker' && (
            <Tracker onLogAdded={handleLogAdded} />
          )}

          {activeTab === 'aicoach' && (
            <AICoach profile={profile} />
          )}

          {activeTab === 'gamification' && (
            <Gamification
              profile={profile}
              recommendations={recommendations}
              leaderboard={leaderboard}
              onChallengeClaimed={handleChallengeClaimed}
            />
          )}
        </div>
      </main>
    </div>
  );
}
