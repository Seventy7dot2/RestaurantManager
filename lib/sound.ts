// Use Web Audio API for tones and Web Speech API for announcements

const playTone = (frequency: number, type: OscillatorType, duration: number) => {
    if (typeof window === 'undefined') return;
    
    try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContext) return;

        const ctx = new AudioContext();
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
        console.error('Audio play error', e);
    }
}

const speak = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    
    // Cancel any current speaking
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    // utterance.rate = 1.1; // Slightly faster
    // utterance.pitch = 1;
    
    window.speechSynthesis.speak(utterance);
}

export type SoundType = 'order' | 'request' | 'notification' | 'bill' | 'new_customer';

export const playNotificationSound = (type: SoundType, metadata?: { tableNo?: string | number, message?: string }) => {
    // Always play a subtle tone first to grab attention
    switch (type) {
        case 'order':
            playTone(800, 'sine', 0.2); // Ding
            if (metadata?.tableNo) {
                setTimeout(() => speak(`New order from Table ${metadata.tableNo}`), 500);
            }
            break;
        
        case 'new_customer':
            playTone(600, 'triangle', 0.3); 
            if (metadata?.tableNo) {
                setTimeout(() => speak(`Table ${metadata.tableNo} requires OTP`), 500);
            }
            break;
            
        case 'request':
            playTone(440, 'square', 0.2); // Beep
            if (metadata?.tableNo) {
                 const msg = metadata.message || 'assistance';
                 // Clean up message for cleaner speech
                 // e.g. "Customer calling waiter" -> "Table 5 calling waiter"
                 setTimeout(() => speak(`Table ${metadata.tableNo} says ${msg}`), 500);
            }
            break;
            
        case 'bill':
             playTone(600, 'sine', 0.2);
             if (metadata?.tableNo) {
                setTimeout(() => speak(`Table ${metadata.tableNo} requesting bill`), 500);
             }
             break;

        case 'notification':
        default:
            playTone(500, 'sine', 0.1);
            break;
    }
}
