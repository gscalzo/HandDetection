# Hand Gesture Controller

A real-time hand tracking application built with [Google MediaPipe](https://developers.google.com/mediapipe), [Vite](https://vitejs.dev/), and [Bun](https://bun.sh/). This app detects hand gestures via the webcam to control a virtual interface, demonstrating tilt detection and click events.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Vite](https://img.shields.io/badge/Vite-5.0-646CFF)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Tasks--Vision-orange)

## 🚀 Features

-   **Real-time Hand Tracking**: Utilizes MediaPipe's high-performance `GestureRecognizer` to track hand landmarks.
-   **Tilt Detection**: Calculates the continuous roll angle of the hand to control a linear slider (e.g., for steering or balancing mechanics).
-   **Gesture Recognition**: identifies a "Closed Fist" gesture to trigger distinct "Click" events.
-   **Multi-Camera Support**: Automatically enumerates available video inputs and allows dynamic switching.
-   **Responsive UI**: Clean, dark-themed interface with mirrored video feedback for intuitive interaction.


## 📸 Demo

| Tilt Left | Center / Right Tilt | Action (Click) |
|:---:|:---:|:---:|
| ![Left Tilt](./images/left.png) | ![Right Tilt](./images/right.png) | ![Click Action](./images/click.png) |

## 🛠️ Tech Stack

-   **Runtime**: [Bun](https://bun.sh) - A fast all-in-one JavaScript runtime.
-   **Build Tool**: [Vite](https://vitejs.dev) - Next Generation Frontend Tooling.
-   **Language**: [TypeScript](https://www.typescriptlang.org/) - Typed JavaScript for safer development.
-   **AI/ML**: [MediaPipe Tasks Vision](https://developers.google.com/mediapipe/solutions/vision/gesture_recognizer) - On-device machine learning for gesture recognition.

## 📦 Installation & Setup

Ensure you have [Bun](https://bun.sh/docs/installation) installed on your system.

1.  **Clone the repository** (if applicable) or navigate to the project directory.

2.  **Install dependencies**:
    ```bash
    bun install
    ```

3.  **Start the development server**:
    ```bash
    bun run dev
    ```

4.  **Open the Application**:
    Click the URL shown in the terminal (usually `http://localhost:5173/`).

## 🎮 How to Use

1.  **Grant Permissions**: When prompted, allow the browser to access your webcam.
2.  **Select Camera**: If you have multiple cameras, select your preferred one from the dropdown menu in the overlay.
3.  **Start Detection**: Click the **Start Detection** button.
4.  **Control the Interface**:
    *   **Tilt**: Hold your hand open, facing the camera. Rotate your hand left or right (like turning a doorknob or steering wheel) to move the slider.
    *   **Click**: Close your hand into a **Fist** to trigger the "CLICK" indicator.

## 🔧 Troubleshooting

*   **Camera not working?** Ensure no other application (Zoom, Teams, etc.) is currently using the camera. Check browser permissions.
*   **Gestures not detected?**
    *   Ensure your hand is clearly visible and well-lit.
    *   The app is optimized for a single hand initially but supports tracking up to 2 hands (logic currently prioritizes the first detected hand).
    *   Keep your hand within 0.5m - 2m of the camera.

## 📝 License

This project is open source and available under the [MIT License](LICENSE).
