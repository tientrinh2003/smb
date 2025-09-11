"use client";

import { useEffect, useRef } from "react";

export default function VideoStream() {
  const videoRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.src = "/api/video_feed"; // proxy sang Flask
    }
  }, []);

  return (
    <div className="flex justify-center items-center h-screen bg-black">
      <img
        ref={videoRef}
        alt="Video Stream"
        className="rounded-2xl shadow-lg"
        style={{ width: "640px", height: "480px" }}
      />
    </div>
  );
}
