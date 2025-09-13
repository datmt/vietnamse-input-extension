# Vietnamese Telex Input

A Chrome extension that provides Vietnamese Telex input method support for typing Vietnamese characters across all websites.

## Features

- **Vietnamese Telex Input**: Convert English keystrokes to Vietnamese characters using Telex input method
- **Automatic Conversions**: Smart automatic conversions for common Vietnamese patterns:
  - `w` → `ư`
  - `tiêns` → `tiến`
- **Site-specific Memory**: Remembers Vietnamese/English mode per website
- **Keyboard Shortcut**: Toggle Vietnamese/English mode with `Ctrl+Shift+V` (or `Cmd+Shift+V` on Mac)
- **Visual Indicators**: Extension icon changes to show current mode (VN badge in Vietnamese mode)
- **Cross-site Support**: Works on all websites with standard HTML input fields

## Installation

1. Download or clone this repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build the extension:
   ```bash
   npm run build
   ```
4. Load extension in Chrome:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" in the top right
   - Click "Load unpacked"
   - Select the `dist` folder

## Usage

1. **Toggle Mode**: Use `Ctrl+Shift+V` (or `Cmd+Shift+V` on Mac) to switch between Vietnamese and English modes
2. **Vietnamese Mode**: Type using Telex method:
   - Basic vowels: `aw` → `ă`, `aa` → `â`, `ee` → `ê`, `oo` → `ô`, `ow` → `ơ`, `dd` → `đ`, `w` → `ư`
   - Tone marks: `s` → accent, `f` → grave, `r` → hook, `x` → tilde, `j` → dot
   - Examples: `as` → `á`, `af` → `à`, `ar` → `ả`, `ax` → `ã`, `aj` → `ạ`
3. **Automatic Conversions**: In Vietnamese mode, certain patterns are automatically converted:
   - Type `w` → automatically becomes `ư`
   - Type `tiêns` → automatically becomes `tiến`

## Limitations

- **Standard HTML Inputs Only**: Works reliably with standard `<input>` and `<textarea>` elements
- **No Rich Text Editors**: Does not support contenteditable elements or complex WYSIWYG editors
- **No Google Docs**: Not compatible with Google Docs or similar web-based document editors
- **No iframe Support**: Does not work with input fields inside iframes
- **Browser Compatibility**: Chrome only (Manifest V3)

## Telex Reference Guide

### Vowel Transformations
- `ă` = `aw`
- `â` = `aa`
- `ê` = `ee`
- `ô` = `oo`
- `ơ` = `ow`
- `ư` = `w`
- `đ` = `dd`

### Tone Marks
- **Acute (sắc)**: `s` (e.g., `as` → `á`)
- **Grave (huyền)**: `f` (e.g., `af` → `à`)
- **Hook (hỏi)**: `r` (e.g., `ar` → `ả`)
- **Tilde (ngã)**: `x` (e.g., `ax` → `ã`)
- **Dot (nặng)**: `j` (e.g., `aj` → `ạ`)

### Examples
- `chao` → `chào`
- `xin` → `xin`
- `chao ban` → `chào bạn`
- `tieng viet` → `tiếng Việt`
- `troi` → `trời`

## Development

### Project Structure
```
src/
├── content_script.tsx    # Main input handling logic
├── telex-converter.ts   # Telex conversion engine
├── storage-manager.ts   # Settings persistence
├── background.ts        # Background service worker
├── popup.tsx           # Extension popup UI
└── options.tsx         # Options page
```

### Build Commands
```bash
npm run build      # Build for production
npm run watch      # Build in watch mode
npm run test       # Run tests
```

### Development Mode
```bash
npm run watch
```
Then reload the extension in `chrome://extensions/`.

## Technical Details

- Built with TypeScript and React
- Uses Chrome Manifest V3
- Implements character-based conversion (similar to VNKeys.js)
- Stores settings using Chrome Storage API
- Handles input events directly for better compatibility

## License

MIT License