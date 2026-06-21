"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { LandingScreen } from "@/components/screens/LandingScreen";
import { SetupScreen } from "@/components/screens/SetupScreen";
import { InterviewScreen } from "@/components/screens/InterviewScreen";
import { FeedbackScreen } from "@/components/screens/FeedbackScreen";
import type { FeedbackReport, Screen, SessionConfig } from "@/lib/session";

export default function Page() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [config, setConfig] = useState<SessionConfig | null>(null);
  const [report, setReport] = useState<FeedbackReport | null>(null);

  return (
    <AnimatePresence mode="wait">
      {screen === "landing" && (
        <LandingScreen onBegin={() => setScreen("setup")} />
      )}
      {screen === "setup" && (
        <SetupScreen
          onBack={() => setScreen("landing")}
          onStart={(c) => {
            setConfig(c);
            setReport(null);
            setScreen("interview");
          }}
        />
      )}
      {screen === "interview" && config && (
        <InterviewScreen
          config={config}
          onExit={() => setScreen("setup")}
          onFinish={(r) => {
            setReport(r);
            setScreen("feedback");
          }}
        />
      )}
      {screen === "feedback" && report && (
        <FeedbackScreen
          report={report}
          onRestart={() => setScreen("setup")}
          onHome={() => setScreen("landing")}
        />
      )}
    </AnimatePresence>
  );
}
