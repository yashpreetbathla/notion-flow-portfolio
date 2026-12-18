import React from "react";
import { Eye } from "lucide-react";
import { ViewCounter } from "./ViewCounter";

/** Inline "views" readout for the hero meta row. */
export const ViewIndicator: React.FC = () => {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Eye aria-hidden className="size-3.5" strokeWidth={1.5} />
      <ViewCounter />
    </span>
  );
};
