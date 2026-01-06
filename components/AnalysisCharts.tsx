import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { SkinProfile } from '../types';

interface AnalysisChartsProps {
  profile: SkinProfile;
}

export const AnalysisCharts: React.FC<AnalysisChartsProps> = ({ profile }) => {
  // Normalize data for chart
  const data = [
    { subject: 'Hydration', A: profile.hydrationLevel, fullMark: 100 },
    { subject: 'Sensitivity', A: profile.sensitivityLevel, fullMark: 100 },
    { subject: 'Oil Control', A: profile.type === 'Oily' ? 30 : (profile.type === 'Dry' ? 90 : 60), fullMark: 100 },
    { subject: 'Texture', A: 75, fullMark: 100 }, // Simulated metric for chart balance
    { subject: 'Elasticity', A: 80, fullMark: 100 }, // Simulated metric
  ];

  return (
    <div className="w-full h-[300px] bg-slate-900/50 rounded-2xl p-4 border border-slate-800">
      <h3 className="text-center text-slate-400 text-sm mb-2 font-medium tracking-wider uppercase">Skin Vitality Matrix</h3>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="#334155" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
          <Radar
            name="Skin Health"
            dataKey="A"
            stroke="#ec4899"
            strokeWidth={2}
            fill="#ec4899"
            fillOpacity={0.3}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};