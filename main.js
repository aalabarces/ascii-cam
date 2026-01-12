const video = document.getElementById('videoFeed');
const canvas = document.getElementById('processCanvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const asciiOutput = document.getElementById('asciiOutput');
const toggleBtn = document.getElementById('toggleBtn');

let isStreaming = false;
let animationId = null;

// ASCII characters sorted by brightness (dark to light)
// const density = "Ñ@#W$9876543210?!abc;:+=-,._ ";
// Reversed for dark background (light characters on dark bg)
const density = " .:-=+*#%@";

// Configuration
const targetWidth = 120; // Number of characters wide
let targetHeight = 0;    // Calculated based on aspect ratio

async function startCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
        video.srcObject = stream;
        await video.play();

        isStreaming = true;
        toggleBtn.textContent = "Stop Camera";

        // Calculate height to maintain aspect ratio
        // Font aspect ratio is roughly 0.5 (width/height), so we adjust
        const aspectRatio = video.videoHeight / video.videoWidth;
        // Multiply by 0.55 to account for character aspect ratio (approximate)
        targetHeight = Math.floor(targetWidth * aspectRatio * 0.55);

        canvas.width = targetWidth;
        canvas.height = targetHeight;

        renderFrame();
    } catch (err) {
        console.error("Error accessing webcam:", err);
        alert("Could not access webcam. Please ensure you have granted permissions.");
    }
}

function stopCamera() {
    if (!isStreaming) return;

    const stream = video.srcObject;
    const tracks = stream.getTracks();
    tracks.forEach(track => track.stop());

    video.srcObject = null;
    isStreaming = false;
    toggleBtn.textContent = "Start Camera";
    cancelAnimationFrame(animationId);
    asciiOutput.textContent = "";
}

function getAsciiChar(r, g, b) {
    const avg = (r + g + b) / 3;
    const len = density.length;
    const charIndex = Math.floor(map(avg, 0, 255, 0, len));
    return density[Math.min(charIndex, len - 1)];
}

function map(value, x1, y1, x2, y2) {
    return (value - x1) * (y2 - x2) / (y1 - x1) + x2;
}

function renderFrame() {
    if (!isStreaming) return;

    // Draw video frame to small canvas
    ctx.drawImage(video, 0, 0, targetWidth, targetHeight);

    // Get pixel data
    const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);
    const data = imageData.data;

    let asciiStr = "";

    for (let y = 0; y < targetHeight; y++) {
        for (let x = 0; x < targetWidth; x++) {
            const offset = (y * targetWidth + x) * 4;
            const r = data[offset];
            const g = data[offset + 1];
            const b = data[offset + 2];

            asciiStr += getAsciiChar(r, g, b);
        }
        asciiStr += "\n";
    }

    asciiOutput.textContent = asciiStr;

    animationId = requestAnimationFrame(renderFrame);
}

toggleBtn.addEventListener('click', () => {
    if (isStreaming) {
        stopCamera();
    } else {
        startCamera();
    }
});
