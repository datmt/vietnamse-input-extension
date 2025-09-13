# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Chrome Extension TypeScript Starter Kit that is being transformed into a Vietnamese Telex Input Extension. The current codebase provides a solid foundation with React, TypeScript, and Webpack, while the `plan.md` outlines an ambitious roadmap to create a comprehensive Vietnamese typing solution.

## Development Commands

### Core Development Workflow
```bash
# Install dependencies
npm install

# Development mode with hot reload
npm run watch

# Production build
npm run build

# Clean build artifacts
npm run clean

# Run tests
npm test

# Format code with Prettier
npm run style
```

### Chrome Extension Development
1. Run `npm run watch` to start development build
2. Load `dist` directory in Chrome's extension manager (chrome://extensions/)
3. Enable "Developer mode" and click "Load unpacked"
4. Changes will automatically rebuild and reload the extension

## Technology Stack

### Core Technologies
- **TypeScript 5.0.4** with strict mode enabled
- **React 18.2.0** for popup and options UI
- **Webpack 5.94.0** for module bundling
- **Chrome Manifest V3** for modern extension architecture

### Development Tools
- **Jest 29.5.0** with ts-jest for TypeScript testing
- **Prettier 2.2.1** for code formatting
- **ts-loader 8.0.0** for TypeScript compilation
- **Chrome Extension APIs** for storage, messaging, and browser integration

## Project Architecture

### Extension Entry Points
- **Background Service Worker** (`src/background.ts`) - Extension lifecycle and background tasks
- **Content Script** (`src/content_script.tsx`) - Injected into all web pages for DOM manipulation
- **Popup** (`src/popup.tsx`) - Extension popup UI with React components
- **Options Page** (`src/options.tsx`) - Settings and configuration interface

### Build Configuration
- **Webpack Configuration** in `webpack/` directory:
  - `webpack.common.js` - Shared configuration
  - `webpack.dev.js` - Development settings with source maps
  - `webpack.prod.js` - Production optimizations
- **Code Splitting**: Vendor bundle for shared dependencies (excludes background script)
- **Static Assets**: Copied from `public/` to `dist/` during build

### Current Implementation State
The codebase currently contains example functionality demonstrating:
- Chrome Storage API integration
- Extension badge counter manipulation
- Content script messaging between popup and pages
- React components with hooks and state management
- Basic options page with persistent settings

## Vietnamese Extension Development Plan

The `plan.md` file contains a comprehensive roadmap for transforming this starter kit into a Vietnamese Telex input extension with features including:

### Core Features to Implement
- **Telex Conversion Engine** - Real-time Vietnamese character conversion (aa→â, aw→ă, dd→đ, etc.)
- **Global Toggle Hotkey** - Ctrl+Shift+V to switch Vietnamese/English modes
- **Universal Input Support** - Work across all input types (text, textarea, contenteditable)
- **Per-site Mode Memory** - Remember input preferences for each website
- **Visual Status Indicators** - Extension icon changes and page overlays

### Advanced Features Planned
- Text templates and macros
- Typing statistics and analytics
- Theme support (light/dark mode)
- Gmail/Google Docs special handling
- Interactive tutorial and practice mode

## Code Conventions

### TypeScript Configuration
- **Strict mode** enabled for type safety
- **ES6 target** with ES6 modules
- **React JSX** support
- **Source maps** disabled in production for security
- **Output directory**: `dist/js/`

### React Patterns
- Functional components with hooks
- React 18 concurrent features
- Strict mode enabled in development
- Chrome API usage within useEffect hooks

### Chrome Extension Best Practices
- **Manifest V3** compliance
- **Minimal permissions** (storage + host permissions)
- **Service worker** for background tasks
- **Content scripts** for page manipulation
- **Chrome Storage API** for settings persistence

## Testing Strategy

### Current Test Setup
- **Jest** with ts-jest for TypeScript testing
- **Test configuration** in `jest.config.js`
- **Example test** in `src/__tests__/sum.ts`

### Testing Recommendations for Vietnamese Extension
- Test Telex conversion rules comprehensively
- Verify input field detection across various websites
- Test hotkey functionality and mode switching
- Validate storage and settings persistence
- Performance testing with large documents

## Important Development Notes

### Chrome Extension Development
- Always test in Chrome's extension manager
- Use `chrome.storage.sync` for settings that should sync across devices
- Use `chrome.storage.local` for large data or device-specific settings
- Handle extension lifecycle events properly
- Test on multiple websites (Gmail, Google Docs, Facebook, etc.)

### Vietnamese Input Considerations
- Implement proper backspace handling for Vietnamese characters
- Support capitalization and special characters
- Handle complex tone mark combinations
- Consider performance impact on typing speed
- Provide visual feedback without being intrusive

### Code Quality
- Run `npm run style` before committing
- Use TypeScript strict mode features
- Write tests for new Telex conversion logic
- Follow React best practices for component structure
- Implement proper error handling for Chrome API calls