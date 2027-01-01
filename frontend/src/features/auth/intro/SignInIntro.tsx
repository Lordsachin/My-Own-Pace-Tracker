import { useEffect, useState } from "react";
import { INTRO_EXIT_MS, INTRO_HOLD_MS } from "../../../lib/motion";
import {
  HeatmapIntroArtwork,
  PlantIntroArtwork,
  RingsIntroArtwork,
} from "./IntroArtwork";

interface SignInIntroProps {
  skipped: boolean;
  onSkip: () => void;
}

const SCENES = [
  { id: 0, text: "Small days add up." },
  { id: 1, text: "Rest is part of it." },
  { id: 2, text: "Grow at your own pace." },
] as const;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function SignInIntro({ skipped, onSkip }: SignInIntroProps) {
  const [sceneIndex, setSceneIndex] = useState<number>(() =>
    prefersReducedMotion() ? SCENES.length : 0,
  );
  const [phase, setPhase] = useState<"enter" | "exit">("enter");

  const settled = skipped || sceneIndex >= SCENES.length;

  useEffect(() => {
    if (settled) return;

    if (phase === "enter") {
      const timer = window.setTimeout(() => {
        setPhase("exit");
      }, INTRO_HOLD_MS);
      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(() => {
      setSceneIndex((prev) => prev + 1);
      setPhase("enter");
    }, INTRO_EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [settled, phase, sceneIndex]);

  const activeScene = !settled ? SCENES[sceneIndex] : null;

  return (
    <header className="relative flex h-44 w-full flex-col items-center justify-center overflow-hidden text-center sm:h-48">
      {!settled && activeScene ? (
        <>
          {/* Outer wrapper handles exit so inner artwork never remounts/blinks */}
          <div
            key={`art-${activeScene.id}`}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 flex items-center justify-center ${
              phase === "exit" ? "animate-intro-art-exit" : ""
            }`}
          >
            <div className="animate-intro-enter flex items-center justify-center">
              {activeScene.id === 0 && <HeatmapIntroArtwork />}
              {activeScene.id === 1 && <RingsIntroArtwork />}
              {activeScene.id === 2 && <PlantIntroArtwork />}
            </div>
          </div>

          {/* Outer wrapper handles scale 1->6 exit; inner h1 handles blur-to-sharp enter */}
          <div
            key={`text-${activeScene.id}`}
            className={`relative z-10 px-2 ${
              phase === "exit" ? "animate-intro-text-exit" : ""
            }`}
          >
            <h1 className="animate-intro-enter font-serif text-4xl font-normal tracking-normal text-text sm:text-5xl">
              {activeScene.text}
            </h1>
          </div>

          {/* Quiet skip control */}
          <button
            type="button"
            onClick={onSkip}
            className="absolute right-0 bottom-1 z-20 px-2 py-1 text-xs text-muted transition-colors hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            Skip
          </button>
        </>
      ) : (
        <div className={skipped ? "" : "animate-intro-enter"}>
          <h1 className="font-serif text-5xl font-normal tracking-normal text-text sm:text-6xl">
            My Own Pace
          </h1>
          <p className="mt-2 text-sm text-muted">Progress without pressure.</p>
        </div>
      )}
    </header>
  );
}
