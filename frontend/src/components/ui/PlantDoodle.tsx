import { getPlantStage, type PlantStage } from "../../lib/time/plant";

interface PlantDoodleProps {
  activeWeeks: number;
}

export const PLANT_STAGE_PATHS: Record<PlantStage, string[]> = {
  seed: [
    // Soft ground line
    "M54 188 C80 185, 118 186, 146 189",
    // Tiny resting seed
    "M100 184 C93 177, 94 166, 101 163 C108 167, 108 178, 100 184",
    // Delicate inner crease
    "M100 180 C99 175, 100 171, 102 167",
  ],
  sprout: [
    "M52 188 C84 185, 116 186, 148 189",
    // Slightly curved stem
    "M100 186 C99 172, 102 158, 99 144",
    // Left leaf
    "M99 156 C86 151, 79 142, 81 133 C90 135, 97 143, 99 156",
    // Right leaf
    "M100 148 C113 141, 121 133, 120 124 C110 127, 103 136, 100 148",
  ],
  small: [
    "M48 188 C82 185, 122 186, 154 189",
    // Main stem
    "M100 186 C97 166, 103 144, 98 118",
    // Lower left & right leaves
    "M98 160 C82 157, 72 148, 70 139 C82 138, 92 147, 98 160",
    "M100 150 C118 145, 129 136, 132 126 C119 127, 108 136, 100 150",
    // Upper left & right leaves
    "M99 132 C85 127, 78 118, 78 109 C88 112, 95 120, 99 132",
    "M99 124 C112 117, 120 109, 120 99 C110 103, 103 111, 99 124",
    // Top bud leaf
    "M98 118 C95 106, 97 95, 102 88 C106 96, 104 107, 98 118",
  ],
  bushy: [
    "M44 188 C82 184, 122 186, 160 189",
    // Trunk stem
    "M100 186 C98 164, 102 142, 99 112",
    // Left branch
    "M99 156 C83 150, 68 140, 58 124",
    // Right branch
    "M101 146 C118 140, 132 129, 144 114",
    // Sketchy foliage arcs (organic canopy)
    "M62 128 C48 120, 48 102, 62 96 C64 81, 79 72, 94 76",
    "M94 76 C103 63, 123 64, 130 78 C146 78, 155 92, 148 107",
    "M148 107 C154 118, 148 131, 134 134",
    // Inner leaf strokes
    "M74 118 C80 108, 90 106, 97 110",
    "M103 104 C112 96, 124 96, 132 103",
    "M88 89 C96 83, 106 84, 113 91",
    "M66 138 C76 131, 86 132, 94 139",
    "M112 132 C121 124, 130 125, 137 132",
  ],
  tree: [
    "M40 188 C80 184, 124 185, 166 189",
    // Roots
    "M94 186 C86 182, 76 182, 68 186",
    "M107 186 C116 182, 126 182, 134 186",
    // Tapered hand-drawn trunk
    "M95 185 C96 156, 94 132, 97 104",
    "M106 185 C104 156, 106 132, 103 104",
    // Subtle bark ticks
    "M99 164 C100 158, 99 154, 100 148",
    "M101 138 C100 132, 101 127, 100 122",
    // Main branches reaching into canopy
    "M97 122 C84 114, 72 104, 62 92",
    "M103 116 C118 108, 131 98, 141 86",
    "M99 104 C98 88, 100 72, 99 56",
    // Wide organic tree crown
    "M60 108 C42 102, 40 80, 54 68 C50 50, 66 36, 84 40",
    "M84 40 C93 24, 115 24, 124 38 C142 36, 156 50, 151 68",
    "M151 68 C164 78, 162 100, 144 108 C134 114, 120 113, 110 108",
    "M90 109 C79 114, 68 113, 60 108",
    // Gentle interior crown loops
    "M68 82 C76 72, 88 70, 96 76",
    "M104 72 C113 62, 127 62, 136 72",
    "M84 54 C94 46, 108 46, 118 55",
  ],
};

export function PlantDoodle({ activeWeeks }: PlantDoodleProps) {
  const stage = getPlantStage(activeWeeks);
  const paths = PLANT_STAGE_PATHS[stage];

  return (
    <div
      className="pointer-events-none fixed bottom-2 left-4 z-0 hidden sm:block md:bottom-4 md:left-8"
      aria-hidden="true"
    >
      <svg
        key={stage}
        width={190}
        height={190}
        viewBox="0 0 200 200"
        fill="none"
        className="h-36 w-36 md:h-48 md:w-48"
        style={{ opacity: 0.45 }}
      >
        {paths.map((d, index) => (
          <path
            key={index}
            d={d}
            pathLength={1}
            stroke="#A8D5A2"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-doodle-draw"
            style={{ animationDelay: `${index * 65}ms` }}
          />
        ))}
      </svg>
    </div>
  );
}
