const canvas = document.getElementById('visualizer');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let audioContext, audioSource, analyser, dataArray, bufferLength;
let particles = [];

class Particle {
  constructor(x, y, size, speedX, speedY, color) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.speedX = speedX;
    this.speedY = speedY;
    this.color = color;
  }

  update(beat) {
    this.x += this.speedX * (1 + beat / 200);
    this.y += this.speedY * (1 + beat / 200);
    if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
    }
  }

  draw() {
    ctx.beginPath();
    ctx.fillStyle = this.color;
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

// buat ribuan partikel kecil
for (let i = 0; i < 250; i++) {
  const x = Math.random() * canvas.width;
  const y = Math.random() * canvas.height;
  const size = Math.random() * 1.5;
  const speedX = (Math.random() - 0.5) * 0.5;
  const speedY = (Math.random() - 0.5) * 0.5;
  const color = `hsl(${Math.random() * 360}, 100%, 70%)`;
  particles.push(new Particle(x, y, size, speedX, speedY, color));
}

function drawVisualizer() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(10, 15, 28, 0.2)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (analyser) {
    analyser.getByteFrequencyData(dataArray);

    let barWidth = (canvas.width / bufferLength) * 2.5;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
      let barHeight = dataArray[i] * 1.5;
      const hue = i / bufferLength * 360;
      ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
      ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
      x += barWidth + 1;
    }

    let beat = dataArray.reduce((a, b) => a + b, 0) / bufferLength;

    // update partikel
    particles.forEach(p => {
      p.update(beat);
      p.draw();
    });
  }

  requestAnimationFrame(drawVisualizer);
}

document.getElementById('playBtn').addEventListener('click', () => {
  const fileInput = document.getElementById('audioFile');
  if (!fileInput.files.length) return alert('Pilih file audio terlebih dahulu!');

  const file = fileInput.files[0];
  const reader = new FileReader();
  reader.onload = function (e) {
    const audio = new Audio();
    audio.src = e.target.result;
    audio.loop = true;
    audio.play();

    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      audioSource = audioContext.createMediaElementSource(audio);
      analyser = audioContext.createAnalyser();
      audioSource.connect(analyser);
      analyser.connect(audioContext.destination);
      analyser.fftSize = 256;
      bufferLength = analyser.frequencyBinCount;
      dataArray = new Uint8Array(bufferLength);
    }
  };
  reader.readAsDataURL(file);
  drawVisualizer();
});
