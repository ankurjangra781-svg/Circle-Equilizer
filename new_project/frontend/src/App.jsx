import { useRef, useState } from "react";

export default function App() {
  const canvasRef = useRef(null);
  const recognitionRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const streamRef = useRef(null);
  const animationRef = useRef(null);

  const [listening, setListening] = useState(false);
  const [text, setText] = useState("");

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const start = async () => {
    if (listening) return;

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;

    const audioCtx = new AudioContext();
    audioCtxRef.current = audioCtx;

    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 1024;
    analyserRef.current = analyser;

    source.connect(analyser);
    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const radius = 120;

      dataArray.forEach((v, i) => {
        const a = (i / dataArray.length) * Math.PI * 2;
        ctx.strokeStyle = `hsl(${i},100%,60%)`;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
        ctx.lineTo(
          cx + Math.cos(a) * (radius + v),
          cy + Math.sin(a) * (radius + v)
        );
        ctx.stroke();
      });
    };
    draw();

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech Recognition not supported");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let finalText = "";
      for (let i = 0; i < event.results.length; i++) {
        finalText += event.results[i][0].transcript + " ";
      }
      setText(finalText);
    };

    recognition.start();
    setListening(true);
  };

  const stop = () => {
    setListening(false);
    cancelAnimationFrame(animationRef.current);
    recognitionRef.current?.stop();
    streamRef.current?.getTracks().forEach(t => t.stop());
    audioCtxRef.current?.close();
  };

  const reset = () => {
    stop();
    setText("");
    clearCanvas();
  };


    return (
  <div className="app">
    <header className="header">
      <h1>Live Audio Transcription</h1>
      <p>Made By Ujjwal </p>
    </header>

    <main className="main">
      <canvas ref={canvasRef} width={420} height={420} />
    </main>

    <div className="controls">
      <button onClick={start} disabled={listening} className="btn start">
        Start
      </button>
      <button onClick={stop} disabled={!listening} className="btn stop">
        Stop
      </button>
      <button onClick={reset} className="btn reset">
        Reset
      </button>
    </div>

    <section className="transcript">
      <p>{text || "Click Start and speak... Your transcription will appear here "}</p>
    </section>
  </div>
);

}
