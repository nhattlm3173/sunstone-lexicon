"use client";

import { useState } from "react";
import { Segmented } from "antd";
import { SessionTopbar } from "@/components/session-topbar";
import { StudySession } from "@/components/study-session";
import { demoWords } from "@/lib/demo-words";
import { createQuizSeed } from "@/lib/quiz-shuffle";

type DemoMode = "learn" | "review";

export function DemoSession() {
  const [{ mode, shuffleSeed }, setSession] = useState<{ mode: DemoMode; shuffleSeed: number }>({ mode: "learn", shuffleSeed: 0 });

  return <>
    <SessionTopbar href="/">
      <Segmented<DemoMode>
        className="session-mode"
        aria-label="Chế độ xem thử"
        value={mode}
        onChange={(mode) => setSession({ mode, shuffleSeed: createQuizSeed() })}
        options={[
          { label: "Học từ mới", value: "learn" },
          { label: "Ôn tập", value: "review" },
        ]}
      />
    </SessionTopbar>
    <StudySession key={mode} title="Công việc" words={demoWords} pool={demoWords} shuffleSeed={shuffleSeed} demo mode={mode} />
  </>;
}
