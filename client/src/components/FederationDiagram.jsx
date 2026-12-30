import { motion, useReducedMotion } from 'framer-motion';

// Four hospitals around an aggregator. When `running`, weight updates travel inward,
// the new global model travels back out, and each round drops a block onto the ledger strip.
const NODES = [
  { code: 'NCH', name: 'Nagpur Central', x: 90, y: 70, color: '#0E7C7B' },
  { code: 'VHI', name: 'Vidarbha Heart', x: 510, y: 70, color: '#2B59C3' },
  { code: 'WRC', name: 'Wardha Rural', x: 90, y: 250, color: '#B7791F' },
  { code: 'ACH', name: 'Amravati City', x: 510, y: 250, color: '#8E44AD' },
];
const CENTER = { x: 300, y: 160 };

export default function FederationDiagram({ running = false, inactive = [], blocks = 5, phase, className = '' }) {
  const reduce = useReducedMotion();
  const animate = running && !reduce;
  return (
    <svg viewBox="0 0 600 380" className={`w-full ${className}`} role="img" aria-label="Hospitals send model updates to an aggregator; each round is recorded on a blockchain ledger.">
      {NODES.map((n) => {
        const off = inactive.includes(n.code);
        return (
          <g key={n.code} opacity={off ? 0.3 : 1}>
            <line x1={n.x} y1={n.y} x2={CENTER.x} y2={CENTER.y} stroke="#D3DDE2" strokeWidth="2" strokeDasharray="4 5" />
            {animate && !off && (
              <>
                <motion.circle r="6" fill={n.color}
                  initial={{ cx: n.x, cy: n.y, opacity: 0 }}
                  animate={{ cx: [n.x, CENTER.x], cy: [n.y, CENTER.y], opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 0.9, ease: 'easeIn' }} />
                <motion.rect width="9" height="9" rx="2" fill="#14263B"
                  initial={{ x: CENTER.x - 4.5, y: CENTER.y - 4.5, opacity: 0 }}
                  animate={{ x: [CENTER.x - 4.5, n.x - 4.5], y: [CENTER.y - 4.5, n.y - 4.5], opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 0.9, repeat: Infinity, repeatDelay: 1.1, delay: 1.1, ease: 'easeOut' }} />
              </>
            )}
          </g>
        );
      })}

      {NODES.map((n) => {
        const off = inactive.includes(n.code);
        return (
          <g key={`${n.code}-node`} opacity={off ? 0.35 : 1}>
            <rect x={n.x - 72} y={n.y - 34} width="144" height="68" rx="10" fill="#fff" stroke={n.color} strokeWidth="1.5" />
            <rect x={n.x - 72} y={n.y - 34} width="6" height="68" rx="3" fill={n.color} />
            <text x={n.x - 56} y={n.y - 8} fontSize="14" fontWeight="700" fill="#14263B">{n.name}</text>
            <text x={n.x - 56} y={n.y + 12} fontSize="11.5" fill="#4A5B6E">{off ? 'Paused' : 'Records stay here'}</text>
            {/* database glyph */}
            <g transform={`translate(${n.x + 44}, ${n.y - 2})`} fill="none" stroke={n.color} strokeWidth="1.5">
              <ellipse cx="0" cy="-8" rx="9" ry="3.5" />
              <path d="M-9 -8v14c0 2 4 3.5 9 3.5s9-1.5 9-3.5V-8" />
              <path d="M-9 -1c0 2 4 3.5 9 3.5s9-1.5 9-3.5" />
            </g>
          </g>
        );
      })}

      <g>
        <motion.circle cx={CENTER.x} cy={CENTER.y} r="46" fill="#14263B"
          animate={animate ? { r: [46, 50, 46] } : { r: 46 }}
          transition={{ duration: 2, repeat: animate ? Infinity : 0 }} />
        <text x={CENTER.x} y={CENTER.y - 4} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">Aggregator</text>
        <text x={CENTER.x} y={CENTER.y + 14} textAnchor="middle" fontSize="11" fill="#9FB3C5">FedAvg</text>
      </g>

      {/* ledger strip */}
      <line x1={CENTER.x} y1={CENTER.y + 46} x2={CENTER.x} y2="318" stroke="#B7791F" strokeWidth="1.5" strokeDasharray="3 4" />
      <text x="40" y="306" fontSize="11.5" fontWeight="600" fill="#8A5A13">Ledger</text>
      {Array.from({ length: Math.min(blocks, 9) }).map((_, i) => {
        const x = 40 + i * 58;
        return (
          <g key={i}>
            {i > 0 && <line x1={x - 14} y1="336" x2={x} y2="336" stroke="#B7791F" strokeWidth="1.5" />}
            <motion.rect x={x} y="320" width="44" height="32" rx="5" fill="#F6ECDA" stroke="#B7791F" strokeWidth="1.5"
              initial={false}
              animate={animate && i === Math.min(blocks, 9) - 1 ? { opacity: [0.3, 1, 0.3] } : { opacity: 1 }}
              transition={{ duration: 1.4, repeat: animate ? Infinity : 0 }} />
            <text x={x + 22} y="340" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#8A5A13">#{i}</text>
          </g>
        );
      })}
      {phase && (
        <text x={CENTER.x} y="28" textAnchor="middle" fontSize="13" fontWeight="600" fill="#0A5E5D">{phase}</text>
      )}
    </svg>
  );
}
