import React, { useState, useEffect } from 'react';
import { BeautyAnalysisResult } from '../types';
import { AnalysisCharts } from './AnalysisCharts';
import { RoutineStep } from './RoutineStep';
import { Button } from './Button';
import { visualizeLook } from '../services/geminiService';
import { Wand2, ScanFace, Sun, Moon, Info, X, Palette, Droplets, Sparkles, Calendar, TrendingUp, AlertCircle, Check, Trophy, Flame } from 'lucide-react';

interface Props {
  analysis: BeautyAnalysisResult;
  userImage: string;
  onReset: () => void;
}

const FaceShapeIcon = ({ shape }: { shape: string }) => {
  const s = shape?.toLowerCase() || 'oval';
  let d = "";
  
  // Simple path definitions for common face shapes (100x100 viewBox)
  if (s.includes('round')) {
    d = "M50 15 A 35 35 0 1 1 49.9 15 Z";
  } else if (s.includes('square')) {
     d = "M20 20 H80 Q85 20 85 25 V75 Q85 80 80 80 H20 Q15 80 15 75 V25 Q15 20 20 20 Z";
  } else if (s.includes('diamond')) {
     d = "M50 10 L80 40 L50 90 L20 40 Z";
  } else if (s.includes('heart')) {
     d = "M50 30 Q35 10 20 10 Q5 10 5 30 Q5 55 50 90 Q95 55 95 30 Q95 10 80 10 Q65 10 50 30 Z";
  } else if (s.includes('oblong') || s.includes('rect')) {
     d = "M25 15 H75 Q80 15 80 20 V80 Q80 85 75 85 H25 Q20 85 20 80 V20 Q20 15 25 15 Z";
  } else {
    // Oval (default)
    d = "M50 10 C75 10 85 30 85 50 C85 75 70 90 50 90 C30 90 15 75 15 50 C15 30 25 10 50 10 Z";
  }

  return (
    <div className="w-full h-full relative flex items-center justify-center p-1">
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
        {/* Fill */}
        <path d={d} className="fill-slate-800/80 stroke-rose-400/50 stroke-1" />
        {/* Highlight/Contour lines concept */}
        <path d={d} className="fill-none stroke-rose-400 stroke-2" vectorEffect="non-scaling-stroke" />
        
        {/* Geometric Guides */}
        <line x1="50" y1="10" x2="50" y2="90" className="stroke-rose-500/20 stroke-1" strokeDasharray="4 2" />
        <line x1="20" y1="50" x2="80" y2="50" className="stroke-rose-500/20 stroke-1" strokeDasharray="4 2" />
      </svg>
    </div>
  );
};

// Helper for local date string YYYY-MM-DD
const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const AnalysisDashboard: React.FC<Props> = ({ analysis, userImage, onReset }) => {
  const [activeTab, setActiveTab] = useState<'skincare' | 'makeup'>('makeup');
  const [visualizedImage, setVisualizedImage] = useState<string | null>(null);
  const [isVisualizing, setIsVisualizing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  
  // Tracker State
  const [completedDates, setCompletedDates] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);

  // Load tracker data on mount
  useEffect(() => {
    const saved = localStorage.getItem('makeup_tracker_logs');
    if (saved) {
      setCompletedDates(JSON.parse(saved));
    }
  }, []);

  // Save and Calculate Streak whenever dates change
  useEffect(() => {
    localStorage.setItem('makeup_tracker_logs', JSON.stringify(completedDates));
    
    // Calculate Streak using local time dates
    const today = new Date();
    const todayStr = formatDate(today);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayStr = formatDate(yesterday);

    // Current Streak Logic
    let currentStreak = 0;
    
    // Check if the chain is active (logged today or yesterday)
    // If not, streak is broken, unless user hasn't started yet (streak 0)
    // Note: We don't want to reset streak to 0 if they just haven't logged *today* yet, 
    // but they did yesterday.
    
    let checkDate = new Date(today);
    
    // If today is NOT completed, we must check if yesterday was completed to sustain the streak
    if (!completedDates.includes(todayStr)) {
        if (!completedDates.includes(yesterdayStr)) {
            setStreak(0);
            return;
        }
        // Start counting from yesterday
        checkDate.setDate(checkDate.getDate() - 1);
    }

    // Count backwards
    while (true) {
        const dateStr = formatDate(checkDate);
        if (completedDates.includes(dateStr)) {
            currentStreak++;
            checkDate.setDate(checkDate.getDate() - 1);
        } else {
            break;
        }
    }
    setStreak(currentStreak);
  }, [completedDates]);

  const toggleDate = (dateStr: string) => {
    setCompletedDates(prev => {
      if (prev.includes(dateStr)) {
        return prev.filter(d => d !== dateStr);
      } else {
        return [...prev, dateStr];
      }
    });
  };

  const handleVisualize = async () => {
    setIsVisualizing(true);
    try {
      // Extract mime type and base64 data correctly
      const [header, base64Data] = userImage.split(',');
      const mimeType = header.split(':')[1].split(';')[0];
      
      const result = await visualizeLook(base64Data, mimeType, analysis);
      setVisualizedImage(result);
      setShowModal(true);
    } catch (e) {
      console.error(e);
      alert("Visualization temporarily unavailable. Please try again.");
    } finally {
      setIsVisualizing(false);
    }
  };

  // Generate last 14 days for calendar view
  const calendarDays = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    const dateStr = formatDate(d);
    return {
      dateObj: d,
      dateStr: dateStr,
      dayName: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
      dayNum: d.getDate(),
      isToday: dateStr === formatDate(new Date())
    };
  });

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-serif text-white mb-2">Your Beauty Blueprint</h2>
          <p className="text-slate-400">Analysis complete. Here is your personalized regimen.</p>
        </div>
        <Button variant="secondary" onClick={onReset}>New Scan</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Face Profile */}
        <div className="space-y-6">
          {/* Image Card */}
          <div className="bg-slate-800 rounded-3xl p-4 shadow-xl border border-slate-700">
            <div className="relative aspect-[3/4] rounded-2xl overflow-hidden mb-4 group">
              <img src={userImage} alt="User" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent flex flex-col justify-end p-6">
                <div className="flex items-center gap-2 mb-2">
                   <ScanFace className="text-rose-400" />
                   <span className="text-white font-medium">{analysis.architecture.faceShape} Shape</span>
                </div>
                <div className="flex items-center gap-2">
                   <div className="w-3 h-3 rounded-full bg-amber-400" />
                   <span className="text-slate-200 text-sm">{analysis.skinProfile.undertone} Undertone</span>
                </div>
              </div>
            </div>
            
            <div className="relative group w-full">
              <Button 
                className="w-full" 
                onClick={handleVisualize} 
                loading={isVisualizing}
                disabled={isVisualizing}
              >
                <Wand2 className="w-4 h-4 mr-2" />
                {visualizedImage ? 'View Virtual Try-On' : 'Visualize This Look'}
              </Button>
              
              {!visualizedImage && !isVisualizing && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-64 p-3 bg-slate-900 text-slate-300 text-xs rounded-xl border border-slate-700 shadow-2xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 pointer-events-none text-center z-50">
                  <div className="flex items-center justify-center gap-1.5 mb-1.5 text-rose-400 font-bold uppercase tracking-wider text-[10px]">
                    <Sparkles className="w-3 h-3" />
                    AI Simulation
                  </div>
                  <p className="leading-relaxed">This feature uses generative AI to simulate the recommended makeup look on your photo. Generation may take a moment.</p>
                  <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-8 border-transparent border-t-slate-900"></div>
                </div>
              )}
            </div>
          </div>

          {/* Key Stats */}
          <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
            <h3 className="text-white font-medium mb-4 flex items-center gap-2">
              <Info className="w-4 h-4 text-rose-400" />
              Key Observations
            </h3>
            <div className="space-y-3">
              {analysis.skinProfile.concerns.map((concern, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-slate-400 capitalize">{concern}</span>
                  <span className="text-rose-300 bg-rose-500/10 px-2 py-1 rounded">Detected</span>
                </div>
              ))}
              
              <div className="pt-4 border-t border-slate-700 mt-2">
                 <div className="flex gap-4">
                    <div className="shrink-0 w-16 h-20 bg-slate-900 rounded-lg border border-slate-700 flex flex-col items-center justify-center gap-1 p-1">
                        <FaceShapeIcon shape={analysis.architecture.faceShape} />
                        <span className="text-[9px] text-slate-500 uppercase font-bold text-center leading-none pb-1">{analysis.architecture.faceShape}</span>
                    </div>
                    <div>
                         <span className="text-slate-500 block text-xs uppercase tracking-wide mb-1">Architecture Note</span>
                         <p className="text-sm text-slate-300 leading-relaxed">
                           {analysis.architecture.contourPlacement}
                         </p>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Charts & Deep Dive */}
        <div className="space-y-6">
           <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
             <div className="flex justify-between items-center mb-4">
               <h3 className="text-xl font-serif text-white">Skin Morphology</h3>
               <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide 
                 ${analysis.skinProfile.type === 'Oily' ? 'bg-amber-500/20 text-amber-400' : 'bg-blue-500/20 text-blue-400'}`}>
                 {analysis.skinProfile.type}
               </span>
             </div>
             <AnalysisCharts profile={analysis.skinProfile} />
             <div className="mt-4 p-4 bg-slate-900/50 rounded-xl">
               <p className="text-slate-300 text-sm italic">"{analysis.summary}"</p>
             </div>
           </div>

           {/* Consistency Forecast & Interactive Tracker */}
           {analysis.prognosis && analysis.prognosis.length > 0 && (
             <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                   <TrendingUp className="w-24 h-24 text-rose-400" />
                </div>
                
                <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2 relative z-10">
                   <Calendar className="w-4 h-4 text-rose-400" />
                   Consistency Tracker
                </h3>

                {/* Interactive Calendar Strip */}
                <div className="relative z-10 mb-8">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Daily Check-in</span>
                    <div className="flex items-center gap-1.5 text-rose-400 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20">
                      <Flame className="w-3.5 h-3.5 fill-rose-500" />
                      <span className="text-xs font-bold">{streak} Day Streak</span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center gap-1 overflow-x-auto pb-4 scrollbar-hide mask-fade-sides">
                    {calendarDays.map((day) => {
                      const isCompleted = completedDates.includes(day.dateStr);
                      
                      return (
                        <button
                          key={day.dateStr}
                          onClick={() => toggleDate(day.dateStr)}
                          className={`flex flex-col items-center justify-center min-w-[38px] h-[60px] rounded-2xl transition-all duration-300 border relative group
                            ${day.isToday ? 'ring-2 ring-rose-400 ring-offset-2 ring-offset-slate-900 z-10 scale-105' : 'scale-100'}
                            ${isCompleted 
                              ? 'bg-gradient-to-b from-rose-500 to-rose-600 border-rose-400 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)]' 
                              : 'bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-600 hover:text-slate-300 hover:bg-slate-750'
                            }`}
                        >
                          <span className="text-[9px] font-bold uppercase tracking-wider opacity-80 mb-0.5">{day.dayName}</span>
                          
                          {isCompleted ? (
                             <div className="animate-in zoom-in duration-300">
                                <Check className="w-5 h-5" strokeWidth={3} />
                             </div>
                          ) : (
                             <span className={`text-base font-bold ${day.isToday ? 'text-white' : ''}`}>{day.dayNum}</span>
                          )}
                          
                          {day.isToday && !isCompleted && (
                             <div className="absolute -bottom-1 w-1 h-1 bg-rose-500 rounded-full animate-pulse" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Progress Bars aligned with Prognosis */}
                <div className="space-y-5 relative z-10">
                   {analysis.prognosis.map((prog, i) => {
                      const targetDays = prog.timeline === '1 Week' ? 7 : 30;
                      const percentage = Math.min((streak / targetDays) * 100, 100);
                      const isTargetMet = streak >= targetDays;
                      
                      return (
                        <div key={i} className="bg-slate-950/50 rounded-xl p-4 border border-slate-700/50">
                           <div className="flex justify-between items-end mb-2">
                              <div className="flex items-center gap-2">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${isTargetMet ? 'bg-green-500 text-white' : 'bg-rose-500 text-white'}`}>
                                   {prog.timeline}
                                </span>
                                <span className="text-xs text-slate-300 font-medium">Goal</span>
                              </div>
                              <span className={`text-xs font-bold ${isTargetMet ? 'text-green-400' : 'text-rose-400'}`}>
                                {isTargetMet ? 'Goal Met!' : `${Math.round(percentage)}%`}
                              </span>
                           </div>
                           
                           {/* Progress Bar */}
                           <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden mb-3">
                              <div 
                                className={`h-full transition-all duration-1000 ease-out ${isTargetMet ? 'bg-green-500' : 'bg-gradient-to-r from-rose-500 to-amber-500'}`}
                                style={{ width: `${percentage}%` }}
                              />
                           </div>

                           <p className="text-sm text-white font-serif mb-2">{prog.expectedResult}</p>
                           <div className="flex items-start gap-2 text-xs text-slate-400 bg-slate-800/50 p-2 rounded-lg">
                              <AlertCircle className="w-3 h-3 text-amber-400 shrink-0 mt-0.5" />
                              <span><strong className="text-amber-400">Vital:</strong> {prog.importance}</span>
                           </div>
                        </div>
                      );
                   })}
                </div>
             </div>
           )}

           {/* Chromatic Analysis & Correction Panel */}
           <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
             <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
               <Palette className="w-4 h-4 text-rose-400" />
               Chromatic Analysis
             </h3>
             
             {/* Color Correction Grid */}
             {analysis.colorCorrection && analysis.colorCorrection.length > 0 && (
               <div className="grid grid-cols-2 gap-3 mb-6">
                 {analysis.colorCorrection.map((item, i) => (
                   <div key={i} className="flex flex-col bg-slate-900 rounded-xl border border-slate-700 overflow-hidden shadow-sm hover:border-slate-600 transition-colors group">
                     {/* Color Swatch Area */}
                     <div 
                        className="h-20 w-full relative"
                        style={{ backgroundColor: item.hexColor }}
                     >
                       <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                           <span className="text-[10px] font-mono bg-black/60 text-white px-1.5 py-0.5 rounded backdrop-blur-sm">
                             {item.hexColor}
                           </span>
                       </div>
                     </div>
                     
                     {/* Content Area */}
                     <div className="p-3 flex-1 flex flex-col">
                        <div className="mb-2">
                           <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5 block">{item.concern}</span>
                           <h4 className="text-slate-100 font-medium text-sm leading-tight">{item.productName}</h4>
                        </div>
                        
                        <p className="text-xs text-slate-400 mb-3 line-clamp-2 leading-relaxed">
                          {item.reason}
                        </p>
                        
                        <div className="mt-auto pt-2 border-t border-slate-800">
                          <p className="text-[10px] text-slate-500 flex items-start gap-1.5">
                            <span className="text-rose-500 font-bold">Use:</span>
                            {item.usageTip}
                          </p>
                        </div>
                     </div>
                   </div>
                 ))}
               </div>
             )}
             
             {/* Foundation Shades */}
             {analysis.foundationShades && analysis.foundationShades.length > 0 && (
                <div className="pt-5 mt-5 border-t border-slate-700/50">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Droplets className="w-3 h-3 text-rose-400" />
                    Foundation Match
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    {analysis.foundationShades.map((shade, i) => (
                      <div key={i} className="flex items-start gap-4 bg-slate-900/60 p-4 rounded-xl border border-slate-700/50 hover:border-slate-600 transition-colors">
                          <div className="relative shrink-0 group cursor-help">
                            <div 
                              className="w-12 h-12 rounded-full border-2 border-slate-600 shadow-lg ring-2 ring-slate-800 ring-offset-2 ring-offset-slate-900"
                              style={{ backgroundColor: shade.hexColor }}
                            />
                            <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-black/90 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none font-mono z-10">
                              {shade.hexColor}
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h5 className="text-white font-medium truncate pr-2">{shade.name}</h5>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed border-l-2 border-slate-700 pl-2">
                              {shade.reason}
                            </p>
                          </div>
                      </div>
                    ))}
                  </div>
                </div>
             )}
           </div>

           <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
              <h3 className="text-lg font-medium text-white mb-3">Longevity Hack</h3>
              <div className="bg-gradient-to-r from-purple-900/30 to-rose-900/30 p-4 rounded-xl border border-purple-500/20">
                <p className="text-purple-200 text-sm font-medium leading-relaxed">
                  {analysis.longevityHack}
                </p>
              </div>
           </div>
        </div>

        {/* Right: Routine */}
        <div className="bg-slate-800 rounded-3xl p-6 border border-slate-700 h-fit">
          <div className="flex items-center justify-between mb-6 bg-slate-900/50 p-1 rounded-full">
            <button 
              onClick={() => setActiveTab('skincare')}
              className={`flex-1 py-2 px-4 rounded-full text-sm font-medium transition-all ${activeTab === 'skincare' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'}`}
            >
              <div className="flex items-center justify-center gap-2">
                <Sun className="w-4 h-4" /> Skincare
              </div>
            </button>
            <button 
              onClick={() => setActiveTab('makeup')}
              className={`flex-1 py-2 px-4 rounded-full text-sm font-medium transition-all ${activeTab === 'makeup' ? 'bg-rose-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
            >
              <div className="flex items-center justify-center gap-2">
                <Moon className="w-4 h-4" /> Makeup
              </div>
            </button>
          </div>

          <div className="space-y-0">
             {(activeTab === 'skincare' ? analysis.routine.skincare : analysis.routine.makeup).map((product, i) => (
               <RoutineStep key={i} product={product} index={i} type={activeTab} />
             ))}
          </div>
          
          <div className="mt-8 pt-6 border-t border-slate-700">
             <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">Application Techniques</h4>
             <ul className="space-y-2">
               {analysis.routine.techniqueTips.map((tip, i) => (
                 <li key={i} className="text-sm text-slate-300 pl-4 relative before:absolute before:left-0 before:top-2 before:w-1.5 before:h-1.5 before:bg-rose-500 before:rounded-full">
                   {tip}
                 </li>
               ))}
             </ul>
          </div>
        </div>
      </div>

      {/* Modal for Try-On */}
      {showModal && visualizedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 rounded-2xl max-w-2xl w-full p-2 relative border border-slate-700 shadow-2xl">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-black/70 p-2 rounded-full text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="grid grid-cols-2 gap-2 h-[500px]">
               <div className="relative rounded-xl overflow-hidden">
                 <div className="absolute top-3 left-3 bg-black/60 px-3 py-1 rounded text-xs font-medium text-white">Before</div>
                 <img src={userImage} className="w-full h-full object-cover" alt="Before" />
               </div>
               <div className="relative rounded-xl overflow-hidden">
                 <div className="absolute top-3 left-3 bg-rose-600/90 px-3 py-1 rounded text-xs font-medium text-white">MakeUp AI Prediction</div>
                 <img src={visualizedImage} className="w-full h-full object-cover" alt="After" />
               </div>
            </div>
            <div className="p-4 text-center">
              <h3 className="text-white font-serif text-xl">Your Virtual Glow Up</h3>
              <p className="text-slate-400 text-sm mt-1">Generated by Gemini 2.5 Image Model</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};