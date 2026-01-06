import React, { useState } from 'react';
import { ProductRecommendation } from '../types';
import { 
  CheckCircle2, 
  Droplets, 
  Sparkles, 
  Paintbrush, 
  Sun, 
  Eye, 
  FlaskConical, 
  ShieldCheck, 
  SprayCan,
  Waves, 
  Feather, 
  Zap, 
  Pipette, 
  Eraser,
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface RoutineStepProps {
  product: ProductRecommendation;
  index: number;
  type: 'skincare' | 'makeup';
}

const getCategoryIcon = (type: 'skincare' | 'makeup', category: string) => {
  const cat = category.toLowerCase();
  
  if (type === 'skincare') {
    if (cat.includes('cleanse') || cat.includes('wash')) return <Sparkles size={20} />;
    if (cat.includes('toner') || cat.includes('essence') || cat.includes('mist')) return <Waves size={20} />;
    if (cat.includes('serum') || cat.includes('ampoule') || cat.includes('acid')) return <Pipette size={20} />;
    if (cat.includes('eye')) return <Eye size={20} />;
    if (cat.includes('moistur') || cat.includes('cream') || cat.includes('lotion') || cat.includes('hydrat')) return <Droplets size={20} />;
    if (cat.includes('sun') || cat.includes('spf') || cat.includes('protect')) return <ShieldCheck size={20} />;
    return <Sparkles size={20} />;
  } else {
    // Makeup specific logic
    if (cat.includes('prime') || cat.includes('base')) return <Eraser size={20} />;
    if (cat.includes('foundat') || cat.includes('skin') || cat.includes('tint')) return <Droplets size={20} />;
    if (cat.includes('eye') || cat.includes('shadow') || cat.includes('liner') || cat.includes('mascara')) return <Eye size={20} />;
    if (cat.includes('brow')) return <Feather size={20} />;
    if (cat.includes('set') || cat.includes('spray')) return <SprayCan size={20} />;
    return <Paintbrush size={20} />;
  }
};

export const RoutineStep: React.FC<RoutineStepProps> = ({ product, index, type }) => {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="group relative pl-12 pb-16 border-l-2 border-slate-800 last:border-l-0 last:pb-0">
      <div className={`absolute -left-[20px] top-0 w-10 h-10 rounded-full border-4 border-slate-900 flex items-center justify-center shadow-lg z-10 transition-transform group-hover:scale-110
        ${type === 'skincare' ? 'bg-cyan-900 text-cyan-300' : 'bg-rose-900 text-rose-300'}`}>
        {getCategoryIcon(type, product.category)}
      </div>
      
      <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-sm hover:border-slate-600 transition-all hover:shadow-md hover:translate-x-1">
        <div className="flex justify-between items-start mb-3">
          <span className={`text-xs font-bold tracking-widest uppercase mb-1 px-2 py-1 rounded-md inline-block
            ${type === 'skincare' ? 'bg-cyan-950 text-cyan-400' : 'bg-rose-950 text-rose-400'}`}>
            Step {index + 1} • {product.category}
          </span>
          {product.hexColor && (
            <div 
              className="w-8 h-8 rounded-full border-2 border-slate-600 shadow-inner" 
              style={{ backgroundColor: product.hexColor }}
              title="Recommended Shade"
            />
          )}
        </div>
        
        {/* Clickable Header Area */}
        <button 
          onClick={() => setShowDetails(!showDetails)}
          className="w-full text-left group/btn focus:outline-none mb-3"
          aria-expanded={showDetails}
        >
          <div className="flex items-center justify-between">
             <div className="flex items-center gap-2">
                <h4 className="text-xl font-serif text-slate-100 group-hover/btn:text-rose-400 transition-colors border-b border-transparent group-hover/btn:border-rose-400/30">
                  {product.productName}
                </h4>
                <div className={`transition-colors ${showDetails ? 'text-rose-400' : 'text-slate-500 group-hover/btn:text-rose-400'}`}>
                  {showDetails ? <ChevronUp size={18} /> : <Info size={18} />}
                </div>
             </div>
          </div>
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300 translate-y-1 block h-0 group-hover/btn:h-auto overflow-visible">
            {showDetails ? 'Close Details' : 'Click for Benefits & Tips'}
          </span>
        </button>
        
        <p className="text-slate-400 text-sm mb-4 leading-relaxed border-l-2 border-slate-700 pl-3">
          {product.reason}
        </p>

        {product.activeIngredients && product.activeIngredients.length > 0 && (
          <div className="flex gap-2 mb-3 text-sm text-slate-300 items-start">
             <FlaskConical className="w-4 h-4 text-purple-400 mt-1 shrink-0" />
             <div className="flex flex-wrap gap-2">
               <strong className="text-purple-200 mt-0.5">Ingredients:</strong>
               {product.activeIngredients.map((ing, i) => (
                 <span key={i} className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide bg-purple-500/10 text-purple-300 border border-purple-500/20">
                   {ing}
                 </span>
               ))}
             </div>
          </div>
        )}

        {/* Expandable "Modal" Area */}
        <div className={`grid transition-all duration-300 ease-in-out ${showDetails ? 'grid-rows-[1fr] opacity-100 mt-4' : 'grid-rows-[0fr] opacity-0 mt-0'}`}>
          <div className="overflow-hidden">
             <div className="bg-slate-900 rounded-xl border border-slate-700 p-5 relative shadow-inner">
                 {/* Visual indicator (Arrow) pointing up to the product name */}
                 <div className="absolute top-0 left-8 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-slate-900 border-t border-l border-slate-700 rotate-45"></div>

                 <div className="space-y-4">
                    {product.keyBenefits && (
                      <div className="flex gap-3 animate-fade-in">
                        <div className="shrink-0 w-8 h-8 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/20">
                            <Zap size={16} />
                        </div>
                        <div>
                          <strong className="block text-cyan-200 text-xs uppercase tracking-wide mb-1">Key Benefits</strong>
                          <p className="text-sm text-slate-300 leading-relaxed">{product.keyBenefits}</p>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex gap-3 pt-4 border-t border-slate-800 animate-fade-in" style={{ animationDelay: '100ms' }}>
                        <div className="shrink-0 w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400 border border-amber-500/20">
                            <Sparkles size={16} />
                        </div>
                        <div>
                          <strong className="block text-amber-200 text-xs uppercase tracking-wide mb-1">Application Tip</strong>
                          <p className="text-sm text-slate-300 leading-relaxed italic">"{product.usageTip}"</p>
                        </div>
                    </div>
                 </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};