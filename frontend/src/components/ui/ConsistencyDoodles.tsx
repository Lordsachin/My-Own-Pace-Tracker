/**
 * Hand-drawn line-art cluster of small consistency doodles tucked directly
 * below PlanetDoodles in the top-left margin. Continues the exact same
 * one-time self-drawing stroke animation (.animate-doodle-draw), muted
 * journal palette, and calm weight as the other dashboard doodles.
 */

interface GridCell {
  x: number;
  y: number;
  checked: boolean;
  accent?: string;
  delayMs: number;
}

const STEPPING_DOTS: { d: string; color: string; delayMs: number }[] = [
  {
    d: "M74 10 C75.8 9.9, 77 11.1, 76.9 12.8 C76.8 14.4, 75.5 15.5, 73.9 15.4 C72.3 15.3, 71.2 14, 71.3 12.4 C71.4 10.9, 72.5 10.1, 74 10 Z",
    color: "#E8C547",
    delayMs: 760,
  },
  {
    d: "M64 18 C65.8 17.9, 67 19.2, 66.8 20.8 C66.6 22.4, 65.3 23.4, 63.7 23.3 C62.1 23.2, 61.1 21.9, 61.3 20.3 C61.5 18.8, 62.5 18.1, 64 18 Z",
    color: "#DCD8D0",
    delayMs: 810,
  },
  {
    d: "M54 26 C55.9 25.9, 57.1 27.2, 56.9 28.9 C56.7 30.5, 55.3 31.6, 53.7 31.4 C52.1 31.2, 51.1 29.9, 51.3 28.3 C51.5 26.9, 52.6 26.1, 54 26 Z",
    color: "#A8D5A2",
    delayMs: 860,
  },
  {
    d: "M46 36 C47.7 35.9, 48.9 37.1, 48.7 38.7 C48.5 40.2, 47.2 41.2, 45.7 41 C44.2 40.8, 43.3 39.6, 43.5 38 C43.7 36.7, 44.6 36.1, 46 36 Z",
    color: "#DCD8D0",
    delayMs: 910,
  },
];

// Tiny 4x2 habit-rhythm grid echoing the activity heatmap.
const GRID_CELLS: GridCell[] = [
  { x: 78, y: 74, checked: true, accent: "#A8D5A2", delayMs: 1300 },
  { x: 92, y: 74, checked: true, accent: "#E8C547", delayMs: 1345 },
  { x: 106, y: 74, checked: false, delayMs: 1390 },
  { x: 120, y: 74, checked: true, accent: "#A8D5A2", delayMs: 1435 },
  { x: 78, y: 89, checked: true, accent: "#9EC4D9", delayMs: 1480 },
  { x: 92, y: 89, checked: true, accent: "#A8D5A2", delayMs: 1525 },
  { x: 106, y: 89, checked: true, accent: "#E8C547", delayMs: 1570 },
  { x: 120, y: 89, checked: false, delayMs: 1615 },
];

function squarePath(x: number, y: number): string {
  return `M${x} ${y + 1.5} C${x + 3} ${y + 0.6}, ${x + 6.5} ${y + 0.5}, ${x + 9.5} ${y + 1.2} C${x + 10.1} ${y + 4}, ${x + 10} ${y + 7}, ${x + 9.3} ${y + 9.6} C${x + 6.5} ${y + 10.1}, ${x + 3.2} ${y + 10.2}, ${x + 0.6} ${y + 9.5} C${x - 0.1} ${y + 6.8}, ${x - 0.2} ${y + 3.8}, ${x} ${y + 1.5} Z`;
}

function checkPath(x: number, y: number): string {
  return `M${x + 2.4} ${y + 5.6} L${x + 4.4} ${y + 7.6} L${x + 7.8} ${y + 3.3}`;
}

export function ConsistencyDoodles() {
  return (
    <div
      className="pointer-events-none fixed top-36 left-4 z-0 hidden sm:block md:top-44 md:left-7"
      aria-hidden="true"
    >
      <svg
        width={150}
        height={200}
        viewBox="0 0 150 200"
        fill="none"
        className="h-40 w-28 md:h-48 md:w-36"
        style={{ opacity: 0.44 }}
      >
        {/* ─── 1. Gentle stepping-dot trail drifting down from the planets ─── */}
        {STEPPING_DOTS.map((dot, index) => (
          <path
            key={index}
            d={dot.d}
            pathLength={1}
            stroke={dot.color}
            strokeWidth={1.15}
            strokeLinecap="round"
            className="animate-doodle-draw"
            style={{ animationDelay: `${dot.delayMs}ms` }}
          />
        ))}

        {/* ─── 2. Miniature hand-drawn hourglass (steady passage of time) ─── */}
        {/* Top & bottom caps */}
        <path
          d="M24 52 C36 50, 50 50, 62 52"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1.4}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "970ms" }}
        />
        <path
          d="M24 106 C36 108, 50 108, 62 106"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1.4}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "1020ms" }}
        />
        {/* Left & right glass curves */}
        <path
          d="M29 53 C29 68, 40 75, 42 79 C40 83, 29 90, 29 105"
          pathLength={1}
          stroke="#9EC4D9"
          strokeWidth={1.35}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "1070ms" }}
        />
        <path
          d="M57 53 C57 68, 46 75, 44 79 C46 83, 57 90, 57 105"
          pathLength={1}
          stroke="#9EC4D9"
          strokeWidth={1.35}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "1115ms" }}
        />
        {/* Upper sand line, falling grain, lower sand mound */}
        <path
          d="M34 64 C39 67, 47 67, 52 64"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={1.05}
          strokeOpacity={0.8}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "1170ms" }}
        />
        <path
          d="M43 80 L43 92"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={1}
          strokeOpacity={0.75}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "1215ms" }}
        />
        <path
          d="M33 103 C38 95, 48 95, 53 103"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={1.1}
          strokeOpacity={0.8}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "1255ms" }}
        />

        {/* ─── 3. Tiny 4x2 rhythm / check grid (showing up day by day) ─── */}
        {GRID_CELLS.map((cell) => (
          <g key={`${cell.x}-${cell.y}`}>
            <path
              d={squarePath(cell.x, cell.y)}
              pathLength={1}
              stroke="#DCD8D0"
              strokeWidth={1.15}
              strokeOpacity={cell.checked ? 0.85 : 0.45}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-doodle-draw"
              style={{ animationDelay: `${cell.delayMs}ms` }}
            />
            {cell.checked && (
              <path
                d={checkPath(cell.x, cell.y)}
                pathLength={1}
                stroke={cell.accent ?? "#A8D5A2"}
                strokeWidth={1.25}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-doodle-draw"
                style={{ animationDelay: `${cell.delayMs + 75}ms` }}
              />
            )}
          </g>
        ))}

        {/* ─── 4. Balanced stacked pebbles / cairn (patience & consistency) ─── */}
        {/* Soft ground line */}
        <path
          d="M22 182 C44 180, 68 180, 92 183"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1}
          strokeOpacity={0.5}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "1670ms" }}
        />
        {/* Bottom pebble */}
        <path
          d="M57 164 C71 163, 79 168, 78 174 C77 180, 66 181, 55 181 C44 180, 35 177, 36 171 C37 166, 45 164, 57 164 Z"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1.45}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "1730ms" }}
        />
        {/* Soft sage highlight contour on bottom pebble */}
        <path
          d="M44 174 C52 177, 62 177, 70 174"
          pathLength={1}
          stroke="#A8D5A2"
          strokeWidth={0.9}
          strokeOpacity={0.65}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "1790ms" }}
        />
        {/* Middle pebble */}
        <path
          d="M56 149 C66 148, 72 152, 71 157 C70 162, 62 164, 54 163 C45 162, 41 159, 42 154 C43 150, 48 149, 56 149 Z"
          pathLength={1}
          stroke="#9EC4D9"
          strokeWidth={1.35}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "1840ms" }}
        />
        {/* Top pebble */}
        <path
          d="M57 137 C63 136, 67 139, 66 143 C65 147, 60 148, 55 147 C50 146, 48 144, 49 140 C50 137, 53 137, 57 137 Z"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "1900ms" }}
        />

        {/* ─── 5. Subtle sparkle & tiny cross to balance PlanetDoodles above ─── */}
        <path
          d="M112 138 L113.1 142.9 L118 144 L113.1 145.1 L112 150 L110.9 145.1 L106 144 L110.9 142.9 Z"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={1.05}
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "1960ms" }}
        />
        <path
          d="M104 37 L104 45"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={0.95}
          strokeOpacity={0.7}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2010ms" }}
        />
        <path
          d="M100 41 L108 41"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={0.95}
          strokeOpacity={0.7}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2040ms" }}
        />
      </svg>
    </div>
  );
}
