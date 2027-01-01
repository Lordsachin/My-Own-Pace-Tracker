/**
 * Hand-drawn line-art cluster of 3 small planets in the top-left corner.
 * Uses the exact same one-time self-drawing stroke animation (.animate-doodle-draw)
 * and calm journal-sketch weight as PlantDoodle in the bottom-left corner.
 */
export function PlanetDoodles() {
  return (
    <div
      className="pointer-events-none fixed top-2 left-3 z-0 hidden sm:block md:top-4 md:left-6"
      aria-hidden="true"
    >
      <svg
        width={190}
        height={160}
        viewBox="0 0 190 160"
        fill="none"
        className="h-32 w-36 md:h-40 md:w-48"
        style={{ opacity: 0.44 }}
      >
        {/* ─── Planet 1: Tilted Saturn-like ringed planet ─── */}
        {/* Back ring arc */}
        <path
          d="M22 68 C26 52, 54 42, 82 47 C100 50, 111 56, 112 64"
          pathLength={1}
          stroke="#C9B8E8"
          strokeWidth={1.35}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "100ms" }}
        />
        {/* Planet body (slightly imperfect hand-drawn circle) */}
        <path
          d="M67 39 C81 38, 92 49, 91 63 C90 77, 78 88, 65 87 C51 86, 41 75, 42 61 C43 48, 53 39, 67 39 Z"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1.55}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "0ms" }}
        />
        {/* Soft atmospheric band lines */}
        <path
          d="M46 56 C57 60, 74 59, 86 53"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={0.95}
          strokeOpacity={0.65}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "160ms" }}
        />
        <path
          d="M46 69 C58 74, 74 73, 87 66"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={0.95}
          strokeOpacity={0.6}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "210ms" }}
        />
        {/* Front ring arc */}
        <path
          d="M112 64 C108 78, 80 86, 52 81 C34 78, 22 73, 22 68"
          pathLength={1}
          stroke="#C9B8E8"
          strokeWidth={1.45}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "260ms" }}
        />

        {/* ─── Planet 2: Smaller cratered planet tucked bottom-right ─── */}
        <path
          d="M126 88 C136 88, 144 96, 143 106 C142 116, 134 123, 124 122 C114 121, 107 113, 108 103 C109 94, 116 88, 126 88 Z"
          pathLength={1}
          stroke="#9EC4D9"
          strokeWidth={1.45}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "340ms" }}
        />
        {/* Tiny crater circles */}
        <path
          d="M119 99 C121 97, 124 98, 124 101 C124 103, 121 104, 119 102 C118 101, 118 100, 119 99 Z"
          pathLength={1}
          stroke="#9EC4D9"
          strokeWidth={0.95}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "420ms" }}
        />
        <path
          d="M131 111 C132 109, 136 109, 136 113 C136 115, 132 116, 131 114 Z"
          pathLength={1}
          stroke="#9EC4D9"
          strokeWidth={0.9}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "460ms" }}
        />

        {/* ─── Planet 3: Tiny orbiting planet with delicate curved orbit ─── */}
        <path
          d="M98 34 C114 26, 136 28, 151 39 C161 46, 165 56, 163 66"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={1}
          strokeOpacity={0.6}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "520ms" }}
        />
        <path
          d="M148 30 C152 30, 155 33, 155 37 C155 41, 152 44, 148 44 C144 44, 141 41, 141 37 C141 33, 144 30, 148 30 Z"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={1.35}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "580ms" }}
        />

        {/* Two subtle hand-drawn sparkles */}
        <path
          d="M36 114 L37.3 118.7 L42 120 L37.3 121.3 L36 126 L34.7 121.3 L30 120 L34.7 118.7 Z"
          pathLength={1}
          stroke="#E8C547"
          strokeWidth={1.1}
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "650ms" }}
        />
        <path
          d="M108 18 L108.9 21.1 L112 22 L108.9 22.9 L108 26 L107.1 22.9 L104 22 L107.1 21.1 Z"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1}
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "700ms" }}
        />
      </svg>
    </div>
  );
}
