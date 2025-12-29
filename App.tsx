
import React from 'react';
import NetworkVisualizer from './components/NetworkVisualizer';
import GeminiTools from './components/GeminiTools';

const App: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      {/* Header */}
      <header className="text-center space-y-6">
        <div className="inline-block px-4 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full">
          <span className="text-blue-400 text-xs font-bold uppercase tracking-widest">Network Engineering 101</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-emerald-400 to-indigo-400 bg-clip-text text-transparent pb-2">
          WiFi Visualized
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
          Ever wondered how a simple tap on your screen travels across the globe and back? 
          Explore the journey of a data packet from your device to the heart of the internet.
        </p>
      </header>

      {/* Primary Content: Visualizer */}
      <main className="space-y-12">
        <section className="space-y-6">
          <div className="flex flex-col items-center text-center space-y-2 mb-8">
            <h2 className="text-2xl font-bold text-slate-100 flex items-center">
              <span className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center mr-4 text-xl shadow-inner border border-blue-500/10">📡</span>
              Interactive Network Topology
            </h2>
            <p className="text-slate-500 text-sm max-w-lg">
              Toggle between standard Web Requests and DNS Resolution to see how different protocols utilize the network stack.
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <NetworkVisualizer />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800 hover:border-blue-500/20 transition-all duration-300 group">
              <div className="text-blue-400 text-2xl mb-3 group-hover:scale-110 transition-transform origin-left">⚡</div>
              <h3 className="font-bold text-base mb-2 text-slate-100">Latency (Ping)</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                The round-trip time (RTT) for a packet to travel from source to destination and back. Factors like physical distance and processing time at each hop contribute to "Lag".
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800 hover:border-emerald-500/20 transition-all duration-300 group">
              <div className="text-emerald-400 text-2xl mb-3 group-hover:scale-110 transition-transform origin-left">📊</div>
              <h3 className="font-bold text-base mb-2 text-slate-100">Throughput vs Bandwidth</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                Bandwidth is the maximum theoretical capacity, while throughput is the actual rate of successful data transfer. Noise and congestion often reduce throughput below bandwidth.
              </p>
            </div>
          </div>
        </section>

        {/* AI Knowledge Base & Tools */}
        <section className="space-y-6 pt-12">
          <div className="flex flex-col items-center text-center space-y-2 mb-8">
            <h2 className="text-2xl font-bold text-slate-100 flex items-center">
              <span className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center mr-4 text-xl shadow-inner border border-purple-500/10">🧪</span>
              AI Networking Lab
            </h2>
            <p className="text-slate-500 text-sm max-w-lg">
              Ask our expert system about complex protocols or generate diagrams using Gemini's multimodal reasoning.
            </p>
          </div>
          <div className="max-w-4xl mx-auto">
            <GeminiTools />
          </div>
        </section>

        {/* Problem Breakdown Section */}
        <section className="bg-slate-900/30 rounded-3xl border border-slate-800/50 p-8 md:p-12 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[120px] rounded-full -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-600/5 blur-[120px] rounded-full -ml-32 -mb-32"></div>
          
          <div className="text-center mb-12 relative">
            <h2 className="text-3xl font-bold mb-4">The Complexity of Connectivity</h2>
            <p className="text-slate-400 max-w-xl mx-auto">WiFi feels like magic, but it's a constant battle against physics and environmental interference.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative">
            <ProblemCard 
              icon="🧱" 
              title="Signal Obstruction" 
              desc="Walls, glass, and even people block high-frequency waves. 5GHz and 6GHz bands offer speed but struggle with range compared to 2.4GHz."
              solution="Strategic router placement and Mesh networking solve dead zones."
            />
            <ProblemCard 
              icon="📻" 
              title="Frequency Congestion" 
              desc="If your neighbors use the same WiFi channel, your devices wait for clear air before sending data, leading to delays."
              solution="802.11ax (WiFi 6) introduced OFDMA to allow multiple users to transmit at once."
            />
            <ProblemCard 
              icon="📦" 
              title="Bit Corruption" 
              desc="Electrical noise or weather can flip bits in transit. If a packet fails its Checksum, it must be discarded and resent."
              solution="TCP's retransmission mechanism ensures reliability, even in 'noisy' environments."
            />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="text-center py-12 border-t border-slate-900">
        <div className="flex justify-center space-x-6 mb-6">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-500/50"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/50"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500/50"></div>
        </div>
        <p className="text-slate-600 text-sm">
          A Network Engineering Visualizer &bull; Built for clarity and curiosity.
        </p>
      </footer>
    </div>
  );
};

const ProblemCard: React.FC<{ icon: string, title: string, desc: string, solution: string }> = ({ icon, title, desc, solution }) => (
  <div className="space-y-4">
    <div className="text-4xl">{icon}</div>
    <h3 className="text-xl font-bold text-slate-100">{title}</h3>
    <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
    <div className="pt-4 border-t border-slate-800">
      <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest block mb-1">Standard Solution:</span>
      <p className="text-xs text-slate-300 italic">{solution}</p>
    </div>
  </div>
);

export default App;
