import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Upload, Aperture, Camera, X, Cpu, User, ScanLine, ScanFace } from 'lucide-react';
import { analyzeFace } from './services/geminiService';
import { BeautyAnalysisResult, AppState } from './types';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { Button } from './components/Button';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<BeautyAnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [activeInfoModal, setActiveInfoModal] = useState<'features' | 'technology' | 'about' | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Reusable function to process image analysis
  const processImageAnalysis = async (base64: string, mimeType: string) => {
    setSelectedImage(base64);
    setAppState(AppState.ANALYZING);
    setErrorMsg(null);

    try {
      const base64Data = base64.split(',')[1];
      const result = await analyzeFace(base64Data, mimeType);
      setAnalysisResult(result);
      setAppState(AppState.RESULTS);
    } catch (err) {
      console.error(err);
      setAppState(AppState.ERROR);
      setErrorMsg("Failed to analyze image. Please ensure the face is clearly visible and try again.");
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg("Please upload a valid image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      processImageAnalysis(base64, file.type);
    };
    reader.readAsDataURL(file);
  };

  // Camera Logic
  const startCamera = () => {
    setIsCameraOpen(true);
    setErrorMsg(null);
  };

  const stopCamera = () => {
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw the video frame to canvas
        // Note: We don't mirror here so the analysis gets the raw true image, 
        // though the preview is mirrored for user comfort.
        ctx.drawImage(video, 0, 0);
        const base64 = canvas.toDataURL('image/jpeg');
        stopCamera();
        processImageAnalysis(base64, 'image/jpeg');
      }
    }
  };

  // Manage Camera Stream
  useEffect(() => {
    let stream: MediaStream | null = null;

    const initCamera = async () => {
      if (isCameraOpen) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user' }
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();
          }
        } catch (err) {
          console.error("Camera access error:", err);
          setErrorMsg("Could not access camera. Please check permissions and try again.");
          setIsCameraOpen(false);
        }
      }
    };

    if (isCameraOpen) {
      initCamera();
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isCameraOpen]);

  const resetApp = () => {
    setAppState(AppState.IDLE);
    setSelectedImage(null);
    setAnalysisResult(null);
    setIsCameraOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 selection:bg-rose-500/30">
      {/* Header */}
      <header className="fixed top-0 w-full z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={resetApp}>
            <div className="relative w-10 h-10 bg-gradient-to-br from-rose-500 via-pink-600 to-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-rose-900/20 group-hover:shadow-rose-500/30 transition-all duration-300">
              <ScanFace className="w-6 h-6 text-white" strokeWidth={1.5} />
              <div className="absolute -top-1 -right-1 bg-slate-950 rounded-full p-0.5">
                 <Sparkles className="w-3 h-3 text-amber-400 fill-amber-400" />
              </div>
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-serif font-bold tracking-tight text-slate-100 leading-none group-hover:text-white transition-colors">MakeUp</h1>
              <span className="text-[10px] font-medium text-rose-400 tracking-[0.2em] uppercase">AI Beauty Architect</span>
            </div>
          </div>
          
          <nav className="hidden md:flex gap-6 text-sm font-medium text-slate-400">
            <button onClick={() => setActiveInfoModal('features')} className="hover:text-rose-400 transition-colors">Features</button>
            <button onClick={() => setActiveInfoModal('technology')} className="hover:text-rose-400 transition-colors">Technology</button>
            <button onClick={() => setActiveInfoModal('about')} className="hover:text-rose-400 transition-colors">About</button>
          </nav>
        </div>
      </header>

      <main className="pt-20 pb-12">
        {appState === AppState.IDLE && (
          <div className="max-w-4xl mx-auto px-6 mt-16 text-center animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 border border-slate-800 text-rose-400 text-sm font-medium mb-8">
              <Aperture className="w-4 h-4" />
              <span>Powered by Gemini 3 Flash & 2.5 Image Models</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-serif font-medium mb-6 leading-tight bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent">
              Reveal your true<br/>skin potential.
            </h1>
            
            <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed">
              Upload a selfie or take a photo to receive a professional-grade analysis of your facial architecture, 
              skin morphology, and a hyper-personalized beauty regimen.
            </p>

            {/* Input Methods Grid */}
            <div className="max-w-2xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Upload Option */}
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-rose-600 to-amber-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
                <div className="relative h-full bg-slate-900 border border-slate-700 rounded-2xl p-8 flex flex-col items-center gap-4 hover:bg-slate-800/50 transition-colors">
                  <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                    <Upload className="w-8 h-8 text-rose-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-white mb-1">Upload Photo</h3>
                    <p className="text-sm text-slate-500">Use an existing photo from your gallery.</p>
                  </div>
                  <label className="cursor-pointer w-full mt-auto">
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handleImageUpload}
                    />
                    <div className="w-full bg-slate-800 text-slate-200 border border-slate-600 font-semibold py-3 px-6 rounded-full hover:bg-slate-700 hover:text-white transition-colors text-center">
                      Select File
                    </div>
                  </label>
                </div>
              </div>

              {/* Camera Option */}
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-600 to-rose-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
                <button 
                  onClick={startCamera}
                  className="relative h-full w-full bg-slate-900 border border-slate-700 rounded-2xl p-8 flex flex-col items-center gap-4 hover:bg-slate-800/50 transition-colors"
                >
                  <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                    <Camera className="w-8 h-8 text-rose-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-white mb-1">Take Selfie</h3>
                    <p className="text-sm text-slate-500">Capture a new photo using your camera.</p>
                  </div>
                  <div className="w-full mt-auto bg-white text-slate-900 font-semibold py-3 px-6 rounded-full hover:bg-slate-200 transition-colors text-center">
                    Open Camera
                  </div>
                </button>
              </div>
            </div>

            {errorMsg && !isCameraOpen && (
              <div className="mt-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-200 max-w-md mx-auto">
                {errorMsg}
              </div>
            )}

            <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-60">
              {['Face Morphology', 'Chromatic Matching', 'Routine Generation', 'Virtual Preview'].map((feat) => (
                <div key={feat} className="text-sm font-medium text-slate-400 border-t border-slate-800 pt-4">
                  {feat}
                </div>
              ))}
            </div>
          </div>
        )}

        {appState === AppState.ANALYZING && selectedImage && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8 animate-fade-in">
            <div className="relative w-64 h-64 rounded-full overflow-hidden border-4 border-slate-800 shadow-2xl">
              <img src={selectedImage} alt="Analyzing" className="w-full h-full object-cover opacity-50" />
              <div className="absolute inset-0 bg-rose-500/10 animate-pulse"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-full h-1 bg-rose-500/50 absolute top-1/2 animate-scan"></div>
              </div>
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-serif text-white">Scanning Facial Architecture...</h2>
              <p className="text-slate-400">Analyzing skin texture, undertones, and structural features.</p>
            </div>
          </div>
        )}

        {appState === AppState.RESULTS && analysisResult && selectedImage && (
          <AnalysisDashboard 
            analysis={analysisResult} 
            userImage={selectedImage} 
            onReset={resetApp} 
          />
        )}

        {appState === AppState.ERROR && !isCameraOpen && (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4 animate-fade-in">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6 text-red-400">
               <Aperture className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-serif text-white mb-2">Analysis Failed</h2>
            <p className="text-slate-400 mb-8 max-w-md">{errorMsg || "Something went wrong."}</p>
            <Button onClick={resetApp} variant="outline">Try Again</Button>
          </div>
        )}

        {/* Camera Overlay */}
        {isCameraOpen && (
          <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center animate-fade-in">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted
              className="w-full h-full object-cover md:object-contain scale-x-[-1]" 
            />
            <canvas ref={canvasRef} className="hidden" />
            
            <button 
              onClick={stopCamera} 
              className="absolute top-6 right-6 p-3 bg-black/40 backdrop-blur-md rounded-full text-white hover:bg-black/60 transition-colors z-10"
            >
              <X size={24} />
            </button>
            
            <div className="absolute bottom-12 left-0 right-0 flex justify-center z-10">
              <button 
                onClick={capturePhoto}
                className="group relative w-20 h-20 rounded-full flex items-center justify-center transition-transform hover:scale-105"
              >
                <div className="absolute inset-0 rounded-full border-4 border-white"></div>
                <div className="w-16 h-16 rounded-full bg-rose-500 group-hover:bg-rose-600 transition-colors shadow-lg shadow-rose-500/30"></div>
              </button>
            </div>
            
            <div className="absolute top-6 left-6 px-4 py-2 bg-black/40 backdrop-blur-md rounded-full text-white text-sm font-medium">
              Align your face in the center
            </div>
          </div>
        )}

        {/* Info Modals */}
        {activeInfoModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setActiveInfoModal(null)}>
            <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative" onClick={e => e.stopPropagation()}>
              <button 
                onClick={() => setActiveInfoModal(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
              
              {activeInfoModal === 'features' && (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center">
                      <ScanLine className="w-6 h-6 text-rose-400" />
                    </div>
                    <h3 className="text-2xl font-serif text-white">App Features</h3>
                  </div>
                  <ul className="space-y-4 text-slate-300">
                    <li className="flex gap-3">
                      <Sparkles className="w-5 h-5 text-rose-500 shrink-0 mt-0.5"/> 
                      <div>
                        <strong className="text-white block mb-0.5">Skin Morphology Analysis</strong>
                        <span className="text-sm">Deep learning detection of skin type, hydration levels, and specific concerns like oiliness or dryness.</span>
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <Sparkles className="w-5 h-5 text-rose-500 shrink-0 mt-0.5"/> 
                      <div>
                        <strong className="text-white block mb-0.5">Facial Architecture Mapping</strong>
                        <span className="text-sm">Identifies bone structure and eye shape to suggest precise contouring and makeup placement.</span>
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <Sparkles className="w-5 h-5 text-rose-500 shrink-0 mt-0.5"/> 
                      <div>
                        <strong className="text-white block mb-0.5">Color Logic System</strong>
                        <span className="text-sm">Analyzes undertones to prescribe exact foundation shades and color-correcting neutralizers.</span>
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <Sparkles className="w-5 h-5 text-rose-500 shrink-0 mt-0.5"/> 
                      <div>
                        <strong className="text-white block mb-0.5">AI Virtual Try-On</strong>
                        <span className="text-sm">Instantly visualize the recommended makeup look on your own face.</span>
                      </div>
                    </li>
                  </ul>
                </>
              )}

              {activeInfoModal === 'technology' && (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center">
                      <Cpu className="w-6 h-6 text-rose-400" />
                    </div>
                    <h3 className="text-2xl font-serif text-white">Our Technology</h3>
                  </div>
                  <p className="text-slate-300 mb-6">MakeUp harnesses the power of Google's state-of-the-art multimodal AI models to deliver dermatologist-grade precision.</p>
                  <div className="space-y-4">
                    <div className="bg-slate-800/50 border border-slate-700 p-4 rounded-xl">
                      <h4 className="font-bold text-white mb-1 flex items-center gap-2">
                        <Aperture className="w-4 h-4 text-cyan-400" />
                        Gemini 3 Flash Preview
                      </h4>
                      <p className="text-sm text-slate-400">Used for high-speed, high-precision dermatological analysis and structured data extraction, ensuring accurate routine generation.</p>
                    </div>
                    <div className="bg-slate-800/50 border border-slate-700 p-4 rounded-xl">
                      <h4 className="font-bold text-white mb-1 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        Gemini 2.5 Flash Image
                      </h4>
                      <p className="text-sm text-slate-400">Powers the generative visualization engine to simulate makeup application while naturally preserving your unique identity.</p>
                    </div>
                  </div>
                </>
              )}

              {activeInfoModal === 'about' && (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center">
                      <User className="w-6 h-6 text-rose-400" />
                    </div>
                    <h3 className="text-2xl font-serif text-white">About MakeUp</h3>
                  </div>
                  <div className="space-y-4 text-slate-300">
                    <p className="leading-relaxed">
                      MakeUp was built to bridge the gap between professional dermatology visits and at-home beauty routines. By acting as a digital laboratory, we provide objective, data-driven recommendations tailored to your unique canvas.
                    </p>
                    <p className="leading-relaxed">
                      Unlike generic beauty filters, MakeUp analyzes the "why" behind your skin's needs—identifying dehydration, structural curves, and pigmentary issues—to build a routine that actually works.
                    </p>
                  </div>
                  <div className="mt-8 pt-6 border-t border-slate-800 text-center">
                     <p className="text-slate-500 text-xs">Version 1.0.0 • Powered by Google GenAI SDK</p>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </main>

      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan {
          animation: scan 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .animate-fade-in {
          animation: fadeIn 0.8s ease-out forwards;
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default App;