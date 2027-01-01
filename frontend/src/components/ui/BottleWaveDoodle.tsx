/**
 * Refined hand-drawn journal doodle of a tilted round glass bottle holding a
 * detailed curling ocean wave, seafoam spray, and origami paper boat — with a
 * textured cork stopper, wrapped twine, and hanging heart tag (zero words).
 * Anchored in the bottom-right corner behind dashboard content.
 */
export function BottleWaveDoodle() {
  return (
    <div
      className="pointer-events-none fixed right-4 bottom-2 z-0 hidden sm:block md:right-8 md:bottom-4"
      aria-hidden="true"
    >
      <svg
        width={215}
        height={205}
        viewBox="0 0 230 220"
        fill="none"
        className="h-40 w-40 md:h-52 md:w-52"
        style={{ opacity: 0.5 }}
      >
        {/* ─── Subtle layered watercolor washes ─── */}
        {/* Deep trough / wave body */}
        <path
          d="M70 148 C96 154, 126 152, 146 130 C162 112, 166 92, 158 76 C168 79, 178 86, 184 96 C198 118, 196 152, 178 174 C158 196, 120 202, 92 188 C77 180, 70 165, 70 148 Z"
          fill="#5C8FA8"
          fillOpacity={0.28}
        />
        {/* Deeper under-curl shadow inside the barrel */}
        <path
          d="M128 148 C150 140, 167 120, 172 96 C176 114, 180 138, 166 160 C152 180, 122 190, 96 184 C112 180, 122 164, 128 148 Z"
          fill="#3E6B82"
          fillOpacity={0.26}
        />
        {/* Lighter crest foam tint along top edge */}
        <path
          d="M116 66 C134 56, 160 60, 178 74 C194 88, 200 112, 194 134 C188 122, 183 102, 174 88 C164 74, 146 72, 134 80 C124 88, 125 96, 118 88 C111 82, 111 72, 116 66 Z"
          fill="#B6D3DE"
          fillOpacity={0.14}
        />
        {/* Cork soft wash */}
        <path
          d="M59 49 L73 25 C80 19, 89 20, 94 27 L107 52 L83 69 Z"
          fill="#C9A276"
          fillOpacity={0.28}
        />
        {/* Cork shaded right side */}
        <path
          d="M82 23 C87 22, 91 25, 94 29 L106 52 L93 62 Z"
          fill="#8F6B43"
          fillOpacity={0.18}
        />

        {/* ─── Hanging paper tag + tiny heart ─── */}
        <path
          d="M50 104 L32 106 L14 131 L36 149 L57 127 Z"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "120ms" }}
        />
        {/* Subtle inner tag border line */}
        <path
          d="M47 109 L34 111 L20 130"
          stroke="#DCD8D0"
          strokeWidth={0.75}
          strokeOpacity={0.4}
          strokeLinecap="round"
        />
        {/* Eyelet */}
        <circle cx="48" cy="113" r="3.4" stroke="#DCD8D0" strokeWidth={1.3} />
        {/* Tiny heart */}
        <path
          d="M35 129 C33 125, 28 126, 29 130 C30 133, 34 135.5, 37.5 138 C39.5 135, 42 130.5, 41 127 C40 124, 35.5 125, 35 129 Z"
          fill="#D9939B"
          fillOpacity={0.55}
          stroke="#D9939B"
          strokeWidth={1.05}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* ─── Cork stopper with grain & flecks ─── */}
        <path
          d="M60 49 C58 39, 66 28, 76 23 C83 20, 90 23, 94 29 L106 53 C100 59, 91 65, 83 70 Z"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "0ms" }}
        />
        <path d="M66 39 C75 34, 83 31, 91 29" stroke="#C9A276" strokeWidth={1} strokeLinecap="round" strokeOpacity={0.7} />
        <path d="M72 50 C81 45, 90 41, 98 38" stroke="#C9A276" strokeWidth={1} strokeLinecap="round" strokeOpacity={0.65} />
        <path d="M78 60 C86 55, 94 51, 102 48" stroke="#C9A276" strokeWidth={0.9} strokeLinecap="round" strokeOpacity={0.55} />
        {/* Tiny cork stipple dots */}
        <circle cx="75" cy="30" r="0.85" fill="#C9A276" fillOpacity={0.7} />
        <circle cx="85" cy="38" r="0.8" fill="#C9A276" fillOpacity={0.65} />
        <circle cx="80" cy="46" r="0.8" fill="#C9A276" fillOpacity={0.65} />
        <circle cx="94" cy="48" r="0.9" fill="#C9A276" fillOpacity={0.6} />

        {/* ─── Wrapped twine & knot ─── */}
        <path d="M67 57 C78 51, 92 45, 105 43" stroke="#DCD8D0" strokeWidth={1.35} strokeLinecap="round" />
        <path d="M71 61 C82 55, 96 49, 109 47" stroke="#DCD8D0" strokeWidth={1.2} strokeLinecap="round" />
        <circle cx="72" cy="61" r="1.8" fill="#000000" stroke="#DCD8D0" strokeWidth={1.2} />
        <path
          d="M71 63 C71 79, 59 95, 49 111"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1.3}
          strokeLinecap="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "160ms" }}
        />

        {/* ─── Tilted round glass bottle & subtle specular highlight ─── */}
        <path d="M65 56 C61 50, 64 43, 71 39" stroke="#DCD8D0" strokeWidth={1.55} strokeLinecap="round" />
        <path d="M93 29 C100 28, 106 32, 107 40" stroke="#DCD8D0" strokeWidth={1.55} strokeLinecap="round" />
        <path
          d="M78 69 C57 86, 51 116, 58 146 C67 182, 101 204, 139 199 C179 194, 206 160, 203 120 C200 79, 168 49, 127 49 C119 49, 112 50, 106 53"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "60ms" }}
        />
        {/* Delicate curved glass shine on left inner wall */}
        <path
          d="M74 96 C66 112, 65 130, 69 144"
          stroke="#DCD8D0"
          strokeWidth={1.1}
          strokeOpacity={0.32}
          strokeLinecap="round"
        />
        <circle cx="78" cy="88" r="1.2" fill="#DCD8D0" fillOpacity={0.3} />

        {/* ─── Realistic curling ocean wave, barrel hatching & seafoam ─── */}
        {/* Outer main sweeping wave lip & inward curl */}
        <path
          d="M69 148 C96 153, 125 151, 144 132 C160 116, 165 98, 158 83 C152 72, 140 72, 134 80 C129 86, 133 95, 141 96 C145 96, 148 93, 147 89"
          pathLength={1}
          stroke="#9DC4D4"
          strokeWidth={1.65}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "240ms" }}
        />
        {/* Back swelling edge connecting crest down to bottle bottom */}
        <path
          d="M158 79 C169 78, 180 86, 186 98 C196 118, 194 148, 179 170 C162 193, 125 200, 96 188 C80 181, 71 166, 69 148"
          pathLength={1}
          stroke="#8BB6C9"
          strokeWidth={1.45}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "300ms" }}
        />

        {/* Sweeping crest foam scallops arching across the top-right */}
        <path
          d="M108 69 C117 61, 128 63, 134 60 C143 55, 154 57, 162 63 C172 64, 180 71, 183 79 C191 86, 195 96, 194 107 C198 118, 198 132, 193 144"
          pathLength={1}
          stroke="#DCD8D0"
          strokeWidth={1.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: "360ms" }}
        />
        <path
          d="M119 74 C126 68, 135 67, 143 70"
          stroke="#DCD8D0"
          strokeWidth={0.95}
          strokeLinecap="round"
          strokeOpacity={0.75}
        />
        <path
          d="M148 67 C157 67, 166 71, 172 78"
          stroke="#DCD8D0"
          strokeWidth={0.95}
          strokeLinecap="round"
          strokeOpacity={0.7}
        />
        {/* Tiny wispy seafoam spray arcs & droplets */}
        <path
          d="M100 79 C104 74, 110 74, 114 77"
          stroke="#DCD8D0"
          strokeWidth={0.9}
          strokeLinecap="round"
          strokeOpacity={0.6}
        />
        <circle cx="96" cy="86" r="1.2" fill="#DCD8D0" fillOpacity={0.55} />
        <circle cx="105" cy="88" r="0.9" fill="#9DC4D4" fillOpacity={0.65} />
        <circle cx="116" cy="61" r="1" fill="#DCD8D0" fillOpacity={0.5} />
        <circle cx="126" cy="96" r="1" fill="#DCD8D0" fillOpacity={0.55} />

        {/* Layered curving flow lines (give the wave volume & motion) */}
        <path
          d="M144 139 C161 124, 171 106, 169 87"
          stroke="#B6D3DE"
          strokeWidth={1}
          strokeLinecap="round"
          strokeOpacity={0.55}
        />
        <path
          d="M150 148 C169 132, 179 112, 178 92"
          stroke="#9DC4D4"
          strokeWidth={0.95}
          strokeLinecap="round"
          strokeOpacity={0.6}
        />
        <path
          d="M158 156 C176 140, 187 120, 187 102"
          stroke="#7DA9BD"
          strokeWidth={0.9}
          strokeLinecap="round"
          strokeOpacity={0.55}
        />
        <path
          d="M78 159 C104 167, 134 163, 156 143"
          stroke="#9DC4D4"
          strokeWidth={1.05}
          strokeLinecap="round"
          strokeOpacity={0.65}
        />
        <path
          d="M84 170 C112 178, 144 174, 168 152"
          stroke="#7DA9BD"
          strokeWidth={1}
          strokeLinecap="round"
          strokeOpacity={0.6}
        />
        <path
          d="M95 181 C124 188, 154 182, 176 162"
          stroke="#6E9EB3"
          strokeWidth={0.95}
          strokeLinecap="round"
          strokeOpacity={0.55}
        />
        {/* Delicate horizontal trough ripples */}
        <path
          d="M78 153 C86 154, 92 153, 98 154"
          stroke="#DCD8D0"
          strokeWidth={0.85}
          strokeLinecap="round"
          strokeOpacity={0.55}
        />
        <path
          d="M138 148 C144 146, 149 144, 154 141"
          stroke="#DCD8D0"
          strokeWidth={0.85}
          strokeLinecap="round"
          strokeOpacity={0.5}
        />

        {/* ─── Folded origami paper boat riding the trough ─── */}
        {/* Subtle water shadow & wake ripple right under the hull */}
        <path
          d="M98 160 C110 163, 128 163, 141 159"
          stroke="#DCD8D0"
          strokeWidth={0.9}
          strokeLinecap="round"
          strokeOpacity={0.45}
        />
        {/* Hull */}
        <path
          d="M93 141 L107 159 L131 159 L144 140 L119 146 Z"
          fill="#000000"
          fillOpacity={0.82}
          stroke="#DCD8D0"
          strokeWidth={1.45}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Shaded left half of hull for 3D folded look */}
        <path
          d="M93 141 L107 159 L119 159 L119 146 Z"
          fill="#DCD8D0"
          fillOpacity={0.08}
        />
        {/* Inner triangle flaps */}
        <path
          d="M107 143 L118 125 L129 143"
          fill="#000000"
          fillOpacity={0.82}
          stroke="#DCD8D0"
          strokeWidth={1.45}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M107 143 L118 125 L118 146 Z"
          fill="#DCD8D0"
          fillOpacity={0.1}
        />
        {/* Origami crease lines */}
        <path d="M118 125 L118 158" stroke="#DCD8D0" strokeWidth={1.15} strokeLinecap="round" />
        <path d="M97 145 L108 155" stroke="#DCD8D0" strokeWidth={0.8} strokeOpacity={0.5} strokeLinecap="round" />
        <path d="M140 144 L129 155" stroke="#DCD8D0" strokeWidth={0.8} strokeOpacity={0.45} strokeLinecap="round" />
      </svg>
    </div>
  );
}
