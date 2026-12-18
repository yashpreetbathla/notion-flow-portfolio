import React, { useEffect, useState } from "react";
import { incrementViewCount } from "../firebase";

export const ViewCounter: React.FC = () => {
  const [views, setViews] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchViews = async () => {
      try {
        const viewCount = await incrementViewCount();
        setViews(viewCount);
      } catch (error) {
        console.error("Error fetching view count:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchViews();
  }, []);

  if (isLoading) {
    return (
      <span className="font-mono tabular-nums text-faint" aria-busy="true">
        ···
      </span>
    );
  }

  return (
    <span className="font-mono tabular-nums">
      {views.toLocaleString()} views
    </span>
  );
};
