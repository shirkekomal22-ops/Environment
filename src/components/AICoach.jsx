import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Loader } from 'lucide-react';
const API_URL = import.meta.env.VITE_API_URL || '';
export default function AICoach({ profile }) {
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: `### Welcome, ${profile?.name || 'Eco Explorer'}! 🌍
I am your **AI Eco-Coach**. I analyze your current carbon footprint details and daily habits to offer personalized suggestions. 

Currently, your estimated carbon footprint is **${profile?.baseline || 4700} kg CO2/year**, and your highest impact area is **${profile ? Object.keys(profile.breakdown).reduce((a, b) => profile.breakdown[a] > profile.breakdown[b] ? a : b) : 'Transportation'}**. 

What would you like to focus on today?
- *Reduce transportation emissions* 🚲
- *Optimize home energy usage* 💡
- *Eat a more planet-friendly diet* 🥗
- *Learn how to recycle/compost better* ♻️`
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const scrollChat = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollChat();
  }, [messages, loading]);

  const handleSend = async (text) => {
    const query = text.trim();
    if (!query) return;

    // Add user message
    setMessages(prev => [...prev, { sender: 'user', text: query }]);
    setInputVal('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query })
      });
      const data = await res.json();
      if (res.ok) {
        setMessages(prev => [...prev, { sender: 'ai', text: data.response }]);
      } else {
        setMessages(prev => [...prev, { sender: 'ai', text: 'Sorry, I encountered an error processing your query. Please check your backend connection.' }]);
      }
    } catch (error) {
      console.error('Error talking to Eco-Coach:', error);
      setMessages(prev => [...prev, { sender: 'ai', text: 'Could not connect to Eco-Coach server. Please verify the server is running.' }]);
    } finally {
      setLoading(false);
    }
  };

  // Basic custom markdown parser to convert response strings to visual components
  const formatMarkdown = (text) => {
    return text.split('\n').map((line, idx) => {
      // Headers
      if (line.startsWith('### ')) {
        return <h3 key={idx} style={{ marginTop: '0.5rem', marginBottom: '0.5rem', fontSize: '1.15rem' }}>{line.replace('### ', '')}</h3>;
      }
      if (line.startsWith('## ')) {
        return <h4 key={idx} style={{ marginTop: '0.5rem', marginBottom: '0.5rem', fontSize: '1.25rem' }}>{line.replace('## ', '')}</h4>;
      }

      // Bullets
      if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
        const cleanText = line.replace(/^\s*[\*\-]\s+/, '');
        return <li key={idx} style={{ marginLeft: '1.25rem', marginBottom: '0.25rem' }}>{parseInlineFormatting(cleanText)}</li>;
      }
      if (/^\s*\d+\.\s+/.test(line.trim())) {
        const cleanText = line.replace(/^\s*\d+\.\s+/, '');
        return <li key={idx} style={{ marginLeft: '1.25rem', marginBottom: '0.25rem', listStyleType: 'decimal' }}>{parseInlineFormatting(cleanText)}</li>;
      }

      // Empty space
      if (!line.trim()) {
        return <div key={idx} style={{ height: '0.5rem' }}></div>;
      }

      // Normal paragraph
      return <p key={idx} style={{ marginBottom: '0.5rem' }}>{parseInlineFormatting(line)}</p>;
    });
  };

  const parseInlineFormatting = (text) => {
    // Parse bold (**text**) and code (`code`)
    const parts = [];
    let currentIdx = 0;

    // Regex for both ** and `
    const regex = /(\*\*|`)(.*?)\1/g;
    let match;

    while ((match = regex.exec(text)) !== null) {
      const matchIdx = match.index;
      // Text before match
      if (matchIdx > currentIdx) {
        parts.push(text.substring(currentIdx, matchIdx));
      }

      const type = match[1];
      const content = match[2];

      if (type === '**') {
        parts.push(<strong key={matchIdx} style={{ color: 'var(--primary)' }}>{content}</strong>);
      } else if (type === '`') {
        parts.push(<code key={matchIdx} style={{
          background: 'rgba(255,255,255,0.06)',
          padding: '0.15rem 0.35rem',
          borderRadius: '4px',
          fontFamily: 'monospace',
          fontSize: '0.9em',
          color: '#E2E8F0'
        }}>{content}</code>);
      }

      currentIdx = regex.lastIndex;
    }

    if (currentIdx < text.length) {
      parts.push(text.substring(currentIdx));
    }

    return parts.length > 0 ? parts : text;
  };

  const suggestedPrompts = [
    'How can I lower my transport footprint?',
    'Tell me details about energy savings.',
    'Why is beef high in carbon footprint?',
    'How am I doing?'
  ];

  return (
    <div className="ai-coach-container">
      <div className="chat-box">
        {messages.map((msg, i) => (
          <div key={i} className={`chat-bubble ${msg.sender}`}>
            {msg.sender === 'ai' ? (
              <div>{formatMarkdown(msg.text)}</div>
            ) : (
              <p>{msg.text}</p>
            )}
          </div>
        ))}
        {loading && (
          <div className="chat-bubble ai" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Loader className="animate-spin" size={16} style={{ animation: 'spin 1.5s linear infinite' }} />
            <span>Eco-Coach is thinking...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', padding: '0.75rem 1.25rem 0 1.25rem', background: 'var(--bg-secondary)', borderLeft: '1px solid var(--border-color)', borderRight: '1px solid var(--border-color)' }}>
        <div className="suggested-prompts">
          {suggestedPrompts.map((prompt) => (
            <button
              key={prompt}
              className="prompt-chip"
              onClick={() => handleSend(prompt)}
              disabled={loading}
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      <div className="chat-input-row">
        <input
          type="text"
          className="input-field"
          placeholder="Ask Eco-Coach about carbon savings, recipes, commutes..."
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend(inputVal)}
          disabled={loading}
        />
        <button
          className="btn btn-primary"
          onClick={() => handleSend(inputVal)}
          disabled={loading || !inputVal.trim()}
        >
          <Send size={16} />
        </button>
      </div>

      {/* Keyframe inject for spinning loader icon */}
      <style>{`
        @keyframes spin {
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
