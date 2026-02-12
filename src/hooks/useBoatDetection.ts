import { useState, useRef, useCallback, useEffect } from 'react';
import type { DetectionResult } from '../types/vessel';

// Dynamic imports for TensorFlow.js
let cocoSsdModule: typeof import('@tensorflow-models/coco-ssd') | null = null;
let modelInstance: Awaited<ReturnType<typeof import('@tensorflow-models/coco-ssd')['load']>> | null = null;

export function useBoatDetection(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  isActive: boolean,
  interval: number = 2000,
  confidenceThreshold: number = 0.5
) {
  const [detections, setDetections] = useState<DetectionResult[]>([]);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);
  const intervalRef = useRef<number | null>(null);
  const isDetecting = useRef(false);

  const loadModel = useCallback(async () => {
    if (modelInstance) {
      setModelLoaded(true);
      return;
    }

    setModelLoading(true);
    setModelError(null);

    try {
      // Dynamically import TensorFlow.js
      await import('@tensorflow/tfjs');
      cocoSsdModule = await import('@tensorflow-models/coco-ssd');
      modelInstance = await cocoSsdModule.load();
      setModelLoaded(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load detection model';
      setModelError(msg);
      console.error('Model loading error:', err);
    } finally {
      setModelLoading(false);
    }
  }, []);

  const detectFrame = useCallback(async () => {
    if (
      !modelInstance ||
      !videoRef.current ||
      isDetecting.current ||
      videoRef.current.readyState < 2
    ) {
      return;
    }

    isDetecting.current = true;

    try {
      const predictions = await modelInstance.detect(videoRef.current);

      // Filter for boat-related detections
      const boatClasses = ['boat', 'ship'];
      const boatDetections: DetectionResult[] = predictions
        .filter(
          (p) =>
            boatClasses.includes(p.class.toLowerCase()) &&
            p.score >= confidenceThreshold
        )
        .map((p) => ({
          class: p.class,
          score: p.score,
          bbox: p.bbox as [number, number, number, number],
        }));

      setDetections(boatDetections);
    } catch (err) {
      console.error('Detection error:', err);
    } finally {
      isDetecting.current = false;
    }
  }, [videoRef, confidenceThreshold]);

  // Start/stop detection loop
  useEffect(() => {
    if (isActive && modelLoaded) {
      intervalRef.current = window.setInterval(detectFrame, interval);
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [isActive, modelLoaded, interval, detectFrame]);

  // Load model when camera becomes active
  useEffect(() => {
    if (isActive && !modelLoaded && !modelLoading) {
      loadModel();
    }
  }, [isActive, modelLoaded, modelLoading, loadModel]);

  const boatDetected = detections.length > 0;

  return {
    detections,
    boatDetected,
    modelLoading,
    modelLoaded,
    modelError,
  };
}
