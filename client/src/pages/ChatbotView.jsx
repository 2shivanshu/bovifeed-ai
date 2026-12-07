import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import {
  BotMessageSquare,
  Send,
  Sparkles,
  BookOpen,
  Info,
  RefreshCw,
  User,
  AlertCircle,
  Wheat,
  Cpu,
} from 'lucide-react';
import axios from 'axios';
import AnimatedFarmBackground from '../components/3d/AnimatedFarmBackground';
import AgriBot3D from '../components/3d/AgriBot3D';

export const ChatbotView = () => {
  const { t, language } = useLanguage();
  const { user } = useAuth();

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        language === 'pa'
          ? 'ਸਤਿ ਸ਼੍ਰੀ ਅਕਾਲ ਜੀ! ਮੈਂ ਤੁਹਾਡਾ ਪਸ਼ੂ ਖੁਰਾਕ ਅਤੇ ਸਾਈਲੇਜ ਸਲਾਹਕਾਰ ਹਾਂ। ਤੁਸੀਂ ਪਸ਼ੂਆਂ ਦੀ ਖੁਰਾਕ ਸੰਤੁਲਨ, ਸਾਈਲੇਜ ਬਣਾਉਣ ਅਤੇ ਬਿਮਾਰੀਆਂ ਤੋਂ ਬਚਾਅ ਸੰਬੰਧੀ ਕੋਈ ਵੀ ਸਵਾਲ ਪੁੱਛ ਸਕਦੇ ਹੋ।'
          : language === 'hi'
          ? 'नमस्ते! मैं आपका पशु पोषण एवं साइलेज सलाहकार हूँ। आप पशु आहार संतुलन, साइलेज निर्माण, एसिडोसिस रोकथाम अथवा चारे की गुणवत्ता से जुड़ा कोई भी प्रश्न पूछ सकते हैं।'
          : 'Hello! I am your AI Cattle Nutrition & Silage Advisor. You can ask me questions about ICAR dairy feeding standards, silage preservation, preventing rumen acidosis, or managing feed spoilage.',
      citations: ['ICAR 2013 Cattle Guidelines'],
      timestamp: new Date(),
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (messageText) => {
    const text = messageText || input;
    if (!text || text.trim() === '') return;

    const userMsg = {
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post('/api/v1/chatbot/message', {
        message: text,
        conversationId,
        language,
      });

      if (res.data.success) {
        if (!conversationId) setConversationId(res.data.conversationId);
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: res.data.reply,
            citations: res.data.citations || [],
            timestamp: new Date(),
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, I encountered an error communicating with the nutrition service. Please try again.',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedFarmBackground variant="pasture">
      <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto h-[calc(100vh-5rem)] flex flex-col space-y-4">
      
      {/* Header Banner */}
      <div className="glass-card p-4 sm:p-5 rounded-3xl border border-white shadow-glass flex items-center justify-between gap-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          {/* 3D Interactive AgriBot Assistant */}
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-agri-forest to-agri-primary text-agri-lime flex items-center justify-center font-bold shadow-xs overflow-hidden">
            <AgriBot3D isThinking={loading} height="56px" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black text-agri-dark tracking-tight flex items-center gap-2">
              <span>{t('chatbot.title')}</span>
              <span className="w-2 h-2 rounded-full bg-agri-lime animate-ping" />
            </h1>
            <p className="text-xs text-slate-500 font-medium">{t('chatbot.subtitle')}</p>
          </div>
        </div>

        <span className="text-[10px] font-black text-agri-forest bg-agri-cream px-3 py-1 rounded-full border border-agri-gold/40 uppercase tracking-wider shadow-xs">
          3D AgriBot • ICAR RAG
        </span>
      </div>

      {/* Suggested Quick Questions */}
      <div className="flex flex-wrap gap-2 flex-shrink-0">
        {t('chatbot.quickQuestions').map((q, i) => (
          <button
            key={i}
            onClick={() => handleSend(q)}
            className="text-[11px] font-bold text-agri-dark bg-white/80 hover:bg-agri-cream hover:text-agri-forest px-3.5 py-1.5 rounded-full border border-agri-gold/25 transition-all text-left shadow-xs card-3d-hover"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto glass-card rounded-3xl border border-white shadow-glass p-4 sm:p-6 space-y-4">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex items-start gap-3 ${
              msg.role === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <div
              className={`w-9 h-9 rounded-2xl flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-xs ${
                msg.role === 'user'
                  ? 'bg-agri-dark text-white'
                  : 'bg-gradient-to-br from-agri-forest to-agri-primary text-agri-lime'
              }`}
            >
              {msg.role === 'user' ? <User className="w-4 h-4 text-white" /> : '🐮'}
            </div>

            <div
              className={`max-w-[82%] rounded-2xl p-4 text-xs leading-relaxed space-y-2 shadow-xs ${
                msg.role === 'user'
                  ? 'bg-gradient-to-r from-agri-forest to-agri-primary text-white rounded-tr-none font-medium'
                  : 'bg-white/95 text-agri-dark border border-slate-200/90 rounded-tl-none font-medium'
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.content}</div>

              {msg.citations?.length > 0 && (
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500">
                  <span className="font-bold text-agri-forest">Scientific Citation:</span>
                  {msg.citations.map((c, idx) => (
                    <span key={idx} className="bg-agri-cream px-2 py-0.5 rounded-md border border-agri-gold/30 text-agri-forest font-bold">
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-agri-forest font-bold p-3 rounded-2xl bg-agri-cream/60 border border-agri-gold/25 w-fit">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-agri-primary" />
            <span>Consulting ICAR dairy nutrition knowledgebase...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2 glass-card p-2 rounded-2xl border border-white shadow-glass flex-shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t('chatbot.placeholder')}
          className="flex-1 px-4 py-2.5 text-xs text-agri-dark font-medium placeholder-slate-400 focus:outline-none bg-transparent"
        />

        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="btn-agri-primary px-4 py-2.5 text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-40"
        >
          <Send className="w-3.5 h-3.5 text-agri-lime" />
          <span>{t('chatbot.send')}</span>
        </button>
      </form>
    </div>
    </AnimatedFarmBackground>
  );
};
