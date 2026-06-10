import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'db.json');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize local DB if it doesn't exist
const initialDb = {
  profile: null,
  logs: [],
  recommendations: [
    { id: 'rec-1', title: 'Switch to LED Bulbs', category: 'Energy', co2Saved: 150, difficulty: 'Easy', points: 50, claimed: false, icon: 'Lightbulb' },
    { id: 'rec-2', title: 'Try Meatless Mondays', category: 'Diet', co2Saved: 250, difficulty: 'Easy', points: 100, claimed: false, icon: 'Utensils' },
    { id: 'rec-3', title: 'Commute by Bike/Walk', category: 'Transportation', co2Saved: 450, difficulty: 'Medium', points: 200, claimed: false, icon: 'Bike' },
    { id: 'rec-4', title: 'Cold Water Washing', category: 'Energy', co2Saved: 80, difficulty: 'Easy', points: 40, claimed: false, icon: 'Droplets' },
    { id: 'rec-5', title: 'Install Smart Thermostat', category: 'Energy', co2Saved: 320, difficulty: 'Medium', points: 180, claimed: false, icon: 'Thermometer' },
    { id: 'rec-6', title: 'Compost Organic Waste', category: 'Consumption', co2Saved: 120, difficulty: 'Medium', points: 80, claimed: false, icon: 'Trash2' },
  ],
  leaderboard: [
    { rank: 1, name: 'Elena Rostova', points: 2450, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60' },
    { rank: 2, name: 'Marcus Green', points: 2180, avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=60' },
    { rank: 3, name: 'Sarah Jenkins', points: 1950, avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&auto=format&fit=crop&q=60' },
    { rank: 4, name: 'You', points: 0, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60' },
    { rank: 5, name: 'Aiden Chen', points: 1240, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=60' },
  ]
};

function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(initialDb, null, 2));
    return initialDb;
  }
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading DB, resetting to defaults', error);
    return initialDb;
  }
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// CO2 Baseline Calculation Helpers
function calculateBaseline(quiz) {
  // transport
  let transCO2 = quiz.commuteDistance * 365;
  if (quiz.commuteMode === 'gas') transCO2 *= 0.18;
  else if (quiz.commuteMode === 'electric') transCO2 *= 0.05;
  else if (quiz.commuteMode === 'transit') transCO2 *= 0.06;
  else transCO2 = 0; // walk/cycle

  transCO2 += (quiz.shortFlights || 0) * 150;
  transCO2 += (quiz.longFlights || 0) * 900;

  // energy
  let energyCO2 = 3500; // default medium
  if (quiz.houseSize === 'small') energyCO2 = 1500;
  else if (quiz.houseSize === 'large') energyCO2 = 6000;

  if (quiz.cleanEnergy) energyCO2 *= 0.2; // 80% reduction for clean energy

  // diet
  let dietCO2 = 1700; // average
  if (quiz.diet === 'meat-heavy') dietCO2 = 2500;
  else if (quiz.diet === 'low-meat') dietCO2 = 1200;
  else if (quiz.diet === 'vegetarian') dietCO2 = 800;
  else if (quiz.diet === 'vegan') dietCO2 = 500;

  // consumption
  let consCO2 = 1200; // moderate
  if (quiz.shopping === 'high') consCO2 = 2500;
  else if (quiz.shopping === 'minimal') consCO2 = 500;

  if (quiz.recycling === 'full') consCO2 *= 0.85;
  else if (quiz.recycling === 'none') consCO2 *= 1.1;

  const total = Math.round(transCO2 + energyCO2 + dietCO2 + consCO2);

  return {
    total,
    breakdown: {
      Transportation: Math.round(transCO2),
      Energy: Math.round(energyCO2),
      Diet: Math.round(dietCO2),
      Consumption: Math.round(consCO2)
    }
  };
}

// --- Endpoints ---

// 1. Get complete state or setup
app.get('/api/profile', (req, res) => {
  const db = readDb();
  res.json({
    profile: db.profile,
    recommendations: db.recommendations,
    leaderboard: db.leaderboard,
    recentLogs: db.logs.slice(-5).reverse()
  });
});

// 2. Complete Calculator (Onboarding)
app.post('/api/onboarding', (req, res) => {
  const db = readDb();
  const quizData = req.body;
  
  const results = calculateBaseline(quizData);
  
  db.profile = {
    name: quizData.name || 'Green Champion',
    points: 150, // Initial onboarding bonus points
    level: 1,
    streak: 0,
    baseline: results.total,
    breakdown: results.breakdown,
    currentEmissions: results.total, // Yearly baseline
    dailyTarget: Math.round((results.total * 0.8) / 365), // 20% reduction target per day
    badges: ['Eco Pioneer'],
    quizAnswers: quizData
  };

  db.logs = []; // clear past logs on new onboarding
  db.recommendations.forEach(r => r.claimed = false); // reset challenges
  db.leaderboard[3].points = 150; // update user in leaderboard
  
  writeDb(db);
  res.json(db.profile);
});

// 3. Log Daily Activity
app.post('/api/logs', (req, res) => {
  const db = readDb();
  if (!db.profile) {
    return res.status(400).json({ error: 'Please complete the onboarding calculator first.' });
  }

  const { type, details } = req.body;
  let co2Saved = 0;
  let co2Spent = 0;
  let pointsEarned = 10;
  let logText = '';

  const timestamp = new Date().toISOString();

  if (type === 'transport') {
    const { mode, distance } = details; // km
    let factor = 0;
    if (mode === 'gas') {
      factor = 0.18;
      logText = `Commuted ${distance}km by Petrol/Gas Car`;
    } else if (mode === 'electric') {
      factor = 0.05;
      co2Saved = distance * (0.18 - 0.05);
      pointsEarned = Math.round(distance * 2) + 5;
      logText = `Commuted ${distance}km in Electric Car`;
    } else if (mode === 'transit') {
      factor = 0.06;
      co2Saved = distance * (0.18 - 0.06);
      pointsEarned = Math.round(distance * 3) + 10;
      logText = `Took Public Transit for ${distance}km`;
    } else if (mode === 'active') {
      factor = 0;
      co2Saved = distance * 0.18;
      pointsEarned = Math.round(distance * 5) + 15;
      logText = `Walked/Cycled ${distance}km`;
    }
    co2Spent = distance * factor;

  } else if (type === 'diet') {
    const { mealType } = details;
    // Base meal is meat-heavy/average (~2.5 kg CO2)
    if (mealType === 'vegan') {
      co2Spent = 0.5;
      co2Saved = 2.0;
      pointsEarned = 25;
      logText = 'Logged a 100% Plant-Based (Vegan) Meal';
    } else if (mealType === 'vegetarian') {
      co2Spent = 0.8;
      co2Saved = 1.7;
      pointsEarned = 15;
      logText = 'Logged a Vegetarian Meal';
    } else if (mealType === 'poultry') {
      co2Spent = 1.4;
      co2Saved = 1.1;
      pointsEarned = 10;
      logText = 'Logged a Poultry (Chicken/Turkey) Meal';
    } else if (mealType === 'beef') {
      co2Spent = 4.5;
      co2Saved = -2.0;
      pointsEarned = 5;
      logText = 'Logged a Beef/Pork Meal';
    } else if (mealType === 'fish') {
      co2Spent = 1.1;
      co2Saved = 1.4;
      pointsEarned = 12;
      logText = 'Logged a Seafood/Fish Meal';
    }

  } else if (type === 'energy') {
    const { action } = details;
    if (action === 'thermostat') {
      co2Saved = 2.5;
      pointsEarned = 15;
      logText = 'Adjusted smart thermostat for energy savings';
    } else if (action === 'cold_wash') {
      co2Saved = 0.8;
      pointsEarned = 10;
      logText = 'Washed laundry using cold water';
    } else if (action === 'air_dry') {
      co2Saved = 1.5;
      pointsEarned = 12;
      logText = 'Air-dried clothes instead of using tumble dryer';
    } else if (action === 'standby') {
      co2Saved = 0.3;
      pointsEarned = 8;
      logText = 'Unplugged standby electronics overnight';
    }

  } else if (type === 'consumption') {
    const { action } = details;
    if (action === 'recycled') {
      co2Saved = 0.6;
      pointsEarned = 10;
      logText = 'Recycled plastic, glass, and paper waste';
    } else if (action === 'composted') {
      co2Saved = 0.8;
      pointsEarned = 15;
      logText = 'Composted food leftovers';
    } else if (action === 'reusable_bag') {
      co2Saved = 0.2;
      pointsEarned = 8;
      logText = 'Used reusable bags and bottles';
    } else if (action === 'secondhand') {
      co2Saved = 5.0;
      pointsEarned = 30;
      logText = 'Purchased secondhand items instead of new products';
    }
  }

  // Round values
  co2Saved = parseFloat(Number(co2Saved).toFixed(2));
  co2Spent = parseFloat(Number(co2Spent).toFixed(2));

  // Update profile
  db.profile.points += pointsEarned;
  
  // Calculate level (every 300 points is a new level)
  const prevLevel = db.profile.level;
  db.profile.level = Math.floor(db.profile.points / 300) + 1;
  
  if (db.profile.level > prevLevel) {
    db.profile.badges.push(`Level ${db.profile.level} EcoStar`);
  }

  // Update streaks (checks simple log continuity)
  db.profile.streak = (db.profile.streak || 0) + 1;
  if (db.profile.streak === 3 && !db.profile.badges.includes('Streak Novice')) {
    db.profile.badges.push('Streak Novice');
    db.profile.points += 50;
  } else if (db.profile.streak === 7 && !db.profile.badges.includes('Green Warrior')) {
    db.profile.badges.push('Green Warrior');
    db.profile.points += 150;
  }

  // Update leaderboard score for 'You'
  const youRank = db.leaderboard.find(p => p.name === 'You');
  if (youRank) {
    youRank.points = db.profile.points;
  }
  // Resort leaderboard
  db.leaderboard.sort((a, b) => b.points - a.points);
  db.leaderboard.forEach((player, i) => {
    player.rank = i + 1;
  });

  const newLog = {
    id: `log-${Date.now()}`,
    timestamp,
    type,
    text: logText,
    co2Saved,
    co2Spent,
    points: pointsEarned
  };

  db.logs.push(newLog);
  writeDb(db);

  res.json({
    log: newLog,
    profile: db.profile,
    leaderboard: db.leaderboard,
    recentLogs: db.logs.slice(-5).reverse()
  });
});

// 4. Claim Action from Recommendations
app.post('/api/recommendations/claim', (req, res) => {
  const db = readDb();
  const { id } = req.body;

  const recommendation = db.recommendations.find(r => r.id === id);
  if (!recommendation) {
    return res.status(404).json({ error: 'Recommendation not found' });
  }

  if (recommendation.claimed) {
    return res.status(400).json({ error: 'Action already completed' });
  }

  recommendation.claimed = true;
  db.profile.points += recommendation.points;

  // Level up calculation
  const prevLevel = db.profile.level;
  db.profile.level = Math.floor(db.profile.points / 300) + 1;
  if (db.profile.level > prevLevel) {
    db.profile.badges.push(`Level ${db.profile.level} EcoStar`);
  }

  // Add custom badge if they complete specific items
  if (recommendation.category === 'Transportation' && !db.profile.badges.includes('Low-Carbon Commuter')) {
    db.profile.badges.push('Low-Carbon Commuter');
  } else if (recommendation.category === 'Energy' && !db.profile.badges.includes('Grid Saver')) {
    db.profile.badges.push('Grid Saver');
  }

  // Update leaderboard score for 'You'
  const youRank = db.leaderboard.find(p => p.name === 'You');
  if (youRank) {
    youRank.points = db.profile.points;
  }
  db.leaderboard.sort((a, b) => b.points - a.points);
  db.leaderboard.forEach((player, i) => player.rank = i + 1);

  // Add log record for completing challenge
  const timestamp = new Date().toISOString();
  const challengeLog = {
    id: `log-${Date.now()}`,
    timestamp,
    type: 'challenge',
    text: `Completed Challenge: "${recommendation.title}"`,
    co2Saved: recommendation.co2Saved / 10, // savings represented as 10% daily equivalent impact
    co2Spent: 0,
    points: recommendation.points
  };
  db.logs.push(challengeLog);

  writeDb(db);

  res.json({
    recommendation,
    profile: db.profile,
    leaderboard: db.leaderboard,
    recentLogs: db.logs.slice(-5).reverse(),
    recommendations: db.recommendations
  });
});

// 5. AI Eco-Coach Chatbot Engine
app.post('/api/chat', (req, res) => {
  const db = readDb();
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message content is required' });
  }

  const profile = db.profile || {
    name: 'Eco Explorer',
    baseline: 4700,
    breakdown: { Transportation: 1500, Energy: 1500, Diet: 1000, Consumption: 700 }
  };

  const highestCat = Object.keys(profile.breakdown).reduce((a, b) => 
    profile.breakdown[a] > profile.breakdown[b] ? a : b
  );

  const query = message.toLowerCase();
  let aiResponse = '';

  // AI Persona response generators
  if (query.includes('hello') || query.includes('hi ') || query.includes('hey')) {
    aiResponse = `### Hello, ${profile.name}! 🌍
I am your **AI Eco-Coach**. I analyze your current carbon footprint details and daily habits to offer personalized suggestions. 

Currently, your estimated carbon footprint is **${profile.baseline} kg CO2/year**, and your highest impact area is **${highestCat}**. 

What would you like to focus on today?
1. **Reduce transportation emissions** 🚲
2. **Optimize home energy usage** 💡
3. **Eat a more planet-friendly diet** 🥗
4. **Learn how to recycle/compost better** ♻️`;

  } else if (query.includes('transport') || query.includes('travel') || query.includes('car') || query.includes('fly') || query.includes('flight')) {
    aiResponse = `### Transportation Analytics & Insights 🚗✈️
Your transportation emissions are **${profile.breakdown.Transportation} kg CO2/year**. 

Here are the highest-impact steps you can take to lower this:
*   **Active Commuting**: Walking or cycling just **5 km** instead of driving a petrol car cuts **0.9 kg of CO2** *daily* and earns you **40 Eco-points** in EcoTrack!
*   **Public Transit**: Subways/trains are **65% more efficient** than personal fossil cars.
*   **Limit Flights**: One round-trip transcontinental flight generates about **900 kg CO2**—almost 20% of the target annual carbon footprint for an average human. Consider high-speed trains or offsets when possible.

**Eco-Coach Challenge**: Try logging a walk/cycle commute today using the **Tracker** tab to see your carbon bar drop!`;

  } else if (query.includes('energy') || query.includes('electricity') || query.includes('heat') || query.includes('ac') || query.includes('bulb')) {
    aiResponse = `### Home Energy Optimization 💡🔌
Your energy footprint is **${profile.breakdown.Energy} kg CO2/year**.

To maximize your efficiency:
1.  **Switch to LEDs**: They use **75% less energy** and last 25 times longer than incandescent bulbs. Claim our **Switch to LED Bulbs** challenge for **50 points**!
2.  **Cold Water Laundry**: About **75-90%** of washing machine energy goes into heating water. Washing at 30°C saves around **0.8 kg CO2** per load.
3.  **Unplug Standby Devices**: "Vampire energy" from electronics left plugged in on standby accounts for up to **10% of home electricity use**. Unplug gaming consoles, routers, and charges when on vacation.

*Tip: Consider asking your utility provider if they offer a 100% renewable power option.*`;

  } else if (query.includes('diet') || query.includes('food') || query.includes('meat') || query.includes('vegan') || query.includes('vegetarian') || query.includes('beef')) {
    aiResponse = `### Sustainable Nutrition & Diet 🥗🍔
Your diet emissions contribute **${profile.breakdown.Diet} kg CO2/year** to your total.

Animal agriculture is responsible for a massive portion of global greenhouse gases.
*   **Reducing Beef/Lamb**: Beef emits **5-10x more greenhouse gas** than poultry or fish, and **30x more** than lentils or tofu. Replacing beef with plant proteins just twice a week saves **150 kg CO2/year**.
*   **Reduce Food Waste**: Globally, **1/3rd of all food** is thrown away. This food rots in landfills and produces methane (a greenhouse gas 28x more potent than CO2). Planning meals and composting residues saves carbon!

Would you like some delicious plant-based recipes or meal-planning templates?`;

  } else if (query.includes('recycle') || query.includes('trash') || query.includes('waste') || query.includes('shopping') || query.includes('consumption')) {
    aiResponse = `### Circular Economy & Consumption ♻️🛍️
Your consumption footprint is **${profile.breakdown.Consumption} kg CO2/year**.

Here is how you can practice zero-waste principles:
*   **Refuse and Reuse**: Reusable cups, grocery bags, and straws prevent microplastics and manufacturing emissions.
*   **Thrift First**: Manufacturing one new cotton t-shirt uses **2,700 liters of water** and emits **7 kg CO2**. Thrifting prevents demand for fast-fashion production!
*   **Compost**: Turning organic waste into compost locks carbon back into soil and saves compostable landfill gases.

Try claiming the **Compost Organic Waste** challenge on your recommendations page!`;

  } else if (query.includes('status') || query.includes('my footprint') || query.includes('profile') || query.includes('how am i doing')) {
    const savings = db.logs.reduce((sum, l) => sum + (l.co2Saved || 0), 0);
    aiResponse = `### Your EcoTrack Progress Report 📊
Let's see how you're performing, **${profile.name}**:
*   **Baseline Annual Footprint**: \`${profile.baseline} kg CO2/year\`
*   **Current Reward Points**: \`${profile.points} pts\` (Level ${profile.level})
*   **Active Streaks**: \`${profile.streak} days\`
*   **Total CO2 Saved so far**: \`${savings.toFixed(1)} kg CO2\`

Your highest emission focus is still **${highestCat}**. I suggest logging your actions daily to maintain your green streak and climb the leaderboard!`;

  } else {
    // Standard response if not matched
    aiResponse = `### Helpful Carbon Reduction Tips 🌿
Thanks for your question! As your **Eco-Coach**, I suggest looking at the biggest contributors to carbon emissions:
1. **Reduce driving single-occupancy vehicles** by choosing carpools, walking, cycling, or transit.
2. **Transition home energy** to heat pumps, solar, and LED lighting.
3. **Incorporate more plant-based ingredients** into your meals (cutting meat intake is the single biggest lifestyle change to lower environmental footprint).
4. **Consume mindfully** by repairing items, buying second-hand, and sorting waste properly.

Feel free to ask specific questions like:
- *"How can I lower my transport footprint?"*
- *"Why is beef high in carbon footprint?"*
- *"Tell me details about energy savings."*`;
  }

  res.json({
    response: aiResponse
  });
});

app.listen(PORT, () => {
  console.log(`EcoTrack AI backend listening on port ${PORT}`);
});
