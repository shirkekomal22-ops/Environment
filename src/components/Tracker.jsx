import React, { useState } from 'react';
import { Car, Utensils, Zap, Trash2, CheckCircle } from 'lucide-react';
const API_URL = import.meta.env.VITE_API_URL || '';
export default function Tracker({ onLogAdded }) {
  const [activeCategory, setActiveCategory] = useState('transport');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Form states
  const [transportMode, setTransportMode] = useState('gas');
  const [transportDistance, setTransportDistance] = useState('');

  const [dietMeal, setDietMeal] = useState('vegan');

  const [energyAction, setEnergyAction] = useState('thermostat');

  const [consumptionAction, setConsumptionAction] = useState('recycled');

  const triggerSuccess = (message) => {
    setSuccessMsg(message);
    setTimeout(() => {
      setSuccessMsg('');
    }, 3000);
  };

  const handleLogSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    let details = {};
    if (activeCategory === 'transport') {
      if (!transportDistance || Number(transportDistance) <= 0) {
        alert('Please enter a valid distance.');
        setSubmitting(false);
        return;
      }
      details = { mode: transportMode, distance: Number(transportDistance) };
    } else if (activeCategory === 'diet') {
      details = { mealType: dietMeal };
    } else if (activeCategory === 'energy') {
      details = { action: energyAction };
    } else if (activeCategory === 'consumption') {
      details = { action: consumptionAction };
    }

    try {
      const res = await fetch(`${API_URL}/api/logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: activeCategory,
          details
        })
      });
      const data = await res.json();
      if (res.ok) {
        onLogAdded(data);
        triggerSuccess(`Activity logged successfully! +${data.log.points} XP`);
        // reset some fields
        if (activeCategory === 'transport') {
          setTransportDistance('');
        }
      } else {
        alert(data.error || 'Failed to log activity.');
      }
    } catch (error) {
      console.error('Error logging activity:', error);
      alert('Failed to connect to the backend server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Log Your Green Actions</h2>

      {successMsg && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          background: 'rgba(52, 199, 89, 0.1)',
          border: '1px solid var(--primary)',
          color: 'var(--primary)',
          padding: '1rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem',
          animation: 'fadeIn 0.2s ease'
        }}>
          <CheckCircle size={18} />
          <span style={{ fontWeight: 600 }}>{successMsg}</span>
        </div>
      )}

      <div className="tracker-container">
        {/* Category Side Selector */}
        <div className="tracker-categories">
          <button
            className={`category-select-btn ${activeCategory === 'transport' ? 'active' : ''}`}
            onClick={() => setActiveCategory('transport')}
          >
            <div className="category-btn-info">
              <Car size={20} className={activeCategory === 'transport' ? 'text-eco-green' : 'text-secondary'} />
              <div>
                <strong style={{ display: 'block', fontSize: '0.95rem' }}>Transportation</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Log your daily commute</span>
              </div>
            </div>
          </button>

          <button
            className={`category-select-btn ${activeCategory === 'diet' ? 'active' : ''}`}
            onClick={() => setActiveCategory('diet')}
          >
            <div className="category-btn-info">
              <Utensils size={20} className={activeCategory === 'diet' ? 'text-eco-green' : 'text-secondary'} />
              <div>
                <strong style={{ display: 'block', fontSize: '0.95rem' }}>Diet & Meals</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Log a sustainable meal</span>
              </div>
            </div>
          </button>

          <button
            className={`category-select-btn ${activeCategory === 'energy' ? 'active' : ''}`}
            onClick={() => setActiveCategory('energy')}
          >
            <div className="category-btn-info">
              <Zap size={20} className={activeCategory === 'energy' ? 'text-eco-green' : 'text-secondary'} />
              <div>
                <strong style={{ display: 'block', fontSize: '0.95rem' }}>Home Energy</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Log domestic power savings</span>
              </div>
            </div>
          </button>

          <button
            className={`category-select-btn ${activeCategory === 'consumption' ? 'active' : ''}`}
            onClick={() => setActiveCategory('consumption')}
          >
            <div className="category-btn-info">
              <Trash2 size={20} className={activeCategory === 'consumption' ? 'text-eco-green' : 'text-secondary'} />
              <div>
                <strong style={{ display: 'block', fontSize: '0.95rem' }}>Consumption & Waste</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Log recycling & thrift shopping</span>
              </div>
            </div>
          </button>
        </div>

        {/* Dynamic Form Panel */}
        <div className="tracker-form-card glass-panel">
          <form onSubmit={handleLogSubmit}>
            {activeCategory === 'transport' && (
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Car size={20} className="text-eco-green" /> Commute Logging
                </h3>

                <div className="form-group">
                  <label>Select Transportation Mode</label>
                  <div className="inline-radios">
                    <div
                      className={`radio-pill ${transportMode === 'gas' ? 'selected' : ''}`}
                      onClick={() => setTransportMode('gas')}
                    >
                      🚗 Gas Car
                    </div>
                    <div
                      className={`radio-pill ${transportMode === 'electric' ? 'selected' : ''}`}
                      onClick={() => setTransportMode('electric')}
                    >
                      🔌 Electric Car
                    </div>
                    <div
                      className={`radio-pill ${transportMode === 'transit' ? 'selected' : ''}`}
                      onClick={() => setTransportMode('transit')}
                    >
                      🚌 Bus/Train
                    </div>
                    <div
                      className={`radio-pill ${transportMode === 'active' ? 'selected' : ''}`}
                      onClick={() => setTransportMode('active')}
                    >
                      🚲 Cycle/Walk
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="distance-input">Commute Distance (One-way or round-trip in km)</label>
                  <input
                    id="distance-input"
                    type="number"
                    className="input-field"
                    placeholder="Enter km driven or travelled..."
                    value={transportDistance}
                    onChange={(e) => setTransportDistance(e.target.value)}
                  />
                </div>
              </div>
            )}

            {activeCategory === 'diet' && (
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Utensils size={20} className="text-eco-green" /> Meal Logging
                </h3>

                <div className="form-group">
                  <label>What diet type fits your meal?</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div
                      className={`option-card ${dietMeal === 'vegan' ? 'selected' : ''}`}
                      onClick={() => setDietMeal('vegan')}
                      style={{ textAlign: 'left', padding: '1rem' }}
                    >
                      🥗 <strong>100% Plant-Based (Vegan)</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        No animal products. Highly sustainable. Saves ~2.0 kg CO2.
                      </span>
                    </div>

                    <div
                      className={`option-card ${dietMeal === 'vegetarian' ? 'selected' : ''}`}
                      onClick={() => setDietMeal('vegetarian')}
                      style={{ textAlign: 'left', padding: '1rem' }}
                    >
                      🧀 <strong>Vegetarian</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Contains dairy/eggs. No meat. Saves ~1.7 kg CO2.
                      </span>
                    </div>

                    <div
                      className={`option-card ${dietMeal === 'fish' ? 'selected' : ''}`}
                      onClick={() => setDietMeal('fish')}
                      style={{ textAlign: 'left', padding: '1rem' }}
                    >
                      🐟 <strong>Seafood / Fish</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Low emission proteins compared to red meats. Saves ~1.4 kg CO2.
                      </span>
                    </div>

                    <div
                      className={`option-card ${dietMeal === 'poultry' ? 'selected' : ''}`}
                      onClick={() => setDietMeal('poultry')}
                      style={{ textAlign: 'left', padding: '1rem' }}
                    >
                      🍗 <strong>Poultry (Chicken/Turkey)</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        White meat. Lower footprint than pork/beef. Saves ~1.1 kg CO2.
                      </span>
                    </div>

                    <div
                      className={`option-card ${dietMeal === 'beef' ? 'selected' : ''}`}
                      onClick={() => setDietMeal('beef')}
                      style={{ textAlign: 'left', padding: '1rem' }}
                    >
                      🥩 <strong>Beef / Pork / Lamb</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        High emission red meat. Increases standard footprint.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeCategory === 'energy' && (
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Zap size={20} className="text-eco-green" /> Home Energy Actions
                </h3>

                <div className="form-group">
                  <label>Select action performed</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div
                      className={`option-card ${energyAction === 'thermostat' ? 'selected' : ''}`}
                      onClick={() => setEnergyAction('thermostat')}
                      style={{ textAlign: 'left', padding: '1rem' }}
                    >
                      🌡️ <strong>Smart Thermostat adjustment</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Lowered heating or raised AC by 1-2 degrees. Saves ~2.5 kg CO2.
                      </span>
                    </div>

                    <div
                      className={`option-card ${energyAction === 'cold_wash' ? 'selected' : ''}`}
                      onClick={() => setEnergyAction('cold_wash')}
                      style={{ textAlign: 'left', padding: '1rem' }}
                    >
                      🧼 <strong>Cold Water laundry wash</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Heaters consume 90% of washer electricity. Saves ~0.8 kg CO2.
                      </span>
                    </div>

                    <div
                      className={`option-card ${energyAction === 'air_dry' ? 'selected' : ''}`}
                      onClick={() => setEnergyAction('air_dry')}
                      style={{ textAlign: 'left', padding: '1rem' }}
                    >
                      🧺 <strong>Air-dried clothes</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Avoided energy-heavy tumble dryer usage. Saves ~1.5 kg CO2.
                      </span>
                    </div>

                    <div
                      className={`option-card ${energyAction === 'standby' ? 'selected' : ''}`}
                      onClick={() => setEnergyAction('standby')}
                      style={{ textAlign: 'left', padding: '1rem' }}
                    >
                      🔌 <strong>Standby appliance shutdown</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Turned off power strip or standby systems overnight. Saves ~0.3 kg CO2.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeCategory === 'consumption' && (
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Trash2 size={20} className="text-eco-green" /> Waste & Shopping Actions
                </h3>

                <div className="form-group">
                  <label>Select action performed</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div
                      className={`option-card ${consumptionAction === 'recycled' ? 'selected' : ''}`}
                      onClick={() => setConsumptionAction('recycled')}
                      style={{ textAlign: 'left', padding: '1rem' }}
                    >
                      ♻️ <strong>Recycled paper/glass/plastic</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Avoids raw manufacturing extraction emissions. Saves ~0.6 kg CO2.
                      </span>
                    </div>

                    <div
                      className={`option-card ${consumptionAction === 'composted' ? 'selected' : ''}`}
                      onClick={() => setConsumptionAction('composted')}
                      style={{ textAlign: 'left', padding: '1rem' }}
                    >
                      🍂 <strong>Composted organic residues</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Reduces landfill organic decay (methane release). Saves ~0.8 kg CO2.
                      </span>
                    </div>

                    <div
                      className={`option-card ${consumptionAction === 'reusable_bag' ? 'selected' : ''}`}
                      onClick={() => setConsumptionAction('reusable_bag')}
                      style={{ textAlign: 'left', padding: '1rem' }}
                    >
                      👜 <strong>Used reusable containers / bags</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Eliminated single-use packaging footprints. Saves ~0.2 kg CO2.
                      </span>
                    </div>

                    <div
                      className={`option-card ${consumptionAction === 'secondhand' ? 'selected' : ''}`}
                      onClick={() => setConsumptionAction('secondhand')}
                      style={{ textAlign: 'left', padding: '1rem' }}
                    >
                      👚 <strong>Bought secondhand items</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Diverted new products from carbon production grids. Saves ~5.0 kg CO2.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '1rem' }}
              disabled={submitting}
            >
              {submitting ? 'Logging Action...' : 'Log Action & Accumulate Points'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
