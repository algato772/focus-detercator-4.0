const video = document.getElementById("video");
const timerText = document.getElementById("timer");
const eyesIcon = document.getElementById("eyes");

let focused = false;
let seconds = 0;

// Timer
setInterval(() => {
  if (focused) seconds++;
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  timerText.innerText = `${m}:${s}`;
}, 1000);

// Eye gaze logic
function isLookingAtCamera(lm) {
  const L = (lm[468].x - lm[33].x) / (lm[133].x - lm[33].x);
  const R = (lm[473].x - lm[362].x) / (lm[263].x - lm[362].x);
  return L > 0.35 && L < 0.65 && R > 0.35 && R < 0.65;
}

const faceMesh = new FaceMesh({
  locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${f}`,
});

faceMesh.setOptions({
  maxNumFaces: 1,
  refineLandmarks: true,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5,
});

faceMesh.onResults(res => {
  if (!res.multiFaceLandmarks) {
    focused = false;
    eyesIcon.className = "distracted";
    return;
  }

  focused = isLookingAtCamera(res.multiFaceLandmarks[0]);
  eyesIcon.className = focused ? "focused" : "distracted";
});

const camera = new Camera(video, {
  onFrame: async () => {
    await faceMesh.send({ image: video });
  },
  width: 640,
  height: 480,
});

camera.start();