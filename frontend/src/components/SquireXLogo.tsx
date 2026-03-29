import { motion } from "framer-motion";

export default function SquireXLogo() {
  return (
    <motion.div
      className="relative flex items-center justify-center text-center select-none"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
    >
      <motion.svg
        width="160"
        height="160"
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        whileHover={{ rotate: 4, scale: 1.05 }}
        transition={{ type: "spring", stiffness: 180 }}
        className="drop-shadow-2xl"
      >
        <defs>
          {/* Ultra-bright gradients */}
          <radialGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00C3FF" stopOpacity="1" />
            <stop offset="25%" stopColor="#00AAFF" stopOpacity="1" />
            <stop offset="50%" stopColor="#0088FF" stopOpacity="1" />
            <stop offset="75%" stopColor="#0066FF" stopOpacity="1" />
            <stop offset="100%" stopColor="#0044FF" stopOpacity="1" />
          </radialGradient>

          {/* Maximum brightness glow filter */}
          <filter id="logoGlow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="2.8" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>

          {/* Intense outer glow */}
          <filter id="outerGlow" x="-150%" y="-150%" width="400%" height="400%">
            <feGaussianBlur stdDeviation="5" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>

          {/* Ultra-bright light gradient */}
          <radialGradient id="lightGradient" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="20%" stopColor="#ccffff" stopOpacity="0.6" />
            <stop offset="40%" stopColor="#99ffff" stopOpacity="0.5" />
            <stop offset="60%" stopColor="#66ffff" stopOpacity="0.4" />
            <stop offset="80%" stopColor="#33ffff" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.1" />
          </radialGradient>

          {/* High-intensity particle gradient */}
          <radialGradient id="particleGradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#00ccff" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#0088ff" stopOpacity="0.6" />
          </radialGradient>
        </defs>

        {/* Ultra-bright background light */}
        <circle cx="80" cy="80" r="75" fill="url(#lightGradient)" opacity="0.6">
          <animate attributeName="opacity" values="0.4;0.8;0.4" dur="3s" repeatCount="indefinite"/>
          <animate attributeName="r" values="70;85;70" dur="5s" repeatCount="indefinite"/>
        </circle>

        {/* Main S X geometric fusion shape */}
        <g transform="translate(80, 80)">
          {/* Left arm of S/X hybrid - cleaner diagonal */}
          <path d="M -40 -40 L -10 0 L -40 40"
                fill="none" stroke="url(#logoGradient)" strokeWidth="6" strokeLinecap="round" filter="url(#logoGlow)">
            <animateTransform attributeName="transform" type="scale" values="1;1.15;1" dur="2s" repeatCount="indefinite"/>
            <animate attributeName="stroke-width" values="5;8;5" dur="2.5s" repeatCount="indefinite"/>
          </path>

          {/* Right arm of S/X hybrid - cleaner diagonal */}
          <path d="M 40 -40 L 10 0 L 40 40"
                fill="none" stroke="url(#logoGradient)" strokeWidth="6" strokeLinecap="round" filter="url(#logoGlow)">
            <animateTransform attributeName="transform" type="scale" values="1.15;1;1.15" dur="2s" repeatCount="indefinite"/>
            <animate attributeName="stroke-width" values="8;5;8" dur="2.5s" repeatCount="indefinite"/>
          </path>

          {/* Center connection point */}
          <circle cx="0" cy="0" r="8" fill="url(#logoGradient)" filter="url(#logoGlow)">
            <animate attributeName="r" values="7;12;7" dur="1.5s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0.9;1;0.9" dur="1.8s" repeatCount="indefinite"/>
          </circle>

          {/* Circuit/gear fusion elements */}
          <g opacity="0.8">
            {/* Gear teeth around the center */}
            <circle cx="0" cy="0" r="25" fill="none" stroke="#39FF14" strokeWidth="2" opacity="0.6">
              <animate attributeName="r" values="22;28;22" dur="3s" repeatCount="indefinite"/>
            </circle>

            {/* Circuit board traces */}
            <g stroke="#00C3FF" strokeWidth="1.5" opacity="0.7">
              <line x1="-35" y1="-15" x2="-25" y2="-15">
                <animate attributeName="opacity" values="0.4;0.9;0.4" dur="2.5s" repeatCount="indefinite"/>
              </line>
              <line x1="-35" y1="-5" x2="-25" y2="-5">
                <animate attributeName="opacity" values="0.9;0.4;0.9" dur="2.5s" repeatCount="indefinite"/>
              </line>
              <line x1="-35" y1="5" x2="-25" y2="5">
                <animate attributeName="opacity" values="0.4;0.9;0.4" dur="2.5s" repeatCount="indefinite"/>
              </line>
              <line x1="-35" y1="15" x2="-25" y2="15">
                <animate attributeName="opacity" values="0.9;0.4;0.9" dur="2.5s" repeatCount="indefinite"/>
              </line>
              <line x1="35" y1="-15" x2="25" y2="-15">
                <animate attributeName="opacity" values="0.9;0.4;0.9" dur="2.5s" repeatCount="indefinite"/>
              </line>
              <line x1="35" y1="-5" x2="25" y2="-5">
                <animate attributeName="opacity" values="0.4;0.9;0.4" dur="2.5s" repeatCount="indefinite"/>
              </line>
              <line x1="35" y1="5" x2="25" y2="5">
                <animate attributeName="opacity" values="0.9;0.4;0.9" dur="2.5s" repeatCount="indefinite"/>
              </line>
              <line x1="35" y1="15" x2="25" y2="15">
                <animate attributeName="opacity" values="0.4;0.9;0.4" dur="2.5s" repeatCount="indefinite"/>
              </line>
            </g>
          </g>
        </g>

        {/* Maximum brightness corner indicators */}
        <g opacity="0.9">
          <circle cx="20" cy="20" r="3" fill="#ffffff" filter="url(#outerGlow)">
            <animate attributeName="r" values="2.5;4.5;2.5" dur="1.8s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0.7;1;0.7" dur="2s" repeatCount="indefinite"/>
          </circle>
          <circle cx="140" cy="20" r="3" fill="#00ccff" filter="url(#outerGlow)">
            <animate attributeName="r" values="4.5;2.5;4.5" dur="1.8s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="1;0.7;1" dur="2s" repeatCount="indefinite"/>
          </circle>
          <circle cx="20" cy="140" r="3" fill="#ffffff" filter="url(#outerGlow)">
            <animate attributeName="r" values="2.5;4.5;2.5" dur="1.8s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0.7;1;0.7" dur="2s" repeatCount="indefinite"/>
          </circle>
          <circle cx="140" cy="140" r="3" fill="#00ccff" filter="url(#outerGlow)">
            <animate attributeName="r" values="4.5;2.5;4.5" dur="1.8s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="1;0.7;1" dur="2s" repeatCount="indefinite"/>
          </circle>
        </g>

        {/* Ultra-intense energy waves */}
        <g opacity="0.5">
          <circle cx="80" cy="80" r="65" fill="none" stroke="#ffffff" strokeWidth="1.5">
            <animate attributeName="r" values="60;75;60" dur="2.5s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0.3;0.7;0.3" dur="2.5s" repeatCount="indefinite"/>
          </circle>
          <circle cx="80" cy="80" r="72" fill="none" stroke="#00ccff" strokeWidth="1.2">
            <animate attributeName="r" values="68;82;68" dur="2.5s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0.7;0.3;0.7" dur="2.5s" repeatCount="indefinite"/>
          </circle>
          <circle cx="80" cy="80" r="79" fill="none" stroke="#66ccff" strokeWidth="1">
            <animate attributeName="r" values="75;89;75" dur="2.5s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0.4;0.2;0.4" dur="2.5s" repeatCount="indefinite"/>
          </circle>
        </g>

        {/* Main text */}
        <text
          x="50%"
          y="85%"
          textAnchor="middle"
          fill="var(--color-neutral)"
          fontSize="12"
          fontFamily="Orbitron, 'Exo 2', 'Rajdhani', sans-serif"
          className="font-bold"
        >
          SQUIRE X OPTIMIZER
        </text>
      </motion.svg>
    </motion.div>
  );
}
