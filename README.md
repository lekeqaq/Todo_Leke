# Leke Todo (Todo Desktop Widget)

A modern, lightweight desktop Todo widget built with Electron, Vue 3, and TypeScript. Designed to sit quietly on your desktop with a sleek, frameless UI.

## ✨ Features

- **Desktop Widget Experience**: Fixed-size, frameless window that acts like a desktop widget.
- **Modern UI**: Built with Vue 3 and TailwindCSS for a beautiful, responsive interface.
- **Custom Window Controls**: Custom minimize and close buttons integrated into the design.
- **Transparent Design**: Supports rounded corners and transparency for a premium look.
- **Cross-Platform**: Built on Electron, compatible with Windows (optimized) and macOS/Linux.

## 🛠️ Tech Stack

- **Core**: [Electron](https://www.electronjs.org/)
- **Frontend Framework**: [Vue 3](https://vuejs.org/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [TailwindCSS](https://tailwindcss.com/)
- **Build Tool**: [Vite](https://vitejs.dev/) & [Electron Builder](https://www.electron.build/)

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher recommended)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

### Development

Run the application in development mode with hot-reload:

```bash
npm run electron:dev
```

This will start the Vite dev server and launch the Electron window.

## 📦 Building for Production

To create a distributable installer for Windows:

```bash
npm run build:win
```

The output installer will be located in the `dist` directory.

## 📂 Project Structure

```
todo-app/
├── electron/        # Electron main process and preload scripts
├── src/            # Vue 3 frontend source code
├── scripts/        # Build and utility scripts
├── build/          # Icons and build resources
└── package.json    # Project configuration and scripts
```

## 📄 License

[MIT](LICENSE)
