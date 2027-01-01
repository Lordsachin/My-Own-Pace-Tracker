/**
 * Hand-drawn line-art cluster of three everyday habit & growth doodles anchored
 * on the left margin between ConsistencyDoodles and PlantDoodle:
 * - Tilted dumbbell (physical consistency)
 * - Twin-bell alarm clock (daily rhythm & showing up on time)
 * - Graduation cap (continuous learning)
 *
 * Uses the exact same one-time self-drawing stroke animation
 * (.animate-doodle-draw), muted journal palette, and calm weight as the other
 * dashboard doodles.
 */
export function HabitDoodles() {
  return (
    <div
      className="pointer-events-none fixed top-[58%] left-3 z-0 hidden -translate-y-1/2 sm:block md:left-6"
      aria-hidden="true"
    >
      <svg
        width={180}
        height={170}
        viewBox="0 0 180 170"
        fill="none"
        className="h-32 w-32 md:h-40 md:w-44"
        style={{ opacity: 0.44 }}
      >
        {/* ─── 1. Graduation cap (top-right) ─── */}
        {/* Tilted mortarboard diamond top */}
        <path
          d="M92 34 C104 27, 115 22, 126 17 C137 22, 148 26, 158 31 C146 37, 134 43, 123 48 C112 43, 102 38, 92 34 Z"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1.35}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2120ms" }}
        />
        {/* Subtle front rim bevel for sketch thickness */}
        <path
          d="M93 36 C104 41, 114 46, 123 50 C134 45, 145 39, 156 33"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={0.95}
          strokeOpacity={0.65}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2180ms" }}
        />
        {/* Skullcap base underneath */}
        <path
          d="M104 41 C104 49, 104 54, 105 57 C115 53, 121 54, 124 61 C132 54, 139 53, 145 55 C146 50, 146 44, 145 39"
          pathLength={1}
          stroke="#9EC4D9"
          strokeWidth={1.25}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2240ms" }}
        />
        {/* Center button */}
        <path
          d="M125 30.5 C126.4 30.5, 127.4 31.4, 127.3 32.5 C127.2 33.6, 126.1 34.3, 124.8 34.2 C123.5 34.1, 122.7 33.2, 122.8 32.1 C122.9 31.2, 123.8 30.5, 125 30.5 Z"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={1.05}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2300ms" }}
        />
        {/* Tassel cord draped across board and hanging down */}
        <path
          d="M127.5 32.2 C136 31, 145 30, 153 31 C153 37, 153 43, 153 48"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={1.05}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2340ms" }}
        />
        {/* Tassel fringe flicks */}
        <path
          d="M153 48 L150.5 55"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={0.95}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2390ms" }}
        />
        <path
          d="M153 48 L153 56"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={0.95}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2420ms" }}
        />
        <path
          d="M153 48 L155.5 55"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={0.95}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2450ms" }}
        />

        {/* ─── 2. Twin-bell alarm clock (mid-left) ─── */}
        {/* Outer clock body */}
        <path
          d="M46 57 C59 57, 69 67, 69 80 C69 93, 59 103, 46 103 C33 103, 23 93, 23 80 C23 67, 33 57, 46 57 Z"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1.45}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2520ms" }}
        />
        {/* Inner dial ring */}
        <path
          d="M46 61.5 C56.2 61.5, 64.5 69.8, 64.5 80 C64.5 90.2, 56.2 98.5, 46 98.5 C35.8 98.5, 27.5 90.2, 27.5 80 C27.5 69.8, 35.8 61.5, 46 61.5 Z"
          pathLength={1}
          stroke="#9EC4D9"
          strokeWidth={0.95}
          strokeOpacity={0.7}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2580ms" }}
        />
        {/* Left bell */}
        <path
          d="M22 68 C19 61, 24 53, 31 55 C33 56, 34 57, 35 58"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2640ms" }}
        />
        {/* Right bell */}
        <path
          d="M70 68 C73 61, 68 53, 61 55 C59 56, 58 57, 57 58"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2685ms" }}
        />
        {/* Small top striker arch */}
        <path
          d="M39 54 C43 50, 49 50, 53 54"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={1.05}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2730ms" }}
        />
        {/* Tiny angled feet */}
        <path
          d="M33 99 L27 108.5 C29 109.2, 31.2 108, 33 105.5 L36.5 101"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2775ms" }}
        />
        <path
          d="M59 99 L65 108.5 C63 109.2, 60.8 108, 59 105.5 L55.5 101"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2815ms" }}
        />
        {/* Subtle cardinal dial ticks */}
        <path
          d="M46 64.5 L46 67.5"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={0.95}
          strokeOpacity={0.75}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2860ms" }}
        />
        <path
          d="M61.5 80 L58.5 80"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={0.95}
          strokeOpacity={0.75}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2890ms" }}
        />
        <path
          d="M46 95.5 L46 92.5"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={0.95}
          strokeOpacity={0.75}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2920ms" }}
        />
        <path
          d="M30.5 80 L33.5 80"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={0.95}
          strokeOpacity={0.75}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2950ms" }}
        />
        {/* Clock hands & center pivot */}
        <path
          d="M46 78 L39.5 68"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={1.2}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "2990ms" }}
        />
        <path
          d="M44.5 80 L34.5 82.2"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={1.25}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "3030ms" }}
        />
        <path
          d="M46 78.2 C47.1 78.2, 47.9 79, 47.9 80 C47.9 81, 47.1 81.8, 46 81.8 C44.9 81.8, 44.1 81, 44.1 80 C44.1 79, 44.9 78.2, 46 78.2 Z"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={1.1}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "3065ms" }}
        />

        {/* ─── 3. Tilted dumbbell (lower-right, with tiny star) ─── */}
        <g transform="translate(114 126) rotate(-25)">
          {/* Tiny bar end nub (left) */}
          <path
            d="M-43 -3.2 C-46.2 -3.2, -46.8 3.2, -43 3.2"
            pathLength={1}
            stroke="#DCD8D0"
            strokeWidth={1.2}
            strokeLinecap="round"
            className="animate-doodle-draw"
            style={{ animationDelay: "3140ms" }}
          />
          {/* Left outer smaller weight plate */}
          <path
            d="M-34 -14.5 L-38.5 -14.5 C-43 -14.5, -44.5 -7.5, -44.5 0 C-44.5 7.5, -43 14.5, -38.5 14.5 L-34 14.5"
            pathLength={1}
            stroke="#DCD8D0"
            strokeWidth={1.35}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-doodle-draw"
            style={{ animationDelay: "3190ms" }}
          />
          {/* Left main plate cylinder body */}
          <path
            d="M-21.5 -21.5 L-29.5 -21.5 C-34.5 -21.5, -36.5 -11.5, -36.5 0 C-36.5 11.5, -34.5 21.5, -29.5 21.5 L-21.5 21.5"
            pathLength={1}
            stroke="#DCD8D0"
            strokeWidth={1.45}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-doodle-draw"
            style={{ animationDelay: "3250ms" }}
          />
          {/* Left plate front face curve */}
          <path
            d="M-21.5 -21.5 C-17.2 -21.5, -15.5 -11.5, -15.5 0 C-15.5 11.5, -17.2 21.5, -21.5 21.5 C-25.8 21.5, -27.5 11.5, -27.5 0 C-27.5 -11.5, -25.8 -21.5, -21.5 -21.5 Z"
            pathLength={1}
            stroke="#DCD8D0"
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-doodle-draw"
            style={{ animationDelay: "3310ms" }}
          />
          {/* Central grip bar */}
          <path
            d="M-20 -3.6 L21.5 -3.6"
            pathLength={1}
            stroke="#A8D5A2"
            strokeWidth={1.4}
            strokeLinecap="round"
            className="animate-doodle-draw"
            style={{ animationDelay: "3370ms" }}
          />
          <path
            d="M-20 3.6 L21.5 3.6"
            pathLength={1}
            stroke="#A8D5A2"
            strokeWidth={1.4}
            strokeLinecap="round"
            className="animate-doodle-draw"
            style={{ animationDelay: "3410ms" }}
          />
          {/* Subtle top grip sheen line */}
          <path
            d="M-12 -1.2 C-4 -1.5, 5 -1.5, 13 -1.2"
            pathLength={1}
            stroke="#DCD8D0"
            strokeWidth={0.85}
            strokeOpacity={0.55}
            strokeLinecap="round"
            className="animate-doodle-draw"
            style={{ animationDelay: "3450ms" }}
          />
          {/* Tiny collar ring where bar meets right plate */}
          <path
            d="M21.5 -5.6 C23.8 -5.6, 24.8 -3, 24.8 0 C24.8 3, 23.8 5.6, 21.5 5.6"
            pathLength={1}
            stroke="#A8D5A2"
            strokeWidth={1.15}
            strokeLinecap="round"
            className="animate-doodle-draw"
            style={{ animationDelay: "3470ms" }}
          />
          {/* Right main plate inner face (where bar connects) */}
          <path
            d="M23.5 -21.5 C16.5 -21.5, 14 -11.5, 14 0 C14 11.5, 16.5 21.5, 23.5 21.5 C28.5 21.5, 30.5 11.5, 30.5 0 C30.5 -11.5, 28.5 -21.5, 23.5 -21.5 Z"
            pathLength={1}
            stroke="#DCD8D0"
            strokeWidth={1.45}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-doodle-draw"
            style={{ animationDelay: "3490ms" }}
          />
          {/* Right main plate outer cylinder rim */}
          <path
            d="M23.5 -21.5 L31.5 -21.5 C36.5 -21.5, 38.5 -11.5, 38.5 0 C38.5 11.5, 36.5 21.5, 31.5 21.5 L23.5 21.5"
            pathLength={1}
            stroke="#DCD8D0"
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-doodle-draw"
            style={{ animationDelay: "3545ms" }}
          />
          {/* Right outer smaller weight plate */}
          <path
            d="M36.5 -14.5 L40.5 -14.5 C44.5 -14.5, 46 -7.5, 46 0 C46 7.5, 44.5 14.5, 40.5 14.5 L36.5 14.5"
            pathLength={1}
            stroke="#DCD8D0"
            strokeWidth={1.3}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-doodle-draw"
            style={{ animationDelay: "3595ms" }}
          />
          {/* Tiny bar end nub (right) */}
          <path
            d="M45.5 -3.2 C48.5 -3.2, 49.2 3.2, 45.5 3.2"
            pathLength={1}
            stroke="#DCD8D0"
            strokeWidth={1.2}
            strokeLinecap="round"
            className="animate-doodle-draw"
            style={{ animationDelay: "3640ms" }}
          />
        </g>

        {/* Tiny 5-point hand-drawn star above the dumbbell (from image 1) */}
        <path
          d="M84 95 L85.7 99.6 L90.6 99.8 L86.8 102.8 L88.1 107.4 L84 104.8 L79.9 107.4 L81.2 102.8 L77.4 99.8 L82.3 99.6 Z"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={1.05}
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "3685ms" }}
        />
      </svg>
    </div>
  );
}
