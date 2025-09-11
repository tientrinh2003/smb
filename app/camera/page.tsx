import VideoStream from "@/components/VideoStream";

export default function CameraPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Camera Feed</h1>
      <VideoStream />
    </div>
  );
}
