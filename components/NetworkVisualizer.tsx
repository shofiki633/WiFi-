
import React, { useEffect, useRef, useState } from 'react';
// Fix: Import specific functions from d3 to resolve type definition errors where the d3 namespace is not properly recognized
import { select, easeCubicInOut } from 'd3';
import { NetworkNode, VisualScenario, ScenarioConfig } from '../types';

const SCENARIOS: Record<VisualScenario, ScenarioConfig> = {
  DataFlow: {
    nodes: ['Phone', 'WiFi Router', 'ISP Gateway', 'Internet Core', 'Server'],
    explanations: [
      "Your phone encodes data into radio frequency (RF) signals using the 2.4GHz or 5GHz bands.",
      "The Router receives RF signals, converts them back to electrical/optical signals, and applies NAT.",
      "The ISP routes your request through massive fiber networks using BGP.",
      "Data hops through peering points and backbone routers across continents.",
      "The destination server processes your HTTP request and prepares a response."
    ],
    color: "#3b82f6"
  },
  DNSResolution: {
    nodes: ['Phone', 'WiFi Router', 'Recursive Resolver', 'Root/TLD Server', 'Authoritative NS'],
    explanations: [
      "The user types 'google.com'. The phone checks its local cache first, then asks the network.",
      "The router forwards the UDP/53 packet to the configured DNS server (usually provided by the ISP).",
      "The Recursive Resolver (ISP) checks its cache. If missing, it starts the recursive climb.",
      "The Resolver asks Root/TLD servers 'Where is .com?' and then 'Where is google.com?'.",
      "The Authoritative Name Server provides the final IP address (A/AAAA record) to the Resolver."
    ],
    color: "#eab308"
  }
};

const NetworkVisualizer: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [scenario, setScenario] = useState<VisualScenario>('DataFlow');
  const [activeStep, setActiveStep] = useState(0);
  const config = SCENARIOS[scenario];

  useEffect(() => {
    setActiveStep(0);
  }, [scenario]);

  useEffect(() => {
    if (!svgRef.current) return;

    // Fix: Use the imported select function instead of d3.select (Line 44)
    const svg = select(svgRef.current);
    svg.selectAll("*").remove();

    const width = 800;
    const height = 400;
    const margin = { top: 50, right: 80, bottom: 50, left: 80 };

    const nodeSpacing = (width - margin.left - margin.right) / (config.nodes.length - 1);

    // Draw main path
    svg.append("path")
      .attr("d", `M ${margin.left} ${height / 2} L ${width - margin.right} ${height / 2}`)
      .attr("stroke", "#1e293b")
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", "5,5")
      .attr("fill", "none");

    // Draw nodes
    const nodeGroups = svg.selectAll(".node")
      .data(config.nodes)
      .enter()
      .append("g")
      .attr("transform", (d, i) => `translate(${margin.left + i * nodeSpacing}, ${height / 2})`);

    nodeGroups.append("circle")
      .attr("r", 22)
      .attr("fill", (d, i) => i === activeStep ? config.color : "#0f172a")
      .attr("stroke", config.color)
      .attr("stroke-width", 2)
      .attr("class", "transition-all duration-500");

    nodeGroups.append("text")
      .text(d => d)
      .attr("y", 45)
      .attr("text-anchor", "middle")
      .attr("fill", (d, i) => i === activeStep ? "#f8fafc" : "#64748b")
      .attr("font-size", "11px")
      .attr("class", "font-bold tracking-tight uppercase");

    // Packet animation
    const animatePacket = () => {
      const packet = svg.append("circle")
        .attr("r", 7)
        .attr("fill", config.color)
        .attr("cx", margin.left + activeStep * nodeSpacing)
        .attr("cy", height / 2)
        .style("filter", `drop-shadow(0 0 8px ${config.color})`);

      const nextIndex = (activeStep + 1) % config.nodes.length;
      
      packet.transition()
        .duration(800)
        // Fix: Use the imported easeCubicInOut instead of d3.easeCubicInOut (Line 96)
        .ease(easeCubicInOut)
        .attr("cx", margin.left + nextIndex * nodeSpacing)
        .on("end", () => {
          packet.remove();
          setActiveStep(nextIndex);
        });
    };

    const interval = setInterval(animatePacket, 2500);
    return () => clearInterval(interval);
  }, [activeStep, scenario, config]);

  return (
    <div className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden backdrop-blur-md">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-xl font-bold text-white mb-1">Interactive Simulation</h2>
          <p className="text-xs text-slate-400">Watch the flow of data across the network stack</p>
        </div>
        
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button 
            onClick={() => setScenario('DataFlow')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${scenario === 'DataFlow' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Web Request
          </button>
          <button 
            onClick={() => setScenario('DNSResolution')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${scenario === 'DNSResolution' ? 'bg-yellow-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            DNS Lookup
          </button>
        </div>
      </div>
      
      <div className="relative aspect-[16/7] w-full overflow-x-auto bg-slate-950/30 rounded-xl border border-slate-800/50">
        <svg ref={svgRef} viewBox="0 0 800 400" className="w-full h-full min-w-[700px]"></svg>
      </div>

      <div className="mt-8 relative">
        <div className={`absolute -left-1 top-0 bottom-0 w-1 rounded-full transition-colors duration-500`} style={{ backgroundColor: config.color }}></div>
        <div className="pl-6 py-4 bg-slate-950/40 rounded-r-xl border border-l-0 border-slate-800">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider text-white" style={{ backgroundColor: config.color }}>
              Step {activeStep + 1}
            </span>
            <span className="text-xs font-bold text-slate-300">{config.nodes[activeStep]}</span>
          </div>
          <p className="text-slate-200 text-sm leading-relaxed max-w-2xl">
            {config.explanations[activeStep]}
          </p>
        </div>
      </div>
    </div>
  );
};

export default NetworkVisualizer;
