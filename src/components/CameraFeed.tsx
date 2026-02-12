import { useEffect, useRef } from 'react';
import type { DetectionResult } from '../types/vessel';

interface Props {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  detections: DetectionResult[];
  isActive: boolean;
  modelLoading: boolean;
  modelLoaded: boolean;
  onStart: () => void;
  onStop: () => void;
}

export function CameraFeed({
  videoRef,
  detections,
  isActive,
  modelLoading,
  modelLoaded,
  onStart,
  onStop,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Draw detection bounding boxes
  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    detections.forEach((det) => {
      const [x, y, width, height] = det.bbox;

      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, width, height);

      // Label
      const label = `${det.class} ${(det.score * 100).toFixed(0)}%`;
      ctx.fillStyle = '#00ff88';
      ctx.font = 'bold 16px monospace';
      const textWidth = ctx.measureText(label).width;
      ctx.fillRect(x, y - 24, textWidth + 8, 24);
      ctx.fillStyle = '#000';
      ctx.fillText(label, x + 4, y - 6);
    });
  }, [detections, videoRef]);

  return (
    <div className="camera-feed">
      <div className="camera-viewport">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="camera-video"
        />
        <canvas ref={canvasRef} className="detection-overlay" />

        {!isActive && (
          <div className="camera-placeholder">
            <div className="camera-icon">📷</div>
            <p>Camera not active</p>
            <button onClick={onStart} className="btn btn-primary">
              Start Camera
            </button>
          </div>
        )}

        {isActive && modelLoading && (
          <div className="model-loading-overlay">
            <div className="spinner" />
            <p>Loading detection model...</p>
          </div>
        )}
      </div>

      <div className="camera-controls">
        {isActive ? (
          <button onClick={onStop} className="btn btn-secondary">
            Stop Camera
          </button>
        ) : (
          <button onClick={onStart} className="btn btn-primary">
            Start Camera
          </button>
        )}
        <div className="camera-status">
          <span className={`status-dot ${isActive ? 'active' : 'inactive'}`} />
          <span>
            {isActive
              ? modelLoaded
                ? `Detecting${detections.length > 0 ? ` (${detections.length} boat${detections.length > 1 ? 's' : ''})` : ''}`
                : modelLoading
                  ? 'Loading model...'
                  : 'Camera active'
              : 'Camera off'}
          </span>
        </div>
      </div>
    </div>
  );
}
