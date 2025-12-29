
export type NetworkNode = 
  | 'Phone' 
  | 'WiFi Router' 
  | 'ISP Gateway' 
  | 'Internet Core' 
  | 'Server'
  | 'Recursive Resolver'
  | 'Root/TLD Server'
  | 'Authoritative NS';

export type VisualScenario = 'DataFlow' | 'DNSResolution';

export interface ScenarioConfig {
  nodes: NetworkNode[];
  explanations: string[];
  color: string;
}

// Fixed build error by adding the missing Message interface used in GeminiTools.tsx
export interface Message {
  role: 'user' | 'assistant';
  content: string;
  type?: 'thinking' | 'image';
  imageUrl?: string;
  sources?: { uri: string; title: string }[];
}
