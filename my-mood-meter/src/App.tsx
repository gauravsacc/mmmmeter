
import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// --- DATABASE CONFIGURATION ---
// Replace these with your actual keys from Supabase Settings > API
const SUPABASE_URL = 'https://lcrusfkgvlpmaaxtukhc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxjcnVzZmtndmxwbWFheHR1a2hjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAwNjIzMjYsImV4cCI6MjA4NTYzODMyNn0.2WrvQ7IPaWcijTxTQAKI7xBamm1FAMQctVyK75EXUX8';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

interface Mood {
  x: number;
  y: number;
  label: string;
  color: string;
  count?: number; // Total number of votes
}

export default function App() {
  const [communityMood, setCommunityMood] = useState<Mood>({ x: 0, y: 0, label: 'Neutral', color: '#666', count: 0 });
  const [userSelection, setUserSelection] = useState<{x: number, y: number} | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasVoted, setHasVoted] = useState(false);

  // 1. Logic to determine color and label
  const getMoodDetails = (x: number, y: number) => {
    if (x >= 0 && y >= 0) return { color: '#facc15', label: 'Happy/Excited' };
    if (x < 0 && y >= 0) return { color: '#ef4444', label: 'Angry/Anxious' };
    if (x < 0 && y < 0) return { color: '#3b82f6', label: 'Sad/Bored' };
    return { color: '#22c55e', label: 'Calm/Serene' };
  };

  // 2. Fetch and Average the data
  const fetchAndCalculateAverage = async () => {
    const { data, error } = await supabase
      .from('mood_status')
      .select('x, y');

    if (data && data.length > 0) {
      const totalX = data.reduce((sum, row) => sum + row.x, 0);
      const totalY = data.reduce((sum, row) => sum + row.y, 0);
      const avgX = totalX / data.length;
      const avgY = totalY / data.length;
      
      const { color, label } = getMoodDetails(avgX, avgY);
      setCommunityMood({ x: avgX, y: avgY, label, color, count: data.length });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAndCalculateAverage();
  }, []);

  // 3. Handle Voting
  const handleGridClick = async (e: React.MouseEvent<HTMLDivElement>) => {
    if (hasVoted) return; // Prevent double-voting in one session

    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 200 - 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * -200 + 100);

    setUserSelection({ x, y });
    setHasVoted(false);

    const { label } = getMoodDetails(x, y);

    // INSERT a new record instead of updating
    const { error } = await supabase
      .from('mood_status')
      .insert([{ x, y, label }]);

    if (error) {
      console.error("Error voting:", error.message);
      setHasVoted(false);
    } else {
      // Refresh the average immediately
      fetchAndCalculateAverage();
    }
  };

  if (loading) return <div style={{ color: 'white', textAlign: 'center', marginTop: '50px' }}>Analyzing Public Mood...</div>;

  return (
    <div style={{ 
      display: 'flex', flexDirection: 'column', alignItems: 'center', 
      justifyContent: 'center', minHeight: '100vh', backgroundColor: '#0f172a',
      color: 'white', fontFamily: 'system-ui, sans-serif', padding: '20px' 
    }}>
      <h1 style={{ marginBottom: '5px' }}>Matt Mood Meter</h1>
      <p style={{ opacity: 0.7, marginBottom: '20px' }}>Based on {communityMood.count} total votes</p>
      
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <span style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Matt Feels:</span>
        <h2 style={{ color: communityMood.color, margin: '5px 0' }}>{communityMood.label}</h2>
      </div>

      {/* The Interactive Grid */}
      <div 
        onClick={handleGridClick}
        style={{
          width: '350px', height: '350px', position: 'relative',
          cursor: hasVoted ? 'default' : 'crosshair',
          border: '2px solid rgba(255,255,255,0.1)', borderRadius: '16px',
          display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr',
          overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.3)'
        }}
      >
        <div style={{ backgroundColor: '#ef4444', opacity: 0.6 }}></div>
        <div style={{ backgroundColor: '#facc15', opacity: 0.6 }}></div>
        <div style={{ backgroundColor: '#3b82f6', opacity: 0.6 }}></div>
        <div style={{ backgroundColor: '#22c55e', opacity: 0.6 }}></div>

        {/* Community Average Dot (The Big One) */}
        <div style={{
          position: 'absolute',
          left: `${((communityMood.x + 100) / 200) * 100}%`,
          top: `${((100 - communityMood.y) / 200) * 100}%`,
          width: '24px', height: '24px', backgroundColor: communityMood.color,
          borderRadius: '50%', border: '4px solid white',
          transform: 'translate(-50%, -50%)', transition: 'all 0.5s ease-in-out',
          boxShadow: '0 0 20px rgba(255,255,255,0.5)', zIndex: 2
        }} />

        {/* User's Specific Selection (The Small One) */}
        {userSelection && (
          <div style={{
            position: 'absolute',
            left: `${((userSelection.x + 100) / 200) * 100}%`,
            top: `${((100 - userSelection.y) / 200) * 100}%`,
            width: '10px', height: '10px', backgroundColor: 'white',
            borderRadius: '50%', transform: 'translate(-50%, -50%)',
            zIndex: 3, border: '1px solid black'
          }} />
        )}
        
        {/* Visual Axis Labels */}
        <div style={{ position: 'absolute', top: '10px', left: '50%', transform: 'translateX(-50%)', fontSize: '10px', fontWeight: 'bold' }}>HIGH ENERGY</div>
        <div style={{ position: 'absolute', bottom: '10px', left: '50%', transform: 'translateX(-50%)', fontSize: '10px', fontWeight: 'bold' }}>LOW ENERGY</div>
      </div>

      <div style={{ marginTop: '30px', padding: '15px', borderRadius: '12px', backgroundColor: 'rgba(255,255,255,0.05)', maxWidth: '350px', textAlign: 'center' }}>
        {hasVoted 
          ? "Thank you for sharing Matt mood! The big dot shows Matt's Mood average." 
          : "How is Matt feeling right now?"}
      </div>
    </div>
  );
}
