
import {
    GestureRecognizer,
    FilesetResolver,
    DrawingUtils,
    GestureRecognizerResult
} from "@mediapipe/tasks-vision";

const demosSection = document.getElementById("game-interface");
const video = document.getElementById("webcam") as HTMLVideoElement;
const canvasElement = document.getElementById("output_canvas") as HTMLCanvasElement;
const canvasCtx = canvasElement.getContext("2d");
const startBtn = document.getElementById("start-btn") as HTMLButtonElement;
const cameraSelect = document.getElementById("camera-select") as HTMLSelectElement;
const menuOverlay = document.getElementById("menu-overlay");

const tiltSlider = document.getElementById("tilt-slider") as HTMLInputElement;
const tiltValue = document.getElementById("tilt-value");
const gestureName = document.getElementById("gesture-name");
const clickIndicator = document.getElementById("click-indicator");

let gestureRecognizer: GestureRecognizer;
let runningMode: "IMAGE" | "VIDEO" = "VIDEO";
let webcamRunning: boolean = false;
let lastVideoTime = -1;
let results: GestureRecognizerResult | undefined;

// Initialize MediaPipe Gesture Recognizer
const createGestureRecognizer = async () => {
    const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );
    gestureRecognizer = await GestureRecognizer.createFromOptions(vision, {
        baseOptions: {
            modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task",
            delegate: "GPU"
        },
        runningMode: runningMode,
        numHands: 2
    });
    startBtn.removeAttribute("disabled");
    startBtn.innerText = "Start Detection";
};

startBtn.innerText = "Loading Model...";
startBtn.setAttribute("disabled", "true");
createGestureRecognizer();

// Camera Handling
async function getCameras() {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoDevices = devices.filter(device => device.kind === 'videoinput');

    videoDevices.forEach(device => {
        const option = document.createElement('option');
        option.value = device.deviceId;
        option.text = device.label || `Camera ${cameraSelect.length + 1}`;
        cameraSelect.appendChild(option);
    });
}

getCameras();

// Enable Camera
function enableCam(event: MouseEvent) {
    if (!gestureRecognizer) {
        alert("Please wait for gesture recognizer to load");
        return;
    }

    if (webcamRunning === true) {
        webcamRunning = false;
        startBtn.innerText = "Start Detection";
        demosSection?.classList.add("hidden");
        menuOverlay?.classList.remove("hidden");
    } else {
        webcamRunning = true;
        startBtn.innerText = "Stop Detection";
        demosSection?.classList.remove("hidden");
        menuOverlay?.classList.add("hidden");

        const constraints = {
            video: {
                deviceId: cameraSelect.value ? { exact: cameraSelect.value } : undefined,
                width: 1280,
                height: 720
            }
        };

        navigator.mediaDevices.getUserMedia(constraints).then((stream) => {
            video.srcObject = stream;
            video.addEventListener("loadeddata", predictWebcam);
        });
    }
}

startBtn.addEventListener("click", enableCam);

// Main Loop
async function predictWebcam() {
    const videoWidth = video.videoWidth;
    const videoHeight = video.videoHeight;

    // Set canvas size to match video
    canvasElement.width = videoWidth;
    canvasElement.height = videoHeight;

    if (runningMode === "IMAGE") {
        runningMode = "VIDEO";
        await gestureRecognizer.setOptions({ runningMode: "VIDEO" });
    }

    let startTimeMs = performance.now();
    if (lastVideoTime !== video.currentTime) {
        lastVideoTime = video.currentTime;
        results = gestureRecognizer.recognizeForVideo(video, startTimeMs);
    }

    canvasCtx!.save();
    canvasCtx!.clearRect(0, 0, canvasElement.width, canvasElement.height);
    const drawingUtils = new DrawingUtils(canvasCtx!);

    if (results && results.landmarks) {
        for (const landmarks of results.landmarks) {
            drawingUtils.drawConnectors(
                landmarks,
                GestureRecognizer.HAND_CONNECTIONS,
                { color: "#00FF00", lineWidth: 5 }
            );
            drawingUtils.drawLandmarks(landmarks, { color: "#FF0000", lineWidth: 2 });

            // LOGIC: Tilt and Fist
            processHandLogic(landmarks, results.gestures[results.landmarks.indexOf(landmarks)]);
        }
    }
    canvasCtx!.restore();

    if (webcamRunning === true) {
        window.requestAnimationFrame(predictWebcam);
    }
}

function processHandLogic(landmarks: any[], gestures: any[]) {
    // 1. Gesture (Fist/Click)
    const isFist = gestures.some(g => g.categoryName === "Closed_Fist" || g.categoryName === "Victory"); // Victory optional, but Fist is key
    // MediaPipe "Closed_Fist" is reliable.

    // Debug output of gestures
    if (gestures.length > 0) {
        const topGesture = gestures[0];
        if (gestureName) gestureName.innerText = `${topGesture.categoryName} (${(topGesture.score * 100).toFixed(0)}%)`;

        if (topGesture.categoryName === "Closed_Fist") {
            clickIndicator?.classList.add("active");
        } else {
            clickIndicator?.classList.remove("active");
        }
    }

    // 2. Tilt
    // Using Wrist (0) and Middle Finger MCP (9) for robust hand direction
    const wrist = landmarks[0];
    const middleMCP = landmarks[9];

    // Calculate angle in radians. 
    // Note: Y increases downwards in screen coordinates.
    // A standard upright hand: wrist at bottom (high Y), middleMCP at top (low Y).
    // Vector: (middleMCP.x - wrist.x, middleMCP.y - wrist.y)
    // Expected Up Vector: (0, -1)

    // Angle of the vector relative to X axis
    const dx = middleMCP.x - wrist.x;
    const dy = middleMCP.y - wrist.y;

    // Angle in degrees. Atan2(y,x). 
    // Up (0, -1) -> -90 degrees.
    const angleRad = Math.atan2(dy, dx);
    let angleDeg = angleRad * (180 / Math.PI);

    // Normalize so that Up (-90) is 0 tilt.
    // Range: -180 to 180.
    // We want deviation from -90.
    let tilt = angleDeg + 90;

    // Handle wrapping (e.g. if hand goes slightly past -180 it becomes +180)
    // But for simple tilt left/right, it usually stays within -180 to 0 range mostly.
    // Limit to -90 (left) to +90 (right).

    // Clamp simply for the slider (-1 to 1)
    // Let's say max tilt is 45 degrees for the slider.
    let normalizedTilt = tilt / 45;
    // Clamp
    if (normalizedTilt > 1) normalizedTilt = 1;
    if (normalizedTilt < -1) normalizedTilt = -1;

    // Invert if needed because of Mirroring?
    // Camera is mirrored (scaleX(-1)). 
    // If I tilt head/hand to Right (my right):
    // On screen (mirrored), it looks like I tilt to the Right.
    // Coordinates are raw.
    // If I tilt Right: x of fingers > x of wrist. dx > 0.
    // dy is still negative (up).
    // atan2(negative, positive) -> between -90 and 0. e.g. -45.
    // tilt = -45 + 90 = +45. (Positive Tilt).
    // So Right Tilt = Positive Slider.
    // Left Tilt: dx < 0. atan2(negative, negative) -> between -180 and -90. e.g. -135.
    // tilt = -135 + 90 = -45. (Negative Tilt).
    // So Left Tilt = Negative Slider.

    // Wait, the video is mirrored via CSS `transform: scaleX(-1)`.
    // The landmarks from MediaPipe are calculated on the source video.
    // If the video element is mirrored visually, does it affect the landmarks?
    // No, `recognizeForVideo` reads the video frame data. 
    // If the user SEES themselves mirrored, they act mirrored.
    // If I tilt Right, my image (mirrored) tilts Right. 
    // The calculation above says Right Tilt -> Positive. 
    // This seems correct for intuitive UI.

    tiltSlider.value = (-normalizedTilt).toString();
    if (tiltValue) tiltValue.innerText = `${(normalizedTilt * 100).toFixed(0)}%`;
}
