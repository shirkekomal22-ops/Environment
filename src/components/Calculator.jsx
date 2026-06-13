import React, { useState } from 'react';
import { Leaf, ChevronRight, ChevronLeft, User, Car, Home, Utensils, Award } from 'lucide-react';
const API_URL = import.meta.env.VITE_API_URL || '';
export default function Calculator({ onComplete }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    commuteDistance: 15,
    commuteMode: 'gas',
    shortFlights: 1,
    longFlights: 0,
    houseSize: 'medium',
    cleanEnergy: false,
    diet: 'average',
    shopping: 'moderate',
    recycling: 'partial'
  });
  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/onboarding`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      onComplete(data);
    } catch (error) {
      console.error('Error submitting calculator:', error);
      alert('Failed to save calculation. Please verify that the local server is running.');
    } finally {
      setLoading(false);
    }
  };

  const totalSteps = 4;
  const progressPercent = (step / totalSteps) * 100;

  return (
    <div className="calculator-wizard glass-panel">
      <div className="calc-progress-bar">
        <div className="calc-progress-fill" style={{ width: `${progressPercent}%` }}></div>
      </div>

      {step === 1 && (
        <div className="calc-step">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <User className="text-eco-green" size={28} />
            <h2 className="calc-title">Tell us about yourself</h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Welcome to EcoTrack AI! We will build a personalized model of your carbon footprint to help you reduce it.
          </p>

          <div className="form-group">
            <label htmlFor="name-input">What is your name?</label>
            <input
              id="name-input"
              type="text"
              className="input-field"
              placeholder="Enter your name..."
              value={formData.name}
              onChange={e => updateField('name', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Why are you tracking your footprint? (Optional)</label>
            <div className="options-grid">
              <div className="option-card selected">Reduce global warming</div>
              <div className="option-card">Save energy costs</div>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="calc-step">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <Car className="text-eco-green" size={28} />
            <h2 className="calc-title">Transportation & Travel</h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Commutes and flights are typically the highest source of individual emissions.
          </p>

          <div className="form-group">
            <label htmlFor="commute-distance-input">Daily commute distance (Round-trip km)</label>
            <input
              id="commute-distance-input"
              type="number"
              className="input-field"
              value={formData.commuteDistance}
              onChange={e => updateField('commuteDistance', Number(e.target.value))}
            />
          </div>

          <div className="form-group">
            <label>Primary Mode of Transportation</label>
            <div className="options-grid">
              <div
                className={`option-card ${formData.commuteMode === 'gas' ? 'selected' : ''}`}
                onClick={() => updateField('commuteMode', 'gas')}
              >
                🚗 Petrol/Diesel Car
              </div>
              <div
                className={`option-card ${formData.commuteMode === 'electric' ? 'selected' : ''}`}
                onClick={() => updateField('commuteMode', 'electric')}
              >
                🔌 Electric Car
              </div>
              <div
                className={`option-card ${formData.commuteMode === 'transit' ? 'selected' : ''}`}
                onClick={() => updateField('commuteMode', 'transit')}
              >
                🚌 Public Transit
              </div>
              <div
                className={`option-card ${formData.commuteMode === 'active' ? 'selected' : ''}`}
                onClick={() => updateField('commuteMode', 'active')}
              >
                🚲 Walking / Cycling
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="short-flights-input">Short-haul flights per year (&lt; 3 hours)</label>
              <input
                id="short-flights-input"
                type="number"
                className="input-field"
                value={formData.shortFlights}
                onChange={e => updateField('shortFlights', Number(e.target.value))}
              />
            </div>
            <div className="form-group">
              <label htmlFor="long-flights-input">Long-haul flights per year (&gt; 3 hours)</label>
              <input
                id="long-flights-input"
                type="number"
                className="input-field"
                value={formData.longFlights}
                onChange={e => updateField('longFlights', Number(e.target.value))}
              />
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="calc-step">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <Home className="text-eco-green" size={28} />
            <h2 className="calc-title">Home Energy Usage</h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Electricity, heating, and household size greatly influence local emissions.
          </p>

          <div className="form-group">
            <label>Household / Property Size</label>
            <div className="options-grid">
              <div
                className={`option-card ${formData.houseSize === 'small' ? 'selected' : ''}`}
                onClick={() => updateField('houseSize', 'small')}
              >
                🏢 Apartment / Small Home
              </div>
              <div
                className={`option-card ${formData.houseSize === 'medium' ? 'selected' : ''}`}
                onClick={() => updateField('houseSize', 'medium')}
              >
                🏡 Medium Detached House
              </div>
              <div
                className={`option-card ${formData.houseSize === 'large' ? 'selected' : ''}`}
                onClick={() => updateField('houseSize', 'large')}
              >
                🏰 Large Single Family House
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Do you source your electricity from a clean energy plan?</label>
            <div className="options-grid">
              <div
                className={`option-card ${formData.cleanEnergy === true ? 'selected' : ''}`}
                onClick={() => updateField('cleanEnergy', true)}
              >
                ☀️ Yes (Solar/Wind/Hydro)
              </div>
              <div
                className={`option-card ${formData.cleanEnergy === false ? 'selected' : ''}`}
                onClick={() => updateField('cleanEnergy', false)}
              >
                🔌 No / Standard Grid Mix
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="calc-step">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <Utensils className="text-eco-green" size={28} />
            <h2 className="calc-title">Diet & Lifestyle</h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Food production accounts for over a quarter of global emissions.
          </p>

          <div className="form-group">
            <label>What best describes your average diet?</label>
            <div className="options-grid" style={{ gridTemplateColumns: '1fr' }}>
              <div
                className={`option-card ${formData.diet === 'meat-heavy' ? 'selected' : ''}`}
                onClick={() => updateField('diet', 'meat-heavy')}
                style={{ textAlign: 'left', padding: '1rem 1.5rem' }}
              >
                🥩 <strong>Meat-heavy:</strong> Eat beef, pork, or poultry with almost every meal
              </div>
              <div
                className={`option-card ${formData.diet === 'average' ? 'selected' : ''}`}
                onClick={() => updateField('diet', 'average')}
                style={{ textAlign: 'left', padding: '1rem 1.5rem' }}
              >
                🍗 <strong>Average:</strong> Mixed diet, moderate meat consumption
              </div>
              <div
                className={`option-card ${formData.diet === 'low-meat' ? 'selected' : ''}`}
                onClick={() => updateField('diet', 'low-meat')}
                style={{ textAlign: 'left', padding: '1rem 1.5rem' }}
              >
                🐟 <strong>Low-meat / Flexitarian:</strong> Mostly vegetarian with occasional fish/poultry
              </div>
              <div
                className={`option-card ${formData.diet === 'vegetarian' ? 'selected' : ''}`}
                onClick={() => updateField('diet', 'vegetarian')}
                style={{ textAlign: 'left', padding: '1rem 1.5rem' }}
              >
                🧀 <strong>Vegetarian:</strong> No meat or seafood; eat dairy and eggs
              </div>
              <div
                className={`option-card ${formData.diet === 'vegan' ? 'selected' : ''}`}
                onClick={() => updateField('diet', 'vegan')}
                style={{ textAlign: 'left', padding: '1rem 1.5rem' }}
              >
                🥦 <strong>Vegan:</strong> 100% plant-based diet, no animal products
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Recycling Habits</label>
            <div className="options-grid">
              <div
                className={`option-card ${formData.recycling === 'full' ? 'selected' : ''}`}
                onClick={() => updateField('recycling', 'full')}
              >
                ✅ Sort everything
              </div>
              <div
                className={`option-card ${formData.recycling === 'partial' ? 'selected' : ''}`}
                onClick={() => updateField('recycling', 'partial')}
              >
                ⚠️ Sort plastics/paper
              </div>
              <div
                className={`option-card ${formData.recycling === 'none' ? 'selected' : ''}`}
                onClick={() => updateField('recycling', 'none')}
              >
                ❌ Throw in general waste
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="calc-nav-buttons">
        {step > 1 ? (
          <button className="btn btn-secondary" onClick={prevStep}>
            <ChevronLeft size={16} /> Back
          </button>
        ) : (
          <div></div> // placeholder to keep next button aligned right
        )}

        {step < totalSteps ? (
          <button className="btn btn-primary" onClick={nextStep} disabled={step === 1 && !formData.name}>
            Next <ChevronRight size={16} />
          </button>
        ) : (
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? (
              'Calculating...'
            ) : (
              <>
                <Leaf size={16} /> Finish & Calculate
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
