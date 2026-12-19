import { useId } from 'react'

/**
 * A drawn parking-garage scene (pure SVG, no image files needed).
 * To use a real photo instead, pass `image` to <LocationCard /> / the details page.
 */
const tones = {
  slate: { ceiling: '#e9eef2', wall: '#c4ced7', floor: '#98a6b2', back: '#34424f', pillar: '#dbe3ea' },
  sky: { ceiling: '#eef5fa', wall: '#cfdde8', floor: '#a7bccb', back: '#3f566b', pillar: '#e1ebf3' },
  sand: { ceiling: '#f5f1e8', wall: '#dbd4c4', floor: '#b6ae9b', back: '#585341', pillar: '#e9e3d6' },
}

const W = 600
const H = 700
const lerp = (a, b, t) => a + (b - a) * t

// back wall rectangle (the vanishing area)
const BX1 = 240
const BX2 = 360
const BY1 = 250
const BY2 = 330

// point on the floor lane that starts at bottom x = xb, depth t (0 = front, 1 = back)
const lane = (xb, t) => ({
  x: lerp(xb, lerp(BX1, BX2, xb / W), t),
  y: lerp(H, BY2, t),
})

export default function ParkingArt({ tone = 'slate', className = '', bays = [3, 5] }) {
  const uid = useId().replace(/:/g, '')
  const c = tones[tone] ?? tones.slate
  const xs = [0, 100, 200, 300, 400, 500, 600]

  // highlighted "free" bays between two neighbouring lane lines
  const bayQuad = (i, t1, t2) => {
    const a = lane(xs[i], t1)
    const b = lane(xs[i + 1], t1)
    const d = lane(xs[i + 1], t2)
    const e = lane(xs[i], t2)
    return `${a.x},${a.y} ${b.x},${b.y} ${d.x},${d.y} ${e.x},${e.y}`
  }

  // pillars stand against the side walls; their base follows the sloping floor line
  const slopeY = (H - BY2) / BX1 // floor edge rises this much per x unit
  const slopeT = BY1 / BX1 // ceiling edge falls this much per x unit
  const pillars = [0.7, 0.45, 0.2].flatMap((t) => {
    const ceilY = lerp(0, BY1, t)
    const floorY = lerp(H, BY2, t)
    const w = lerp(64, 12, t)
    const xl = lerp(0, BX1, t)
    const xr = lerp(W, BX2, t)
    return [
      {
        key: `l${t}`,
        points: `${xl},${ceilY} ${xl + w},${ceilY + slopeT * w} ${xl + w},${floorY - slopeY * w} ${xl},${floorY}`,
      },
      {
        key: `r${t}`,
        points: `${xr},${ceilY} ${xr - w},${ceilY + slopeT * w} ${xr - w},${floorY - slopeY * w} ${xr},${floorY}`,
      },
    ]
  })

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Illustration of a parking garage with free spaces highlighted in green"
      className={className}
    >
      <defs>
        <linearGradient id={`${uid}-floor`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={c.floor} />
          <stop offset="1" stopColor="#6d7c89" />
        </linearGradient>
        <linearGradient id={`${uid}-ceil`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor={c.ceiling} />
        </linearGradient>
        <linearGradient id={`${uid}-glow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.35" />
        </linearGradient>
      </defs>

      {/* back wall */}
      <rect width={W} height={H} fill={c.back} />

      {/* ceiling */}
      <polygon points={`0,0 ${W},0 ${BX2},${BY1} ${BX1},${BY1}`} fill={`url(#${uid}-ceil)`} />
      {/* side walls */}
      <polygon points={`0,0 ${BX1},${BY1} ${BX1},${BY2} 0,${H}`} fill={c.wall} />
      <polygon points={`${W},0 ${BX2},${BY1} ${BX2},${BY2} ${W},${H}`} fill={c.wall} opacity="0.92" />
      {/* floor */}
      <polygon points={`0,${H} ${W},${H} ${BX2},${BY2} ${BX1},${BY2}`} fill={`url(#${uid}-floor)`} />

      {/* ceiling beams */}
      {xs.map((x) => (
        <line
          key={`b${x}`}
          x1={x}
          y1={0}
          x2={lerp(BX1, BX2, x / W)}
          y2={BY1}
          stroke="#aab7c2"
          strokeWidth="3"
          opacity="0.7"
        />
      ))}
      {[0.12, 0.3, 0.52, 0.76].map((t) => (
        <line
          key={`cb${t}`}
          x1={lerp(0, BX1, t)}
          y1={lerp(0, BY1, t)}
          x2={lerp(W, BX2, t)}
          y2={lerp(0, BY1, t)}
          stroke="#9fadb9"
          strokeWidth={lerp(14, 3, t)}
          opacity="0.75"
        />
      ))}
      {/* ceiling light strips */}
      {[0.2, 0.42, 0.64].map((t) => (
        <rect
          key={`ls${t}`}
          x={lerp(150, BX1 + 30, t)}
          y={lerp(0, BY1, t) + lerp(18, 4, t)}
          width={lerp(300, 60, t)}
          height={lerp(10, 2.5, t)}
          rx="3"
          fill="#ffffff"
          opacity="0.95"
        />
      ))}

      {/* pillars (far to near) */}
      {pillars.map((p) => (
        <polygon key={p.key} points={p.points} fill={c.pillar} opacity="0.95" />
      ))}

      {/* floor lane lines */}
      {xs.map((x) => {
        const far = lane(x, 0.92)
        return <line key={`f${x}`} x1={x} y1={H} x2={far.x} y2={far.y} stroke="#ffffff" strokeWidth="4" opacity="0.8" />
      })}
      {[0.18, 0.4, 0.62, 0.8].map((t) => {
        const a = lane(0, t)
        const b = lane(W, t)
        return <line key={`fl${t}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#ffffff" strokeWidth={lerp(3, 1, t)} opacity="0.25" />
      })}

      {/* free-bay highlights */}
      {bays.map((i) => (
        <polygon key={`bay${i}`} points={bayQuad(i, 0.2, 0.62)} fill="#1fae68" opacity="0.4" />
      ))}
      {bays.map((i) => {
        const p = lane((xs[i] + xs[i + 1]) / 2, 0.41)
        return (
          <g key={`pin${i}`}>
            <circle cx={p.x} cy={p.y} r="15" fill="#1fae68" />
            <path
              d={`M${p.x - 6} ${p.y + 0.5} l4.5 4.5 l8 -9`}
              fill="none"
              stroke="#fff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )
      })}

      {/* soft light from the front */}
      <rect width={W} height={H} fill={`url(#${uid}-glow)`} />
    </svg>
  )
}
