/*
  The diffuser drawn in gold line, for the animated sections. Coordinates: 200 wide;
  the bead sits at (100, 92), the glass spans y 166-246.
  fill 0-1 scent level · tone [light, deep] liquid colours · capLift px · stopper 0-1 (the plastic stopper coming out) · cord: length above the bead
*/
export function BottleArt({ fill = 1, capLift = 0, capShift = 0, stopper = 0, cord = 60, id = 'b', wave = 0, tone = ['#E8C27E', '#9A6524'] }) {
  const top = 241 - fill * 66;
  const w = wave * 3;
  return (
    <g className="art-bottle">
      <defs>
        <clipPath id={`${id}-in`}><rect x="63" y="171" width="74" height="70" rx="6" /></clipPath>
        <linearGradient id={`${id}-sc`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tone[0]} stopOpacity=".95" style={{ transition: 'stop-color .8s' }} /><stop offset="1" stopColor={tone[1]} stopOpacity=".95" style={{ transition: 'stop-color .8s' }} />
        </linearGradient>
      </defs>
      {/* cord: two strands down to the bead, then a V to the cap */}
      <path className="ln" d={`M96 ${92 - cord} L98 84 M104 ${92 - cord} L102 84`} />
      <path className="ln" d={`M96 98 L${76 + capShift} ${126 - capLift} M104 98 L${124 + capShift} ${126 - capLift}`} />
      <circle className="ln wood" cx="100" cy="92" r="8" />
      {/* glass and scent */}
      <rect className="ln glass" x="58" y="166" width="84" height="80" rx="9" />
      <g clipPath={`url(#${id}-in)`}>
        <path d={`M60 ${top} Q80 ${top - w} 100 ${top} T140 ${top} V250 H60 Z`} fill={`url(#${id}-sc)`} />
        <path className="ln surf" d={`M60 ${top} Q80 ${top - w} 100 ${top} T140 ${top}`} />
      </g>
      <path className="ln crest" d="M90 196 L100 191 L110 196 L110 207 C110 214 105 218 100 221 C95 218 90 214 90 207 Z" />
      <rect className="ln" x="64" y="171" width="3" height="66" rx="1.5" opacity=".5" />
      {/* the plastic stopper, lifting out */}
      <g style={{ opacity: stopper > 0 && stopper < 1 ? 1 - Math.abs(stopper - .5) * 1.2 : 0 }} transform={`translate(0 ${-stopper * 70})`}>
        <rect className="ln" x="86" y="158" width="28" height="12" rx="3" />
      </g>
      {/* ribbed wooden cap */}
      <g transform={`translate(${capShift} ${-capLift})`}>
        <rect className="ln wood" x="74" y="118" width="52" height="50" rx="6" />
        {[128, 138, 148, 158].map((y) => <path key={y} className="ln rib" d={`M75 ${y} H125`} />)}
      </g>
    </g>
  );
}

/* The 16 ml refill: a clear dropper bottle with a black collar and bulb. Tip of the pipette at (0, 0). */
export function DropperArt({ tone = '#C9973F' }) {
  return (
    <g className="art-dropper">
      <path className="ln" d="M-1.5 0 L-3 -18 L-3 -60 M1.5 0 L3 -18 L3 -60" opacity=".6" />
      <rect className="ln glass" x="-30" y="-150" width="60" height="96" rx="10" />
      <rect x="-26" y="-118" width="52" height="60" rx="6" fill={tone} opacity=".6" style={{ transition: 'fill .8s' }} />
      <rect className="dark" x="-20" y="-180" width="40" height="30" rx="3" />
      <path className="dark" d="M-9 -180 Q-10 -214 0 -216 Q10 -214 9 -180 Z" />
    </g>
  );
}
