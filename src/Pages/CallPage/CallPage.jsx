import React, { useState, useEffect, useRef } from "react";
import {
  Mic, MicOff, Video, VideoOff, Monitor, PhoneOff,
  RefreshCw, Activity, Clock, Sparkles, LogOut,
  Phone, PhoneIncoming, PhoneMissed, PhoneOutgoing,
  ArrowDownLeft, ArrowUpRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

// ─────────────────────────────────────────────────────────────────────────────
// Audio helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Incoming ringtone — classic double-beep (440+480 Hz) */
function createIncomingRingtone(ctx) {
  let stopped = false;
  let tid;

  const beep = (t) => {
    [440, 480].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.25, t + 0.05);
      gain.gain.setValueAtTime(0.25, t + 0.38);
      gain.gain.linearRampToValueAtTime(0, t + 0.4);
      osc.start(t); osc.stop(t + 0.4);
    });
  };

  const loop = () => {
    if (stopped) return;
    const now = ctx.currentTime;
    beep(now);
    beep(now + 0.5);
    tid = setTimeout(loop, 2500);
  };

  loop();
  return () => { stopped = true; clearTimeout(tid); };
}

/** Outgoing dial tone — slow repeating 425 Hz pulse */
function createOutgoingDialTone(ctx) {
  let stopped = false;
  let tid;

  const pulse = () => {
    if (stopped) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.setValueAtTime(425, ctx.currentTime);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.18, ctx.currentTime + 0.95);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.0);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 1.0);
    tid = setTimeout(pulse, 3000);
  };

  pulse();
  return () => { stopped = true; clearTimeout(tid); };
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared media helpers
// ─────────────────────────────────────────────────────────────────────────────
const stopStream = (stream) => {
  if (stream) stream.getTracks().forEach((t) => t.stop());
};

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
};

// ─────────────────────────────────────────────────────────────────────────────
// INCOMING CALL SCREEN
// ─────────────────────────────────────────────────────────────────────────────
function IncomingScreen({ caller, onAnswer, onDecline }) {
  return (
    <div className="min-h-screen bg-[#0a0a0c] flex flex-col items-center justify-center gap-8 text-white select-none relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(34,197,94,0.12)_0%,transparent_65%)] pointer-events-none" />

      {/* Badge */}
      <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 px-4 py-1.5 rounded-full text-green-400 text-xs font-medium">
        <ArrowDownLeft className="w-3.5 h-3.5" />
        Incoming Call
      </div>

      {/* Avatar + rings */}
      <div className="relative flex items-center justify-center">
        <span className="absolute w-52 h-52 rounded-full border border-green-500/15 animate-ping" style={{ animationDuration: "1.8s" }} />
        <span className="absolute w-40 h-40 rounded-full border border-green-500/25 animate-ping" style={{ animationDuration: "1.8s", animationDelay: "0.4s" }} />
        <div className="w-28 h-28 rounded-full bg-linear-to-tr from-green-500 to-emerald-400 shadow-[0_0_60px_rgba(34,197,94,0.4)] flex items-center justify-center text-3xl font-bold select-none">
          {caller.avatar}
        </div>
      </div>

      {/* Caller info */}
      <div className="text-center space-y-1">
        <p className="text-2xl font-semibold">{caller.name}</p>
        <p className="text-sm text-gray-400">{caller.subtitle}</p>
      </div>

      {/* Sound bars */}
      <div className="flex items-end gap-1 h-8">
        {[12, 22, 30, 22, 12].map((h, i) => (
          <span key={i} className="w-1 bg-green-400 rounded-full animate-bounce"
            style={{ height: h, animationDelay: `${i * 0.12}s` }} />
        ))}
      </div>

      {/* Buttons */}
      <div className="flex items-center gap-14">
        <div className="flex flex-col items-center gap-2">
          <button
            onClick={onDecline}
            className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 active:scale-95 transition-all flex items-center justify-center shadow-lg shadow-red-500/30"
          >
            <PhoneOff className="w-6 h-6" />
          </button>
          <span className="text-xs text-gray-400">Decline</span>
        </div>

        <div className="flex flex-col items-center gap-2">
          <button
            onClick={onAnswer}
            className="w-16 h-16 rounded-full bg-green-500 hover:bg-green-600 active:scale-95 transition-all flex items-center justify-center shadow-lg shadow-green-500/30 animate-pulse"
          >
            <Phone className="w-6 h-6" />
          </button>
          <span className="text-xs text-gray-400">Answer</span>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// OUTGOING CALL SCREEN
// ─────────────────────────────────────────────────────────────────────────────
function OutgoingScreen({ callee, onCancel }) {
  const [dots, setDots] = useState(".");
  useEffect(() => {
    const t = setInterval(() => setDots((d) => (d.length >= 3 ? "." : d + ".")), 600);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0c] flex flex-col items-center justify-center gap-8 text-white select-none relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(0,114,255,0.12)_0%,transparent_65%)] pointer-events-none" />

      {/* Badge */}
      <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 px-4 py-1.5 rounded-full text-blue-400 text-xs font-medium">
        <ArrowUpRight className="w-3.5 h-3.5" />
        Outgoing Call
      </div>

      {/* Avatar + rotating orbit ring */}
      <div className="relative flex items-center justify-center">
        {/* Orbit ring */}
        <svg className="absolute w-52 h-52 animate-spin" style={{ animationDuration: "3s" }} viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(0,114,255,0.15)" strokeWidth="1" strokeDasharray="12 8" />
        </svg>
        <svg className="absolute w-40 h-40 animate-spin" style={{ animationDuration: "2s", animationDirection: "reverse" }} viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(0,242,254,0.12)" strokeWidth="1" strokeDasharray="6 10" />
        </svg>

        <div className="w-28 h-28 rounded-full bg-linear-to-tr from-blue-600 to-cyan-400 shadow-[0_0_60px_rgba(0,242,254,0.4)] flex items-center justify-center text-3xl font-bold">
          {callee.avatar}
        </div>
      </div>

      {/* Callee info */}
      <div className="text-center space-y-1">
        <p className="text-2xl font-semibold">{callee.name}</p>
        <p className="text-sm text-gray-400">Calling{dots}</p>
      </div>

      {/* Dial tone visualizer */}
      <div className="flex items-center gap-2 h-10">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <span
            key={i}
            className="w-0.5 bg-cyan-400/60 rounded-full"
            style={{
              height: Math.sin((Date.now() / 300 + i) % Math.PI) * 20 + 8,
              animation: `bounce ${0.8 + i * 0.1}s ease-in-out infinite`,
              animationDelay: `${i * 0.1}s`,
            }}
          />
        ))}
      </div>

      {/* Cancel button */}
      <div className="flex flex-col items-center gap-2">
        <button
          onClick={onCancel}
          className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 active:scale-95 transition-all flex items-center justify-center shadow-lg shadow-red-500/30"
        >
          <PhoneOff className="w-6 h-6" />
        </button>
        <span className="text-xs text-gray-400">Cancel</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DISCONNECTED SCREEN
// ─────────────────────────────────────────────────────────────────────────────
function DisconnectedScreen({ duration, callType, onCallAgain, onExit }) {
  return (
    <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center p-4 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(239,68,68,0.07)_0%,transparent_65%)] pointer-events-none" />
      <div className="relative w-full max-w-sm bg-[#121218] border border-white/10 rounded-3xl p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-red-500/15 flex items-center justify-center mx-auto">
          <PhoneOff className="w-7 h-7 text-red-400" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold">Call Ended</h2>
          <p className="text-sm text-gray-400 mt-1">Duration: {formatTime(duration)}</p>
        </div>

        {/* Show call type chip */}
        <div className={`inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full border ${
          callType === "incoming"
            ? "bg-green-500/10 border-green-500/30 text-green-400"
            : "bg-blue-500/10 border-blue-500/30 text-blue-400"
        }`}>
          {callType === "incoming"
            ? <><ArrowDownLeft className="w-3 h-3" /> Incoming</>
            : <><ArrowUpRight className="w-3 h-3" /> Outgoing</>
          }
        </div>

        <button
          onClick={onCallAgain}
          className="w-full bg-cyan-500 hover:bg-cyan-600 transition py-3 rounded-full flex items-center justify-center gap-2 font-medium"
        >
          <RefreshCw className="w-4 h-4" /> Call Again
        </button>
        <button
          onClick={onExit}
          className="w-full border border-white/10 py-3 rounded-full flex items-center justify-center gap-2 hover:bg-white/10 transition text-gray-400 hover:text-white"
        >
          <LogOut className="w-4 h-4" /> Exit
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN CONNECTED CALL UI
// ─────────────────────────────────────────────────────────────────────────────
function ConnectedScreen({
  callType, contact, isMuted, isCameraOff, isScreenSharing,
  callDuration, videoRef,
  onMicToggle, onCameraToggle, onScreenShare, onEndCall,
  cameraError, micError,
}) {
  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white flex flex-col p-3 sm:p-4 md:p-6 overflow-hidden">
      {cameraError && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-500/20 border border-red-500/40 px-4 py-2 rounded-full text-xs">
          📷 {cameraError}
        </div>
      )}
      {micError && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-red-500/20 border border-red-500/40 px-4 py-2 rounded-full text-xs">
          🎙 {micError}
        </div>
      )}

      <div className="flex flex-col lg:grid lg:grid-cols-4 gap-4 flex-1">
        {/* Video */}
        <div className="lg:col-span-3 relative rounded-2xl overflow-hidden bg-[#121218] border border-white/10 min-h-75 sm:min-h-100 lg:min-h-full flex items-center justify-center">
          <video
            ref={videoRef}
            autoPlay playsInline muted
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${isCameraOff ? "opacity-0" : "opacity-100"}`}
          />

          {/* Placeholder */}
          <div className={`flex flex-col items-center gap-4 transition duration-300 z-10 ${isCameraOff ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-linear-to-tr from-blue-500 to-cyan-400 animate-pulse flex items-center justify-center text-3xl">
              {contact.avatar}
            </div>
            <p className="text-base font-medium">{contact.name}</p>
            <p className="text-sm text-gray-400">AI Assistant is listening...</p>
          </div>

          {/* Status bar */}
          <div className="absolute top-3 left-3 right-3 flex justify-between z-20">
            <div className={`px-3 py-1 rounded-full text-xs flex items-center gap-2 border backdrop-blur-md ${
              callType === "incoming"
                ? "bg-green-500/10 border-green-500/30 text-green-300"
                : "bg-blue-500/10 border-blue-500/30 text-blue-300"
            }`}>
              {callType === "incoming"
                ? <><ArrowDownLeft className="w-3 h-3" /> Incoming</>
                : <><ArrowUpRight className="w-3 h-3" /> Outgoing</>
              }
            </div>
            <div className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs flex items-center gap-1 border border-white/10">
              <Clock className="w-3 h-3" /> {formatTime(callDuration)}
            </div>
          </div>

          {/* PiP */}
          {!isCameraOff && (
            <div className="absolute bottom-3 right-3 w-28 sm:w-36 aspect-video bg-[#16192b] rounded-xl border border-white/10 flex items-center justify-center z-20">
              <div className="w-10 h-10 rounded-full bg-linear-to-tr from-blue-500 to-cyan-400 animate-pulse" />
              <span className="absolute bottom-1 left-1 text-[10px] bg-black/50 px-2 py-1 rounded-full flex items-center gap-1">
                <Sparkles className="w-2 h-2" /> AI
              </span>
            </div>
          )}

          {isMuted && (
            <div className="absolute bottom-3 left-3 bg-red-500/20 border border-red-500/40 text-red-300 text-xs px-3 py-1 rounded-full flex items-center gap-1 z-20">
              <MicOff className="w-3 h-3" /> Muted
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-4">
          <div className="bg-[#121218] border border-white/10 rounded-2xl p-4 flex flex-col h-60 lg:flex-1 overflow-hidden">
            <h3 className="text-xs uppercase text-gray-400 mb-4">Live Transcript</h3>
            <div className="overflow-y-auto text-xs space-y-4 pr-1">
              <p className="text-cyan-300"><strong>AI:</strong> Hello! How can I help you?</p>
              <p><strong>You:</strong> Check system latency.</p>
              <p className="text-cyan-300"><strong>AI:</strong> Network looks stable.</p>
              <div className="flex items-center gap-1 pt-1">
                {[0, 1, 2].map(i => (
                  <span key={i} className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>

          <div className="bg-[#121218] border border-white/10 rounded-2xl p-4">
            <h3 className="text-xs uppercase text-gray-400 mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" /> Stream Metrics
            </h3>
            <div className="text-xs space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Latency</span>
                <span className="text-green-400">42 ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Video</span>
                <span className={isCameraOff ? "text-red-400" : "text-green-400"}>
                  {isCameraOff ? "Off" : "Live"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Mic</span>
                <span className={isMuted ? "text-red-400" : "text-green-400"}>
                  {isMuted ? "Muted" : "Active"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Type</span>
                <span className={callType === "incoming" ? "text-green-400" : "text-blue-400"}>
                  {callType === "incoming" ? "Incoming" : "Outgoing"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-4 sm:mt-6 flex justify-center">
        <div className="bg-[#14141e] border border-white/10 rounded-full px-4 sm:px-6 py-3 flex items-center gap-3 sm:gap-4">
          <button onClick={onMicToggle}
            className={`p-3 rounded-full transition ${isMuted ? "bg-red-500/20 text-red-400" : "bg-white/10 hover:bg-white/20"}`}>
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          <button onClick={onCameraToggle}
            className={`p-3 rounded-full transition ${isCameraOff ? "bg-red-500/20 text-red-400" : "bg-white/10 hover:bg-white/20"}`}>
            {isCameraOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
          </button>
          <button onClick={onScreenShare}
            className={`p-3 rounded-full transition ${isScreenSharing ? "bg-cyan-500/20 text-cyan-400" : "bg-white/10 hover:bg-white/20"}`}>
            <Monitor className="w-5 h-5" />
          </button>
          <button onClick={onEndCall}
            className="bg-red-500 hover:bg-red-600 transition px-5 py-3 rounded-full flex items-center gap-2">
            <PhoneOff className="w-5 h-5" />
            <span className="hidden sm:block">End</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT — demo launcher (pick call type)
// ─────────────────────────────────────────────────────────────────────────────
function CallTypePicker({ onSelect }) {
  return (
    <div className="min-h-screen bg-[#0a0a0c] flex flex-col items-center justify-center gap-10 text-white select-none px-4">
      <div className="text-center space-y-2">
        <p className="text-xs uppercase tracking-widest text-gray-500">Demo</p>
        <h1 className="text-3xl font-semibold">Start a Call</h1>
        <p className="text-sm text-gray-400">Choose a call type to simulate</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-5 w-full max-w-sm">
        {/* Incoming */}
        <button
          onClick={() => onSelect("incoming")}
          className="flex-1 bg-[#121218] border border-green-500/30 hover:border-green-500/60 hover:bg-green-500/5 active:scale-95 transition-all rounded-2xl p-6 flex flex-col items-center gap-4 group"
        >
          <div className="w-14 h-14 rounded-full bg-green-500/15 group-hover:bg-green-500/25 transition flex items-center justify-center">
            <ArrowDownLeft className="w-6 h-6 text-green-400" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-green-300">Incoming</p>
            <p className="text-xs text-gray-400 mt-1">Someone is calling you</p>
          </div>
        </button>

        {/* Outgoing */}
        <button
          onClick={() => onSelect("outgoing")}
          className="flex-1 bg-[#121218] border border-blue-500/30 hover:border-blue-500/60 hover:bg-blue-500/5 active:scale-95 transition-all rounded-2xl p-6 flex flex-col items-center gap-4 group"
        >
          <div className="w-14 h-14 rounded-full bg-blue-500/15 group-hover:bg-blue-500/25 transition flex items-center justify-center">
            <ArrowUpRight className="w-6 h-6 text-blue-400" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-blue-300">Outgoing</p>
            <p className="text-xs text-gray-400 mt-1">You are calling someone</p>
          </div>
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN EXPORT
// ─────────────────────────────────────────────────────────────────────────────
export default function CallPage() {
  // "picker" | "incoming" | "outgoing" | "connected" | "disconnected"
  const [phase, setPhase] = useState("picker");
  const [callType, setCallType] = useState(null); // "incoming" | "outgoing"
  const [callDuration, setCallDuration] = useState(0);

  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [micError, setMicError] = useState(null);

  const navigate = useNavigate();
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const audioStreamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const stopToneRef = useRef(null);

  // Contact info (could come from props/router state in a real app)
  const contact = { name: "AI Assistant", avatar: "🤖", subtitle: "AI Assistant • Video Call" };

  // ── Audio management ────────────────────────────────────────────────────────
  const startAudio = (type) => {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    audioCtxRef.current = ctx;
    stopToneRef.current = type === "incoming"
      ? createIncomingRingtone(ctx)
      : createOutgoingDialTone(ctx);
  };

  const stopAudio = () => {
    if (stopToneRef.current) { stopToneRef.current(); stopToneRef.current = null; }
    if (audioCtxRef.current) { audioCtxRef.current.close(); audioCtxRef.current = null; }
  };

  // ── Phase transitions ────────────────────────────────────────────────────────
  const handleSelectType = (type) => {
    setCallType(type);
    setPhase(type); // "incoming" or "outgoing"
    startAudio(type);
  };

  const handleAnswer = () => {
    stopAudio();
    setPhase("connected");
  };

  const handleDecline = () => {
    stopAudio();
    setPhase("disconnected");
  };

  const handleCancel = () => {
    stopAudio();
    setPhase("disconnected");
  };

  const handleEndCall = () => {
    stopAudio();
    stopStream(streamRef.current);
    stopStream(audioStreamRef.current);
    streamRef.current = null;
    audioStreamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setIsCameraOff(true);
    setIsMuted(false);
    setPhase("disconnected");
  };

  const handleCallAgain = () => {
    setCallDuration(0);
    setPhase(callType);
    startAudio(callType);
  };

  const handleExit = () => {
    stopAudio();
    stopStream(streamRef.current);
    stopStream(audioStreamRef.current);
    navigate("/sidebar");
  };

  // ── Timer ────────────────────────────────────────────────────────────────────
  useEffect(() => {
    let t;
    if (phase === "connected") t = setInterval(() => setCallDuration((p) => p + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  // ── Cleanup on unmount ───────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      stopAudio();
      stopStream(streamRef.current);
      stopStream(audioStreamRef.current);
    };
  }, []);

  // ── Camera ───────────────────────────────────────────────────────────────────
  const handleCameraToggle = async () => {
    if (isCameraOff) {
      try {
        setCameraError(null);
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        streamRef.current = stream;
        if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
        setIsCameraOff(false);
      } catch { setCameraError("Camera access denied."); }
    } else {
      stopStream(streamRef.current); streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setIsCameraOff(true);
    }
  };

  // ── Mic ──────────────────────────────────────────────────────────────────────
  const handleMicToggle = async () => {
    if (isMuted) {
      try {
        setMicError(null);
        if (!audioStreamRef.current) {
          audioStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
        } else {
          audioStreamRef.current.getAudioTracks().forEach((t) => (t.enabled = true));
        }
        setIsMuted(false);
      } catch { setMicError("Microphone access denied."); }
    } else {
      if (audioStreamRef.current) audioStreamRef.current.getAudioTracks().forEach((t) => (t.enabled = false));
      setIsMuted(true);
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────────
  if (phase === "picker") return <CallTypePicker onSelect={handleSelectType} />;

  if (phase === "incoming") return (
    <IncomingScreen caller={contact} onAnswer={handleAnswer} onDecline={handleDecline} />
  );

  if (phase === "outgoing") return (
    <OutgoingScreen callee={contact} onCancel={handleCancel} />
  );

  if (phase === "disconnected") return (
    <DisconnectedScreen
      duration={callDuration}
      callType={callType}
      onCallAgain={handleCallAgain}
      onExit={handleExit}
    />
  );

  // phase === "connected"
  return (
    <ConnectedScreen
      callType={callType}
      contact={contact}
      isMuted={isMuted}
      isCameraOff={isCameraOff}
      isScreenSharing={isScreenSharing}
      callDuration={callDuration}
      videoRef={videoRef}
      onMicToggle={handleMicToggle}
      onCameraToggle={handleCameraToggle}
      onScreenShare={() => setIsScreenSharing((s) => !s)}
      onEndCall={handleEndCall}
      cameraError={cameraError}
      micError={micError}
    />
  );
}