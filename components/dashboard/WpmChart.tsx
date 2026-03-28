"use client";

import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { supabase } from "@/utils/supabase/client";

export default function WpmChart() {
  const [data, setData] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    async function loadData() {
      if (supabase) {
        const { data: dbData } = await supabase.from('matches').select('*').order('created_at', { ascending: true }).limit(20);
        if (dbData && dbData.length > 0) {
          setData(dbData.map((d, i) => ({ name: `T${i+1}`, wpm: d.wpm })));
          return;
        }
      }
      
      // Fallback to local storage
      const local = JSON.parse(localStorage.getItem('match_history') || '[]');
      if (local.length > 0) {
        setData(local.slice(-20).map((d: any, i: number) => ({ name: `T${i+1}`, wpm: d.netWpm || d.wpm || 0 })));
      } else {
        // Mock data so the graph doesn't look completely empty if brand new
        setData([
          { name: "1", wpm: 50 },
          { name: "2", wpm: 55 },
          { name: "3", wpm: 52 },
          { name: "4", wpm: 60 },
          { name: "5", wpm: 65 }
        ]);
      }
    }
    loadData();
  }, []);

  if (!mounted) return null;

  return (
    <div style={{ width: '100%', height: 260, marginTop: '1rem', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px', padding: '1rem' }}>
      <h3 style={{ marginBottom: '1rem', color: 'var(--color-text-muted)', fontSize: '0.9rem', paddingLeft: '1rem' }}>WPM Progression (Last 20 Tests)</h3>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorWpm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.4}/>
              <stop offset="95%" stopColor="#00f0ff" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <XAxis dataKey="name" stroke="#444" tick={{fill: '#888', fontSize: 11}} axisLine={false} tickLine={false} />
          <YAxis stroke="#444" tick={{fill: '#888', fontSize: 11}} axisLine={false} tickLine={false} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#161617', border: '1px solid #333', borderRadius: '6px' }}
            itemStyle={{ color: '#00f0ff' }}
          />
          <Area type="monotone" dataKey="wpm" stroke="#00f0ff" strokeWidth={2} fillOpacity={1} fill="url(#colorWpm)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
