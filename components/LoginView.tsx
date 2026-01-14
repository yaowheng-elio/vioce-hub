
import React, { useState } from 'react';
import { ArrowRight, Smartphone, Sparkles, Sprout, Ghost } from 'lucide-react';

interface LoginViewProps {
  onLoginSuccess: (phone: string) => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  // Pre-filled with a default phone number for testing convenience
  const [phone, setPhone] = useState('13800138000');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleLogin = () => {
    if (phone.length < 11) return;
    setIsVerifying(true);
    setTimeout(() => {
      onLoginSuccess(phone);
    }, 1200);
  };

  return (
    <div className="h-full flex flex-col bg-white animate-fade-in px-8 pt-24">
      <div className="mb-12">
        <div className="w-16 h-16 bg-orange-500 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-orange-200 mb-6">
          <Sprout size={36} />
        </div>
        <h1 className="text-3xl font-black text-gray-800 tracking-tight mb-2">欢迎来到声芽</h1>
        <p className="text-gray-400 font-medium">Capture voices, Grow memories.</p>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Smartphone size={18} className="text-gray-400" />
          </div>
          <input 
            type="tel" 
            placeholder="手机号码" 
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
            className="w-full bg-gray-50 border-0 rounded-2xl py-4 pl-12 pr-4 text-gray-800 font-bold placeholder:text-gray-300 focus:ring-2 focus:ring-orange-500 transition-all outline-none"
          />
        </div>

        <button 
          onClick={handleLogin}
          disabled={phone.length < 11 || isVerifying}
          className={`w-full py-4 rounded-2xl font-black flex items-center justify-center gap-2 transition-all ${phone.length === 11 && !isVerifying ? 'bg-slate-900 text-white shadow-xl shadow-gray-200 active:scale-95' : 'bg-gray-100 text-gray-400'}`}
        >
          {isVerifying ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>进入我的家庭 <ArrowRight size={18} /></>
          )}
        </button>

        {/* Skip Button for Testing */}
        <button 
          onClick={() => onLoginSuccess('GUEST_SKIP')}
          className="w-full py-3 text-xs font-bold text-gray-400 flex items-center justify-center gap-1 hover:text-gray-600 transition-colors"
        >
          <Ghost size={14} /> 跳过登录 (测试模式)
        </button>
      </div>

      <div className="mt-auto pb-12 flex flex-col items-center gap-4 text-center">
        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-full">
           <Sparkles size={14} className="text-indigo-500" />
           <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Gemini AI 情感分析驱动</span>
        </div>
        <p className="text-[10px] text-gray-300 px-8">
          登录即代表您同意《服务协议》与《隐私政策》，我们将严格保护您家庭的录音隐私。
        </p>
      </div>
    </div>
  );
};

export default LoginView;
