
import React, { useState, useRef } from 'react';
import { askExpert, searchNetworking, generateNetworkDiagram, editDiagram } from '../services/geminiService';
import { Message } from '../types';

const SUGGESTED_PROMPTS = [
  { label: "TCP Handshake", prompt: "Explain the TCP three-way handshake step-by-step using a simple analogy (like a phone call or a formal greeting) so a beginner can understand it easily.", mode: 'expert' as const },
  { label: "WiFi 6 vs 7", prompt: "What are the main differences between WiFi 6 (802.11ax) and WiFi 7 (802.11be)?", mode: 'search' as const },
  { label: "Packet Loss Causes", prompt: "What are the primary causes of packet loss in a home WiFi network and how can they be mitigated?", mode: 'expert' as const },
  { label: "Visualize Topology", prompt: "A detailed network diagram showing a mobile phone connected to a mesh WiFi system with three nodes and a fiber gateway.", mode: 'image' as const }
];

const GeminiTools: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'expert' | 'search' | 'image' | 'edit'>('expert');
  const [imageSize, setImageSize] = useState<'1K' | '2K' | '4K'>('1K');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = async (overridePrompt?: string, overrideMode?: 'expert' | 'search' | 'image' | 'edit') => {
    const activePrompt = overridePrompt || input;
    const activeMode = overrideMode || mode;

    if (!activePrompt.trim() && activeMode !== 'edit') return;
    
    // Check for API key selection when using gemini-3-pro-image-preview
    // This is a mandatory step for high-quality image generation models
    if (activeMode === 'image') {
      try {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        if (!hasKey) {
          await (window as any).aistudio.openSelectKey();
          // Following guidelines: proceed after triggering dialog to avoid race conditions
        }
      } catch (err) {
        console.warn("API Key selection check failed", err);
      }
    }

    setLoading(true);
    if (overrideMode) setMode(overrideMode);

    const userMsg: Message = { role: 'user', content: activePrompt };
    setMessages(prev => [...prev, userMsg]);
    if (!overridePrompt) setInput('');

    try {
      if (activeMode === 'expert') {
        const response = await askExpert(activePrompt);
        setMessages(prev => [...prev, { role: 'assistant', content: response || '', type: 'thinking' }]);
      } else if (activeMode === 'search') {
        const { text, sources } = await searchNetworking(activePrompt);
        setMessages(prev => [...prev, { role: 'assistant', content: text || '', sources }]);
      } else if (activeMode === 'image') {
        const imageUrl = await generateNetworkDiagram(activePrompt, imageSize);
        setMessages(prev => [...prev, { role: 'assistant', content: `Generated diagram for: ${activePrompt}`, type: 'image', imageUrl }]);
      } else if (activeMode === 'edit' && selectedImage) {
        const editedUrl = await editDiagram(selectedImage, activePrompt);
        setMessages(prev => [...prev, { role: 'assistant', content: `Edited your diagram: ${activePrompt}`, type: 'image', imageUrl: editedUrl }]);
      }
    } catch (error: any) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${error.message || 'Something went wrong.'}` }]);
      
      // Handle model access errors by prompting for key re-selection
      if (error.message?.includes("Requested entity was not found")) {
        alert("Model access error. Please select a valid API key from a paid GCP project.");
        if (activeMode === 'image') {
          await (window as any).aistudio.openSelectKey();
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Header / Mode Selector */}
      <div className="p-4 border-b border-slate-800 bg-slate-950/50 space-y-4">
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={() => setMode('expert')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${mode === 'expert' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            🧠 Expert
          </button>
          <button 
            onClick={() => setMode('search')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${mode === 'search' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            🔍 Search
          </button>
          <button 
            onClick={() => setMode('image')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${mode === 'image' ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            🖼️ Diagram
          </button>
          <button 
            onClick={() => setMode('edit')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${mode === 'edit' ? 'bg-orange-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            ✏️ Edit
          </button>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mr-1">Deep Dives:</span>
          {SUGGESTED_PROMPTS.map((s, idx) => (
            <button
              key={idx}
              disabled={loading}
              onClick={() => handleSend(s.prompt, s.mode)}
              className="px-2 py-1 rounded-full bg-slate-800/50 border border-slate-700 text-[10px] text-slate-300 hover:bg-slate-700 hover:border-slate-600 transition disabled:opacity-50"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4 opacity-50 px-8 text-center">
            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <p className="text-sm">Welcome to the AI Networking Lab. Use the chips above to quickly explain fundamental concepts like the <strong>TCP Handshake</strong> or ask your own expert questions.</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[90%] rounded-2xl p-4 shadow-sm ${
              m.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
            }`}>
              {m.type === 'thinking' && <span className="text-[10px] uppercase font-bold text-blue-400 mb-2 block border-b border-blue-500/20 pb-1">Technical Reasoning</span>}
              <div className="prose prose-invert prose-sm max-w-none">
                 <p className="text-sm whitespace-pre-wrap leading-relaxed">{m.content}</p>
              </div>
              
              {m.imageUrl && (
                <div className="mt-4 rounded-xl overflow-hidden border border-slate-700 group relative">
                  <img src={m.imageUrl} alt="AI Generated" className="w-full h-auto transition group-hover:scale-[1.02] duration-300" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                </div>
              )}

              {m.sources && m.sources.length > 0 && (
                <div className="mt-4 pt-3 border-t border-slate-700 space-y-2">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Grounding Sources:</p>
                  <div className="grid grid-cols-1 gap-1">
                    {m.sources.map((s, idx) => (
                      <a key={idx} href={s.uri} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-[11px] text-emerald-400 hover:text-emerald-300 transition truncate">
                        <svg className="w-3 h-3 mr-1.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        {s.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 text-slate-400 rounded-2xl rounded-bl-none p-4 flex items-center space-x-3 border border-slate-700 shadow-inner">
              <div className="flex space-x-1">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
              <span className="text-[11px] font-medium tracking-wide">Processing through {mode} model...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-slate-950/50 border-t border-slate-800">
        {mode === 'image' && (
          <div className="mb-3 space-y-2">
            <div className="flex items-center space-x-4">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Image Resolution:</span>
              <div className="flex bg-slate-900 rounded-lg p-0.5 border border-slate-800">
                {['1K', '2K', '4K'].map((size) => (
                  <button
                    key={size}
                    onClick={() => setImageSize(size as any)}
                    className={`text-[10px] px-3 py-1 rounded-md transition font-bold ${imageSize === size ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-500">Requires a </span>
              <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-[10px] text-blue-400 hover:underline">paid API key from GCP</a>
              <button 
                onClick={() => (window as any).aistudio.openSelectKey()}
                className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-0.5 rounded border border-slate-700 transition"
              >
                Change Key
              </button>
            </div>
          </div>
        )}

        {mode === 'edit' && (
          <div className="mb-3 flex items-center gap-3">
             <button 
              onClick={() => fileInputRef.current?.click()}
              className="text-[10px] bg-orange-600/10 text-orange-400 border border-orange-600/30 px-3 py-1.5 rounded-lg font-bold hover:bg-orange-600/20 transition"
            >
              Upload Reference Image
            </button>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            {selectedImage && (
              <div className="flex items-center gap-2 px-2 py-1 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[10px] text-emerald-400 font-bold">Ref Image Ready</span>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center space-x-3">
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={
                mode === 'expert' ? 'Ask a deep technical question...' :
                mode === 'search' ? 'Search latest standards & news...' :
                mode === 'image' ? 'Describe a network topology...' :
                'Specify edits for the uploaded image...'
              }
              className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-4 pr-10 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-slate-200 resize-none h-12 transition placeholder:text-slate-600"
            />
            <div className="absolute right-3 top-3.5 text-slate-700">
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-semibold bg-slate-800 border border-slate-700 rounded-md">↵</kbd>
            </div>
          </div>
          <button 
            disabled={loading || (!input.trim() && mode !== 'edit')}
            onClick={() => handleSend()}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all p-3.5 rounded-xl shadow-lg shadow-blue-600/20 active:scale-95"
          >
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default GeminiTools;
