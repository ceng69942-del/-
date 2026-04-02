import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, Send, X, Bot, User, Loader2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { MEALS, GOALS } from '../constants';

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

interface Message {
  role: 'user' | 'model';
  text: string;
}

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: '您好！我是「阿爸的家園」智能助手。我可以幫您挑選適合的健康便當，或回答營養相關問題。請問今天想達成什麼健康目標呢？' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const model = "gemini-3-flash-preview";
      const systemInstruction = `
        你是一位專業的營養師與「阿爸的家園」健康便當店的客服。
        你的任務是協助顧客挑選便當並回答營養問題。
        
        店內資訊：
        - 店名：阿爸的家園 (Healthy Nutrition Center)
        - 地址：台北市大同區承德路一段23號1樓
        - 電話：02-25236643
        - 營業時間：週一至週五 07:30 - 11:30 (其他時間預約制)
        
        菜單內容：
        ${JSON.stringify(MEALS, null, 2)}
        
        健康目標：
        ${JSON.stringify(GOALS, null, 2)}
        
        對話原則：
        1. 語氣親切、專業、有耐心。
        2. 優先推薦符合顧客目標的便當。
        3. 如果顧客提到過敏或特殊飲食需求，請給予專業建議。
        4. 回答要簡潔有力，適合在手機聊天視窗閱讀。
        5. 使用繁體中文回答。
      `;

      const response = await genAI.models.generateContent({
        model,
        contents: [
          { role: 'user', parts: [{ text: systemInstruction }] },
          ...messages.map(m => ({
            role: m.role,
            parts: [{ text: m.text }]
          })),
          { role: 'user', parts: [{ text: userMessage }] }
        ],
      });

      const botText = response.text || '抱歉，我現在無法回應，請稍後再試。';
      setMessages(prev => [...prev, { role: 'model', text: botText }]);
    } catch (error) {
      console.error('Chat Error:', error);
      setMessages(prev => [...prev, { role: 'model', text: '連線超時，請檢查網路或稍後再試。' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-20 right-0 w-[350px] md:w-[400px] h-[500px] bg-white rounded-[32px] shadow-2xl border border-[#5A5A40]/10 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#5A5A40] p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <Bot size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-sm">智能營養助手</h4>
                  <p className="text-[10px] opacity-60">AI Powered by Gemini</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-white/10 rounded-full">
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F5F5F0]/30">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`flex gap-2 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      m.role === 'user' ? 'bg-[#FF6321] text-white' : 'bg-[#5A5A40] text-white'
                    }`}>
                      {m.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                    </div>
                    <div className={`p-3 rounded-2xl text-sm ${
                      m.role === 'user' 
                        ? 'bg-[#FF6321] text-white rounded-tr-none' 
                        : 'bg-white text-[#1A1A1A] shadow-sm border border-[#5A5A40]/5 rounded-tl-none'
                    }`}>
                      {m.text}
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex gap-2">
                    <div className="w-8 h-8 bg-[#5A5A40] text-white rounded-full flex items-center justify-center">
                      <Bot size={14} />
                    </div>
                    <div className="bg-white p-3 rounded-2xl shadow-sm border border-[#5A5A40]/5 rounded-tl-none">
                      <Loader2 size={16} className="animate-spin text-[#5A5A40]" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t border-[#5A5A40]/10 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="輸入您的問題..."
                className="flex-1 bg-[#F5F5F0] border-none rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-[#5A5A40] outline-none"
              />
              <button
                onClick={handleSend}
                disabled={isLoading}
                className="p-2 bg-[#5A5A40] text-white rounded-full hover:scale-105 transition-transform disabled:opacity-50"
              >
                <Send size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-colors ${
          isOpen ? 'bg-[#FF6321] text-white' : 'bg-[#5A5A40] text-white'
        }`}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </motion.button>
    </div>
  );
}
