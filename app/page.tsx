"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

type VideoStyle = "particles" | "gradient" | "waves" | "matrix" | "geometric";

export default function Home() {
  const [text, setText] = useState("Create Amazing Videos");
  const [style, setStyle] = useState<VideoStyle>("particles");
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const generateVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsGenerating(true);
    setProgress(0);
    setVideoUrl(null);

    const ctx = canvas.getContext("2d")!;
    const width = 1920;
    const height = 1080;
    canvas.width = width;
    canvas.height = height;

    const stream = canvas.captureStream(60);
    const recorder = new MediaRecorder(stream, {
      mimeType: "video/webm;codecs=vp9",
      videoBitsPerSecond: 8000000,
    });

    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      setVideoUrl(url);
      setIsGenerating(false);
    };

    recorder.start();
    mediaRecorderRef.current = recorder;

    const duration = 5000;
    const fps = 60;
    const totalFrames = (duration / 1000) * fps;
    let frame = 0;

    const animate = () => {
      if (frame >= totalFrames) {
        recorder.stop();
        return;
      }

      const t = frame / totalFrames;
      setProgress(Math.round(t * 100));

      // Clear canvas
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, width, height);

      // Render based on style
      switch (style) {
        case "particles":
          renderParticles(ctx, width, height, t);
          break;
        case "gradient":
          renderGradient(ctx, width, height, t);
          break;
        case "waves":
          renderWaves(ctx, width, height, t);
          break;
        case "matrix":
          renderMatrix(ctx, width, height, t);
          break;
        case "geometric":
          renderGeometric(ctx, width, height, t);
          break;
      }

      // Render text
      renderText(ctx, width, height, t);

      frame++;
      requestAnimationFrame(animate);
    };

    animate();
  };

  const renderParticles = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    t: number
  ) => {
    const particleCount = 200;
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2 + t * 2;
      const radius = 200 + Math.sin(t * Math.PI * 2 + i) * 100;
      const x = w / 2 + Math.cos(angle) * radius;
      const y = h / 2 + Math.sin(angle) * radius;
      const size = 3 + Math.sin(t * Math.PI * 4 + i) * 2;

      ctx.fillStyle = `hsla(${(i * 360) / particleCount + t * 360}, 70%, 60%, ${1 - t * 0.3})`;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const renderGradient = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    t: number
  ) => {
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, `hsl(${t * 360}, 70%, 50%)`);
    gradient.addColorStop(0.5, `hsl(${t * 360 + 120}, 70%, 50%)`);
    gradient.addColorStop(1, `hsl(${t * 360 + 240}, 70%, 50%)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    // Add animated circles
    for (let i = 0; i < 5; i++) {
      const x = w / 2 + Math.cos(t * Math.PI * 2 + i * 1.2) * 300;
      const y = h / 2 + Math.sin(t * Math.PI * 2 + i * 1.2) * 300;
      ctx.fillStyle = `hsla(${t * 360 + i * 60}, 80%, 60%, 0.3)`;
      ctx.beginPath();
      ctx.arc(x, y, 150, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const renderWaves = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    t: number
  ) => {
    ctx.fillStyle = "#0a0a1a";
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 10; i++) {
      ctx.strokeStyle = `hsla(${180 + i * 20}, 70%, 60%, ${0.5 - i * 0.04})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x < w; x += 10) {
        const y =
          h / 2 +
          Math.sin(x * 0.01 + t * Math.PI * 2 + i * 0.5) * (100 - i * 8) +
          Math.sin(x * 0.005 + t * Math.PI) * 50;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  };

  const renderMatrix = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    t: number
  ) => {
    ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#0F0";
    ctx.font = "20px monospace";
    const columns = w / 20;
    for (let i = 0; i < columns; i++) {
      const char = String.fromCharCode(0x30a0 + Math.random() * 96);
      const x = i * 20;
      const y = ((t * 500 + i * 100) % h) + 20;
      ctx.fillStyle = `hsla(120, 100%, ${50 + Math.sin(t * Math.PI * 2) * 30}%, ${1 - (y / h) * 0.5})`;
      ctx.fillText(char, x, y);
    }
  };

  const renderGeometric = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    t: number
  ) => {
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(0, 0, w, h);

    const shapes = 8;
    for (let i = 0; i < shapes; i++) {
      const angle = (i / shapes) * Math.PI * 2 + t * Math.PI;
      const x = w / 2 + Math.cos(angle) * 300;
      const y = h / 2 + Math.sin(angle) * 300;
      const size = 100 + Math.sin(t * Math.PI * 2 + i) * 50;
      const rotation = t * Math.PI * 2 + i;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.fillStyle = `hsla(${(i * 360) / shapes + t * 180}, 70%, 60%, 0.7)`;
      ctx.fillRect(-size / 2, -size / 2, size, size);
      ctx.restore();
    }
  };

  const renderText = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    t: number
  ) => {
    const opacity = t < 0.2 ? t / 0.2 : t > 0.8 ? (1 - t) / 0.2 : 1;
    const scale = t < 0.2 ? 0.5 + (t / 0.2) * 0.5 : 1;

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(scale, scale);

    ctx.font = "bold 120px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Shadow
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 10;

    // Outline
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 8;
    ctx.globalAlpha = opacity;
    ctx.strokeText(text, 0, 0);

    // Fill
    const gradient = ctx.createLinearGradient(0, -60, 0, 60);
    gradient.addColorStop(0, "#fff");
    gradient.addColorStop(1, "#ddd");
    ctx.fillStyle = gradient;
    ctx.fillText(text, 0, 0);

    ctx.restore();
  };

  const downloadVideo = () => {
    if (!videoUrl) return;
    const a = document.createElement("a");
    a.href = videoUrl;
    a.download = `video-${Date.now()}.webm`;
    a.click();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-6xl w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl p-8"
        >
          <h1 className="text-5xl font-bold text-white text-center mb-2">
            ✨ AI Video Generator
          </h1>
          <p className="text-white/70 text-center mb-8">
            Create stunning, high-quality videos in seconds
          </p>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label className="block text-white font-semibold mb-2">
                  Video Text
                </label>
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-white/50 border-2 border-white/30 focus:border-white/60 outline-none transition-all"
                  placeholder="Enter your text..."
                  maxLength={50}
                />
              </div>

              <div>
                <label className="block text-white font-semibold mb-3">
                  Animation Style
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(["particles", "gradient", "waves", "matrix", "geometric"] as VideoStyle[]).map(
                    (s) => (
                      <button
                        key={s}
                        onClick={() => setStyle(s)}
                        className={`px-4 py-3 rounded-xl font-medium transition-all capitalize ${
                          style === s
                            ? "bg-white text-purple-600 shadow-lg scale-105"
                            : "bg-white/20 text-white hover:bg-white/30"
                        }`}
                      >
                        {s}
                      </button>
                    )
                  )}
                </div>
              </div>

              <button
                onClick={generateVideo}
                disabled={isGenerating || !text.trim()}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold py-4 rounded-xl hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
              >
                {isGenerating ? `Generating... ${progress}%` : "🎬 Generate Video"}
              </button>

              {videoUrl && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onClick={downloadVideo}
                  className="w-full bg-green-500 text-white font-bold py-4 rounded-xl hover:shadow-2xl transition-all transform hover:scale-105"
                >
                  ⬇️ Download Video
                </motion.button>
              )}
            </div>

            <div className="space-y-4">
              <div className="bg-black/30 rounded-xl overflow-hidden aspect-video">
                <AnimatePresence mode="wait">
                  {videoUrl ? (
                    <motion.video
                      key="video"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      src={videoUrl}
                      controls
                      autoPlay
                      loop
                      className="w-full h-full"
                    />
                  ) : (
                    <motion.div
                      key="placeholder"
                      className="w-full h-full flex items-center justify-center text-white/50"
                    >
                      {isGenerating ? (
                        <div className="text-center">
                          <div className="animate-spin rounded-full h-16 w-16 border-4 border-white/30 border-t-white mb-4 mx-auto"></div>
                          <p className="text-lg font-semibold">Rendering {progress}%</p>
                        </div>
                      ) : (
                        <p className="text-lg">Preview will appear here</p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="text-white/60 text-sm space-y-1 bg-white/5 p-4 rounded-xl">
                <p>✓ 1920x1080 Full HD quality</p>
                <p>✓ 60 FPS smooth animations</p>
                <p>✓ 5 second duration</p>
                <p>✓ VP9 codec for best quality</p>
              </div>
            </div>
          </div>
        </motion.div>

        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}
