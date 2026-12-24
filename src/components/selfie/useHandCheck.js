import { useCallback, useEffect, useRef, useState } from "react";
import { classifyHand, holdMs } from "./gestures";

const steadyFrames = 15;
const steadyShare = 0.75;

let detector;

/** The hand model is a large download, so it loads once and only when asked for. */
function loadDetector() {
  detector ??= (async () => {
    const { FilesetResolver, HandLandmarker } = await import("@mediapipe/tasks-vision");
    const base = `${import.meta.env.BASE_URL}mediapipe`;
    const files = await FilesetResolver.forVisionTasks(`${base}/wasm`);
    return HandLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: `${base}/models/hand_landmarker.task` },
      runningMode: "VIDEO",
      numHands: 2,
    });
  })();
  detector.catch(() => {
    detector = undefined;
  });
  return detector;
}

function photoOf(video) {
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d")?.drawImage(video, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.86);
}

/**
 * Opens the camera and waits for one hand sign to be held steady.
 *
 * stage    off, opening, loading, looking or held
 * problem  denied, missing or detector when it can't go on
 * seen     the sign currently in front of the camera, right or wrong
 * onTick   gets how much of the hold is done, 0 to 1, on every frame
 */
export function useHandCheck({ sign, onTick, onHeld }) {
  const videoRef = useRef(null);
  const [stage, setStage] = useState("off");
  const [problem, setProblem] = useState("");
  const [seen, setSeen] = useState("");
  const live = useRef({ run: 0, frame: 0, stream: null });
  const latest = useRef({ sign, onTick, onHeld });

  useEffect(() => {
    latest.current = { sign, onTick, onHeld };
  });

  const stop = useCallback(() => {
    const now = live.current;
    now.run += 1;
    cancelAnimationFrame(now.frame);
    now.stream?.getTracks().forEach((track) => track.stop());
    now.stream = null;
  }, []);

  useEffect(() => stop, [stop]);

  const start = useCallback(async () => {
    stop();
    const now = live.current;
    const run = now.run;
    const current = () => now.run === run;
    const giveUp = (reason) => {
      if (!current()) return;
      stop();
      setProblem(reason);
      setStage("off");
    };

    setProblem("");
    setSeen("");
    setStage("opening");

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 720 } } });
    } catch (error) {
      giveUp(error?.name === "NotAllowedError" || error?.name === "SecurityError" ? "denied" : "missing");
      return;
    }
    if (!current()) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    now.stream = stream;
    const video = videoRef.current;
    video.srcObject = stream;
    video.play().catch(() => {});
    setStage("loading");

    let hands;
    try {
      hands = await loadDetector();
    } catch {
      giveUp("detector");
      return;
    }
    if (!current()) return;
    setStage("looking");

    let since = 0;
    let wanted = latest.current.sign;
    let frames = [];

    const look = () => {
      if (!current()) return;
      now.frame = requestAnimationFrame(look);
      if (video.readyState < 2) return;

      const at = performance.now();
      const { landmarks = [] } = hands.detectForVideo(video, at);
      const { sign: target, onTick: tick, onHeld: done } = latest.current;
      if (target !== wanted) {
        wanted = target;
        frames = [];
        since = 0;
      }

      const found = landmarks.map(classifyHand).filter((entry) => entry.score >= 0.8);
      const hit = found.find((entry) => entry.key === target);
      setSeen((hit ?? found[0])?.key ?? "");

      frames.push(Boolean(hit));
      if (frames.length > steadyFrames) frames.shift();
      const steady = frames.filter(Boolean).length / frames.length >= steadyShare;

      if (!steady) {
        since = 0;
        tick?.(0);
        return;
      }
      since ||= at;
      const part = Math.min(1, (at - since) / holdMs);
      tick?.(part);
      if (part >= 1) {
        const photo = photoOf(video);
        stop();
        setStage("held");
        navigator.vibrate?.(60);
        done?.({ photo, seen: hit?.key ?? target });
      }
    };
    now.frame = requestAnimationFrame(look);
  }, [stop]);

  const reset = useCallback(() => {
    stop();
    setStage("off");
    setProblem("");
    setSeen("");
  }, [stop]);

  return { videoRef, stage, problem, seen, start, reset };
}
