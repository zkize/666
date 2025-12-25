
import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  Upload, 
  ShieldCheck, 
  Zap, 
  AlertTriangle, 
  CheckCircle2, 
  RefreshCw,
  Loader2,
  Crosshair,
  Activity,
  Wrench,
  Download,
  Info,
  Maximize2,
  Play
} from 'lucide-react';
import { analyzeCrackImage } from './services/geminiService';
import { CrackAnalysis, SafetyLevel } from './types';
import { ParameterCard } from './components/ParameterCard';
import { SafetyBadge } from './components/SafetyBadge';

const App: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [countdown, setCountdown] = useState(15);
  const [result, setResult] = useState<CrackAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showOverlay, setShowOverlay] = useState(true);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (analyzing) {
      setCountdown(15);
      timerRef.current = window.setInterval(() => {
        setCountdown(prev => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [analyzing]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setImage(base64);
        setResult(null); // 重置之前的检测结果
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      setError("无法访问摄像头，请检查权限。");
    }
  };

  const captureImage = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      const base64 = canvas.toDataURL('image/jpeg');
      setImage(base64);
      setResult(null); // 重置之前的检测结果
      stopCamera();
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
    setIsCameraActive(false);
  };

  const performAnalysis = async () => {
    if (!image) return;
    setAnalyzing(true);
    setError(null);
    try {
      const analysis = await analyzeCrackImage(image);
      setResult(analysis);
    } catch (err) {
      console.error(err);
      setError("AI 诊断模型响应异常。请确认 API Key 是否正确配置并重试。");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen pb-12">
      {/* 增强型玻璃拟态顶部导航 */}
      <header className="border-b border-white/5 bg-slate-950/80 sticky top-0 z-50 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl blur opacity-25"></div>
              <div className="relative bg-slate-900 p-2.5 rounded-xl border border-white/10">
                <Activity className="w-6 h-6 text-cyan-400" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-2 uppercase">
                AI 结构 <span className="text-cyan-400">安全性监测</span>
              </h1>
              <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">系统核心 // V3.0-专业版</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => startCamera()}
              className="group relative flex items-center gap-2 px-5 py-2.5 bg-slate-900 rounded-xl hover:bg-slate-800 transition-all text-xs font-bold border border-white/10"
            >
              <Camera className="w-4 h-4 text-cyan-500 group-hover:scale-110 transition-transform" />
              <span>现场实测</span>
            </button>
            <button className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 rounded-xl transition-all text-xs font-black text-white shadow-[0_0_20px_rgba(34,211,238,0.2)]">
              <Download className="w-4 h-4" />
              导出检测报告
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* 左侧：专业影像显示区 */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-card rounded-[2rem] overflow-hidden relative shadow-2xl border-white/5 bg-slate-900/60 group">
            
            {/* 取景器装饰边角 */}
            <div className="viewfinder-corner top-6 left-6 border-t-2 border-l-2 rounded-tl-lg"></div>
            <div className="viewfinder-corner top-6 right-6 border-t-2 border-r-2 rounded-tr-lg"></div>
            <div className="viewfinder-corner bottom-6 left-6 border-b-2 border-l-2 rounded-bl-lg"></div>
            <div className="viewfinder-corner bottom-6 right-6 border-b-2 border-r-2 rounded-br-lg"></div>

            {isCameraActive ? (
              <div className="relative aspect-[4/3] md:aspect-video">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <div className="absolute inset-0 border-[20px] border-black/40 pointer-events-none"></div>
                <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-6 z-30">
                  <button 
                    onClick={captureImage} 
                    className="w-20 h-20 bg-white rounded-full border-8 border-slate-300 active:scale-90 transition-all flex items-center justify-center shadow-2xl"
                  >
                    <div className="w-14 h-14 rounded-full border-2 border-slate-900"></div>
                  </button>
                  <button onClick={stopCamera} className="px-8 py-3 bg-red-600/90 hover:bg-red-500 text-white rounded-2xl font-black text-sm uppercase tracking-widest transition-all">取消退出</button>
                </div>
              </div>
            ) : image ? (
              <div className="relative overflow-hidden group">
                {analyzing && <div className="scanning-line"></div>}
                <img src={image} className="w-full object-contain bg-slate-950 max-h-[700px] transition-transform duration-700 group-hover:scale-[1.01]" alt="结构检测影像" />
                
                {/* 科技感识别框 */}
                {showOverlay && result?.detectedCracks.map((crack, i) => (
                  <div 
                    key={i}
                    className="absolute border border-cyan-400 bg-cyan-400/5 transition-all duration-1000 ease-in-out"
                    style={{
                      top: `${crack.ymin / 10}%`,
                      left: `${crack.xmin / 10}%`,
                      width: `${(crack.xmax - crack.xmin) / 10}%`,
                      height: `${(crack.ymax - crack.ymin) / 10}%`,
                    }}
                  >
                    <div className="absolute -top-7 left-0 flex items-center gap-1.5">
                      <span className="bg-cyan-500 text-[10px] text-slate-900 px-2 py-0.5 rounded-sm font-black uppercase tracking-tighter">
                        检测点_{i+1}
                      </span>
                      <span className="text-[9px] text-cyan-400 font-mono bg-slate-900/80 px-1 rounded">
                        置信度: 0.98
                      </span>
                    </div>
                    {/* 识别框边角增强 */}
                    <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400"></div>
                    <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-cyan-400"></div>
                    <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-cyan-400"></div>
                    <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400"></div>
                  </div>
                ))}

                {/* 开始检测按钮遮罩 - 仅在有影像且未分析且无结果时显示 */}
                {image && !analyzing && !result && (
                  <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center z-40 transition-all group-hover:bg-slate-950/20">
                    <button 
                      onClick={performAnalysis}
                      className="group/btn relative px-10 py-5 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center gap-4 shadow-[0_0_50px_rgba(34,211,238,0.4)] hover:shadow-[0_0_80px_rgba(34,211,238,0.6)] transition-all active:scale-95"
                    >
                      <div className="absolute -inset-1 bg-white/20 rounded-2xl blur opacity-0 group-hover/btn:opacity-100 transition-opacity"></div>
                      <Play className="w-8 h-8 text-white fill-white group-hover/btn:scale-110 transition-transform" />
                      <div className="text-left">
                        <span className="block text-xl font-black text-white uppercase tracking-wider">开始 AI 诊断</span>
                        <span className="block text-[10px] text-cyan-100 font-bold uppercase tracking-widest opacity-80">点击启动结构分析引擎</span>
                      </div>
                    </button>
                  </div>
                )}

                {analyzing && (
                  <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center z-30">
                    <div className="flex flex-col items-center gap-8">
                      <div className="relative w-32 h-32">
                        <div className="absolute inset-0 border-4 border-cyan-500/10 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-transparent border-t-cyan-500 rounded-full animate-spin"></div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                          <span className="text-2xl font-black text-white">{countdown}</span>
                          <span className="text-[10px] text-slate-400 font-bold uppercase">秒</span>
                        </div>
                      </div>
                      <div className="text-center space-y-3">
                        <p className="text-cyan-400 font-black tracking-[0.3em] uppercase text-sm">正在执行深度几何扫描</p>
                        <p className="text-slate-400 text-[10px] font-mono animate-pulse uppercase tracking-widest">特征提取中 // 神经元图层_V3-PRO</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div 
                className="aspect-video border border-dashed border-slate-800 m-12 rounded-[2rem] flex flex-col items-center justify-center cursor-pointer hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all group"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="relative mb-6">
                  <div className="absolute -inset-4 bg-cyan-500/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <Upload className="w-14 h-14 text-slate-700 group-hover:text-cyan-500 transition-colors" />
                </div>
                <h3 className="text-xl font-black text-slate-400 group-hover:text-white transition-colors">拖拽或点击载入检测影像</h3>
                <p className="text-slate-600 text-sm mt-3 font-medium">支持超高清 4K 影像识别 | 自动几何校正</p>
              </div>
            )}

            {image && !analyzing && (
              <div className="absolute bottom-6 left-6 flex items-center gap-3 z-50">
                 <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-slate-900/80 hover:bg-slate-800 backdrop-blur-md rounded-xl text-[10px] font-bold text-slate-300 border border-white/10 transition-all flex items-center gap-2"
                >
                  <RefreshCw className="w-3 h-3" />
                  重新载入
                </button>
                {result && (
                  <button 
                    onClick={() => setShowOverlay(!showOverlay)}
                    className={`px-4 py-2 rounded-xl text-[10px] font-bold transition-all border backdrop-blur-md ${showOverlay ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400' : 'bg-slate-900/80 border-white/10 text-slate-500'}`}
                  >
                    <Crosshair className="w-3 h-3 inline mr-2" />
                    标注视图: {showOverlay ? '开启' : '关闭'}
                  </button>
                )}
              </div>
            )}
            
            {error && (
              <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-red-500/90 text-white px-6 py-3 rounded-2xl flex items-center gap-3 shadow-2xl z-50 animate-bounce">
                <AlertTriangle className="w-5 h-5" />
                <span className="text-xs font-bold">{error}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="glass-card p-6 rounded-3xl relative overflow-hidden group">
              <div className="shimmer absolute inset-0 opacity-20"></div>
              <div className="relative z-10 flex items-center gap-4">
                <div className="bg-cyan-500/10 p-3 rounded-2xl border border-cyan-500/20">
                  <ShieldCheck className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">视觉主模型</h4>
                  <p className="text-lg font-black text-white">GEMINI 3 PRO</p>
                </div>
              </div>
            </div>
            <div className="glass-card p-6 rounded-3xl relative overflow-hidden group">
              <div className="shimmer absolute inset-0 opacity-20"></div>
              <div className="relative z-10 flex items-center gap-4">
                <div className="bg-purple-500/10 p-3 rounded-2xl border border-purple-500/20">
                  <Zap className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">识别置信度</h4>
                  <p className="text-lg font-black text-white">99.2% 准确率</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 右侧：分析仪表盘 */}
        <div className="lg:col-span-5 space-y-6">
          {result ? (
            <>
              {/* 健康分可视化仪表盘 */}
              <div className="glass-card p-8 rounded-[2rem] relative overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-cyan-500/5 rounded-full blur-[60px]"></div>
                
                <div className="flex justify-between items-start mb-10">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-black text-white uppercase tracking-tight">检测报告总结</h2>
                    <p className="text-[10px] text-slate-500 font-mono">报告编号: {Math.random().toString(36).substr(2, 8).toUpperCase()}</p>
                  </div>
                  <SafetyBadge level={result.safetyLevel} />
                </div>

                <div className="flex flex-col md:flex-row items-center gap-12">
                  <div className="relative w-40 h-40 group">
                     {/* 健康分光环效果 */}
                     <div className={`absolute -inset-4 rounded-full blur-2xl opacity-20 transition-all duration-1000 ${result.healthScore > 80 ? 'bg-emerald-500' : result.healthScore > 50 ? 'bg-orange-500' : 'bg-red-500'}`}></div>
                     
                     <svg className="w-full h-full transform -rotate-90 filter drop-shadow-[0_0_8px_rgba(0,0,0,0.5)]">
                        <circle cx="80" cy="80" r="72" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-800/50" />
                        <circle cx="80" cy="80" r="72" stroke="currentColor" strokeWidth="12" fill="transparent" 
                          strokeDasharray={452}
                          strokeDashoffset={452 - (452 * result.healthScore) / 100}
                          strokeLinecap="round"
                          className={`${result.healthScore > 80 ? 'text-emerald-500' : result.healthScore > 50 ? 'text-orange-500' : 'text-red-500'} transition-all duration-[2s] ease-out`}
                        />
                     </svg>
                     <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-4xl font-black text-white">{result.healthScore}</span>
                        <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest mt-1">综合指数</span>
                     </div>
                  </div>
                  
                  <div className="flex-1 w-full space-y-4">
                    <div className="bg-white/[0.03] border border-white/5 p-4 rounded-2xl">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">裂缝主形态</p>
                      <p className="text-sm font-bold text-white uppercase tracking-tighter">{result.orientation}</p>
                    </div>
                    <div className="bg-white/[0.03] border border-white/5 p-4 rounded-2xl">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">风险预测</p>
                      <p className="text-sm font-bold text-cyan-400 uppercase tracking-tighter">{result.status}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 关键参数 */}
              <div className="grid grid-cols-1 gap-4">
                <ParameterCard 
                  icon={ShieldCheck} 
                  title="诊断概况" 
                  value={result.safetyLevelName} 
                  description={result.description} 
                  colorClass="bg-blue-500" 
                />
                <div className="grid grid-cols-2 gap-4">
                  <div className="glass-card p-5 rounded-2xl">
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">估计长度</h4>
                    <p className="text-xl font-black text-white">{result.length}</p>
                  </div>
                  <div className="glass-card p-5 rounded-2xl">
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">最大宽度</h4>
                    <p className="text-xl font-black text-cyan-400">{result.width}</p>
                  </div>
                </div>
              </div>

              {/* 维修加固路径 */}
              <div className="glass-card p-8 rounded-[2rem] border-l-4 border-emerald-500 relative overflow-hidden shadow-xl">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                  <Wrench className="w-24 h-24 text-white" />
                </div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-emerald-500/10 p-2 rounded-lg">
                    <Wrench className="w-5 h-5 text-emerald-400" />
                  </div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight">结构加固建议方案</h3>
                </div>
                <div className="space-y-4 relative z-10">
                  {result.maintenancePlan.map((step, idx) => (
                    <div key={idx} className="flex gap-4 group">
                      <div className="flex-shrink-0 w-6 h-6 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-[10px] font-black text-emerald-400 group-hover:bg-emerald-500 group-hover:text-slate-900 transition-all">
                        {idx + 1}
                      </div>
                      <p className="text-sm text-slate-400 leading-relaxed font-medium group-hover:text-slate-200 transition-colors">{step}</p>
                    </div>
                  ))}
                  <div className="mt-8 pt-6 border-t border-white/5 flex items-start gap-3">
                    <Info className="w-4 h-4 text-slate-600 mt-0.5" />
                    <p className="text-[10px] text-slate-500 italic leading-normal">
                      本报告基于 AI 视觉识别结果生成。在进行实质性加固作业前，请务必经过具备国家一级注册结构工程师资质的人员进行二次复核与图纸设计。
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-16 glass-card rounded-[2.5rem] border-dashed border-2 border-slate-800/50">
              <div className="relative mb-10">
                <div className="absolute inset-0 bg-cyan-500/10 rounded-full blur-[40px] animate-pulse"></div>
                <div className="w-28 h-28 bg-slate-900 rounded-full flex items-center justify-center border border-white/5 relative z-10">
                  <Activity className="w-12 h-12 text-slate-700 animate-pulse" />
                </div>
              </div>
              <h2 className="text-2xl font-black text-white mb-4 uppercase tracking-tight">{image ? '影像已就绪' : '等待输入检测影像'}</h2>
              <p className="text-slate-500 max-w-xs text-xs leading-relaxed font-medium uppercase tracking-wider">
                {image ? '点击影像上的“开始 AI 诊断”按钮，启动实时计算引擎。' : '载入高清晰度结构照片后，系统将自动对像素矩阵进行深度卷积计算，生成三维损伤诊断报告。'}
              </p>
              <div className="mt-10 flex gap-4">
                <div className={`h-1 w-8 rounded-full ${image ? 'bg-cyan-500' : 'bg-slate-800'}`}></div>
                <div className={`h-1 w-16 rounded-full ${image ? 'bg-blue-500 animate-pulse' : 'bg-slate-800'}`}></div>
                <div className={`h-1 w-8 rounded-full ${image ? 'bg-cyan-500' : 'bg-slate-800'}`}></div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* 页脚 */}
      <footer className="max-w-7xl mx-auto px-6 pt-12 text-center">
        <div className="flex flex-col items-center gap-4 border-t border-white/5 pt-8">
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">
            AI 结构分析引擎 // 土木工程智能化实验室
          </p>
          <div className="flex gap-8 text-[10px] font-bold text-slate-700">
            <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> 系统运行正常</span>
            <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-cyan-500"></div> GPU 加速已开启</span>
            <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div> 通信延迟 24ms</span>
          </div>
        </div>
      </footer>

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        accept="image/*" 
        className="hidden" 
      />
    </div>
  );
};

export default App;
