// Use Web Audio API for tones, audio files, and Web Speech API for announcements
// Handles iOS restrictions by reusing AudioContext and deferring resume until needed

let audioContext: AudioContext | null = null;
let audioInitialized = false;

// Initialize audio context on first user interaction (required for iOS)
export const initializeAudio = () => {
  if (audioInitialized) return;

  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === "suspended") {
      resumeAudioContext(ctx);
    }
    audioInitialized = true;
  } catch (e) {
    console.error("Failed to initialize audio", e);
  }
};

const getAudioContext = (): AudioContext | null => {
  if (typeof window === "undefined") return null;

  try {
    if (!audioContext) {
      const AudioContextClass =
        window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return null;
      audioContext = new AudioContextClass();
    }
    return audioContext;
  } catch (e) {
    console.error("Failed to create AudioContext", e);
    return null;
  }
};

const resumeAudioContext = async (ctx: AudioContext) => {
  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
      console.log("AudioContext resumed");
    } catch (e) {
      console.error("Failed to resume AudioContext", e);
    }
  }
};

const playTone = (
  frequency: number,
  type: OscillatorType,
  duration: number,
) => {
  if (typeof window === "undefined") return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    // Resume context if suspended (needed on iOS)
    if (ctx.state === "suspended") {
      resumeAudioContext(ctx);
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);

    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    console.error("Audio play error", e);
  }
};

const playAudioFile = (soundType: string) => {
  if (typeof window === "undefined") return;

  try {
    const audioMap: Record<string, string> = {
      order: "/sounds/order.mp3",
      request: "/sounds/request.mp3",
      notification: "/sounds/notification.mp3",
    };

    const path = audioMap[soundType];
    if (!path) return;

    const audio = new Audio(path);
    audio.volume = 0.5;

    // On iOS, we need a user interaction-based play, so add error handling
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch((error) => {
        console.warn(`Could not play audio file ${path}:`, error);
      });
    }
  } catch (e) {
    console.error("Error playing audio file", e);
  }
};

const speak = (text: string) => {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

  try {
    // Cancel any current speaking
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    // Set a timeout to try speaking - may help on iOS
    setTimeout(() => {
      try {
        window.speechSynthesis.speak(utterance);
      } catch (e) {
        console.error("Speech synthesis error:", e);
      }
    }, 100);
  } catch (e) {
    console.error("Speech setup error", e);
  }
};

export type SoundType =
  | "order"
  | "request"
  | "notification"
  | "bill"
  | "new_customer";

export const playNotificationSound = (
  type: SoundType,
  metadata?: { tableNo?: string | number; message?: string },
) => {
  // Initialize audio context on first call (required for iOS)
  initializeAudio();

  // On iOS, play audio file as primary method (more reliable than tones)
  // Also try tones and speech as fallbacks

  try {
    // First, try playing the actual audio file (most reliable on iOS)
    switch (type) {
      case "order":
        playAudioFile("order");
        setTimeout(() => {
          if (metadata?.tableNo) {
            speak(`New order from Table ${metadata.tableNo}`);
          }
        }, 100);
        break;

      case "new_customer":
        playAudioFile("notification");
        setTimeout(() => {
          if (metadata?.tableNo) {
            speak(`Table ${metadata.tableNo} requires OTP`);
          }
        }, 100);
        break;

      case "request":
        playAudioFile("request");
        setTimeout(() => {
          if (metadata?.tableNo) {
            const msg = metadata.message || "assistance";
            speak(`Table ${metadata.tableNo} says ${msg}`);
          }
        }, 100);
        break;

      case "bill":
        playAudioFile("notification");
        setTimeout(() => {
          if (metadata?.tableNo) {
            speak(`Table ${metadata.tableNo} requesting bill`);
          }
        }, 100);
        break;

      case "notification":
      default:
        playAudioFile("notification");
        break;
    }

    // Also play tone as a backup (if audio file fails)
    setTimeout(() => {
      switch (type) {
        case "order":
          playTone(800, "sine", 0.2);
          break;
        case "new_customer":
          playTone(600, "triangle", 0.3);
          break;
        case "request":
          playTone(440, "square", 0.2);
          break;
        case "bill":
          playTone(600, "sine", 0.2);
          break;
        case "notification":
        default:
          playTone(500, "sine", 0.1);
          break;
      }
    }, 300);
  } catch (e) {
    console.error("Error playing notification sound:", e);
  }
};
