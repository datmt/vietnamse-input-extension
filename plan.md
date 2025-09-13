# Vietnamese Telex Chrome Extension - Development Plan

## 🎯 Project Overview
Create a comprehensive Chrome extension for Vietnamese Telex input that works seamlessly across all websites, eliminating the need for system-level Vietnamese input methods.

## 🏗️ Core Architecture

### Extension Structure
```
vietnamese-telex-extension/
├── manifest.json
├── background.js
├── content.js
├── popup/
│   ├── popup.html
│   ├── popup.css
│   ├── popup.js
├── options/
│   ├── options.html
│   ├── options.css
│   ├── options.js
├── libs/
│   ├── telex-converter.js
│   ├── storage-manager.js
└── assets/
    ├── icons/
    └── sounds/
```

## 🚀 Core Features

### 1. Toggle Input Mode System
- **Global Toggle**: Ctrl+Shift+V hotkey to switch Vietnamese/English modes
- **Visual Indicator**: Extension icon changes color/style based on current mode
- **Per-site Memory**: Remember preferred mode for each website
- **Status Display**: Show current mode in extension popup and page overlay

### 2. Universal Telex Conversion Engine
- **Real-time Conversion**: Convert as user types (aa→á, aw→ă, etc.)
- **Smart Backspace**: Properly handle backspacing Vietnamese characters
- **Tone Mark Handling**: Support all Vietnamese tone combinations
- **Edge Cases**: Handle capitalization, special characters, numbers

### 3. Standalone Text Editor Popup
- **Dedicated Text Area**: Large, resizable text input in popup
- **One-click Copy**: Copy button with visual feedback
- **Auto-save Draft**: Persist text between sessions
- **Export Options**: Save as .txt file
- **Word Count**: Display character/word statistics

## 🎨 Enhanced Features

### 4. Smart Input Detection
- **Universal Compatibility**: Work in all input types (text, textarea, contenteditable, rich editors)
- **Gmail/Google Docs Support**: Special handling for complex web apps
- **iFrame Support**: Detect and work within embedded content
- **Dynamic Content**: Handle SPA and dynamically loaded inputs

### 5. Advanced Telex Engine
- **Multiple Input Methods**: Support both traditional Telex and VNI
- **Abbreviation Expansion**: Custom shortcuts (vn→Vietnam, tpho→thành phố, etc.)
- **Auto-correction**: Fix common Vietnamese typing mistakes
- **Predictive Text**: Suggest Vietnamese words based on partial input

### 6. User Experience Enhancements
- **Floating Mini-toolbar**: Small, draggable toolbar on pages when Vietnamese mode is active
- **Visual Feedback**: Subtle animations for mode switches and conversions
- **Sound Feedback**: Optional audio cues for mode changes (toggleable)
- **Theme Support**: Light/dark mode for popup and options

### 7. Customization & Settings
- **Hotkey Customization**: Allow users to set custom toggle shortcuts
- **Conversion Speed**: Adjust delay before conversion triggers
- **Whitelist/Blacklist**: Enable/disable extension on specific sites
- **Font Preferences**: Custom fonts for Vietnamese text display
- **Layout Options**: Choose popup size, position, and behavior

### 8. Power User Features
- **Typing Statistics**: Track typing speed, most used words, daily usage
- **Text Templates**: Save and quickly insert common Vietnamese phrases
- **Macro Support**: Create custom text expansion rules
- **Export/Import Settings**: Backup and sync preferences across devices
- **Developer Mode**: Advanced debugging and customization options

### 9. Learning & Help System
- **Interactive Tutorial**: Guide new users through Telex typing
- **Cheat Sheet**: Quick reference for all Telex combinations
- **Practice Mode**: Typing exercises for learning Vietnamese
- **Help Documentation**: Comprehensive user guide within extension

### 10. Integration Features
- **Clipboard Integration**: Detect Vietnamese text in clipboard and offer conversion
- **Translation Hints**: Optional integration with translation services
- **Dictionary Lookup**: Quick Vietnamese word definitions
- **Pronunciation Guide**: Phonetic transcription for Vietnamese words

## 🛠️ Technical Implementation Details

### Telex Conversion Rules
```javascript
const telexRules = {
  // Vowels with tone marks
  'aa': 'â', 'aw': 'ă', 'ee': 'ê', 'oo': 'ô', 'ow': 'ơ', 'uw': 'ư',
  // Tone marks
  'a1': 'á', 'a2': 'à', 'a3': 'ả', 'a4': 'ã', 'a5': 'ạ',
  // Consonants
  'dd': 'đ',
  // Complex combinations
  'uow': 'ươ', 'uou': 'ướ'
  // ... complete mapping
};
```

### Keyboard Event Handling
- Capture keydown/keyup events
- Maintain conversion buffer for multi-character sequences
- Handle special keys (backspace, delete, arrows)
- Prevent conflicts with website shortcuts

### Storage Management
- Use Chrome's storage API for settings persistence
- Implement data migration for version updates
- Optimize for performance with large text templates
- Sync settings across Chrome instances (optional)

## 🎯 Development Phases

### Phase 1: MVP (Minimum Viable Product)
- [x] Basic Telex conversion engine
- [x] Toggle Vietnamese/English mode
- [x] Simple popup with text editor
- [x] Copy to clipboard functionality
- [x] Extension icon status indicator

### Phase 2: Enhanced Core
- [ ] Advanced input field detection
- [ ] Per-site mode memory
- [ ] Customizable hotkeys
- [ ] Settings/options page
- [ ] Better visual feedback

### Phase 3: Power Features
- [ ] Text templates and macros
- [ ] Typing statistics
- [ ] Advanced customization options
- [ ] Theme support
- [ ] Import/export settings

### Phase 4: Polish & Extras
- [ ] Interactive tutorial
- [ ] Practice mode
- [ ] Translation integration
- [ ] Performance optimizations
- [ ] Comprehensive testing

## 🧪 Testing Strategy

### Compatibility Testing
- Test on major websites (Gmail, Facebook, Google Docs, GitHub, etc.)
- Verify functionality across different input types
- Check performance with large documents
- Test with various keyboard layouts

### User Experience Testing
- Measure typing speed impact
- Test learning curve for new users
- Validate accessibility features
- Check mobile Chrome compatibility

## 📦 Distribution & Maintenance

### Chrome Web Store
- Prepare store listing with screenshots
- Write compelling description
- Set up analytics tracking
- Plan update deployment strategy

### User Support
- Create GitHub repository for issues
- Set up user feedback collection
- Plan regular feature updates
- Monitor performance metrics

## 🔒 Privacy & Security
- Minimal permissions requested
- No data collection by default
- Optional anonymous usage statistics
- Clear privacy policy
- Local data storage only

## 🎉 Success Metrics
- Installation count and growth rate
- User retention and engagement
- Average session duration
- User feedback and ratings
- Performance benchmarks

---

## 🚀 Getting Started with Claude Code

To begin development:

1. Create the basic extension structure
2. Implement core Telex conversion engine
3. Set up content script injection
4. Build the popup interface
5. Add toggle functionality
6. Test on various websites
7. Iterate based on feedback

This extension will be a game-changer for Vietnamese users on Linux and other systems where installing Vietnamese input methods is challenging!
