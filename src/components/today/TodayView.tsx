import React from "react";
import { TodoSection } from "./TodoSection";
import { PulseAndDump } from "./PulseAndDump";
import { FocusHUD } from "./FocusHUD";
import { TrackerBento } from "./TrackerBento";
import { ColdTurkeyModule } from "./ColdTurkeyModule";

export function TodayView() {
  return (
    <div className="mx-auto grid max-w-[1440px] gap-4 lg:grid-cols-12">
      {/* LEFT COLUMN: Execution & Pulse */}
      <div className="flex flex-col gap-4 lg:col-span-6">
        <TodoSection />
        <PulseAndDump />
      </div>

      {/* RIGHT COLUMN: Focus Sanctuary, Trackers, Cold Turkey */}
      <div className="flex flex-col gap-4 lg:col-span-6">
        <FocusHUD />
        <TrackerBento />
        <ColdTurkeyModule />
      </div>
    </div>
  );
}
