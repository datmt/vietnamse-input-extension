import { telexConverter } from './telex-converter';
import { StorageManager } from './storage-manager';

class VietnameseInputHandler {
  private currentMode: 'vietnamese' | 'english' = 'english';
  private isProcessing: boolean = false;

  constructor() {
    this.init();
  }

  private async init() {
    console.log('Vietnamese Input Handler: Starting initialization...');

    // Get current page URL directly from document
    const currentUrl = window.location.href;
    console.log('Vietnamese Input Handler: Current URL:', currentUrl);

    if (currentUrl) {
      this.currentMode = await StorageManager.getSiteMode(currentUrl);
      console.log('Vietnamese Input Handler: Initial mode:', this.currentMode);
    }

    // Set up event listeners
    this.setupEventListeners();
    console.log('Vietnamese Input Handler: Event listeners set up');

    // Listen for mode changes from background script
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      console.log('Vietnamese Input Handler: Received message:', message);
      if (message.action === 'modeChanged') {
        this.currentMode = message.mode;
        console.log('Vietnamese Input Handler: Mode changed to:', this.currentMode);
        this.showModeNotification();
      }
      sendResponse({ success: true });
    });
  }

  private setupEventListeners() {
    // Listen for input events on all input fields and textareas (like VNKeys.js)
    this.setupInputListeners();

    // Handle dynamically added content
    this.observeDOMChanges();
  }

  private setupInputListeners() {
    // Find all existing input fields and textareas
    const inputs = document.querySelectorAll('input[type="text"], input[type="search"], input[type="email"], input[type="password"], textarea');
    inputs.forEach((input) => {
      this.addInputListener(input as HTMLInputElement | HTMLTextAreaElement);
    });
  }

  private addInputListener(input: HTMLInputElement | HTMLTextAreaElement) {
    // Remove existing listener to avoid duplicates
    input.removeEventListener('input', this.handleInput.bind(this));

    // Add the input event listener (VNKeys.js approach)
    input.addEventListener('input', this.handleInput.bind(this));
  }

  private handleInput(event: Event) {
    console.log('Vietnamese Input Handler: handleInput called, mode:', this.currentMode);
    if (this.currentMode !== 'vietnamese' || this.isProcessing) {
      console.log('Vietnamese Input Handler: Skipping - wrong mode or processing');
      return;
    }

    const target = event.target as HTMLInputElement | HTMLTextAreaElement;
    console.log('Vietnamese Input Handler: Target element:', target.tagName, target.type);
    if (!this.isVietnameseInputField(target)) {
      console.log('Vietnamese Input Handler: Not a Vietnamese input field');
      return;
    }

    this.isProcessing = true;

    try {
      const currentValue = target.value;
      const cursorPos = target.selectionStart || 0;

      // Prevent errors if the caret is at the start of the input
      if (cursorPos <= 0) {
        this.isProcessing = false;
        return;
      }

      // Get the last input character (like VNKeys.js)
      const inputChar = currentValue.charAt(cursorPos - 1);

      // Check if the last character is Space, Enter, or other non-convertible characters
      if (inputChar === ' ' || inputChar === '\n' || inputChar === '\r') {
        this.isProcessing = false;
        return;
      }

      // Get the character before the input character
      const prevChar = cursorPos > 1 ? currentValue.charAt(cursorPos - 2) : '';

      // Transform the typed character using the Telex converter
      const mappedChar = telexConverter.convertChar(prevChar, inputChar);

      if (mappedChar !== null) {
        // Replace the characters with the transformed result
        const newValue =
          currentValue.substring(0, cursorPos - 2) + // Keep everything before the previous character
          mappedChar + // Add the transformed character
          currentValue.substring(cursorPos); // Keep everything after the cursor

        target.value = newValue;

        // Move the caret to the correct position
        target.selectionStart = target.selectionEnd = cursorPos - 1;

        // Trigger input event so other scripts know the value changed
        const newInputEvent = new Event('input', { bubbles: true });
        target.dispatchEvent(newInputEvent);
      }
    } finally {
      this.isProcessing = false;
    }
  }

  private observeDOMChanges() {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length > 0) {
          // Add listeners to new input fields
          this.setupEventListenersForNodes(mutation.addedNodes);
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  private setupEventListenersForNodes(nodes: NodeList) {
    Array.from(nodes).forEach((node) => {
      if (node instanceof HTMLElement) {
        const inputs = node.querySelectorAll('input[type="text"], input[type="search"], input[type="email"], input[type="password"], textarea');
        inputs.forEach((input) => {
          this.addInputListener(input as HTMLInputElement | HTMLTextAreaElement);
        });
      }
    });
  }

  private isVietnameseInputField(element: Element): element is HTMLInputElement | HTMLTextAreaElement {
    return (
      (element instanceof HTMLInputElement &&
       (element.type === 'text' || element.type === 'search' || element.type === 'email' || element.type === 'password')) ||
      element instanceof HTMLTextAreaElement
    );
  }

  private showModeNotification() {
    // Remove existing notification
    const existingNotification = document.getElementById('vietnamese-mode-notification');
    if (existingNotification) {
      existingNotification.remove();
    }

    // Create notification element
    const notification = document.createElement('div');
    notification.id = 'vietnamese-mode-notification';
    notification.textContent = `Switched to ${this.currentMode === 'vietnamese' ? 'Vietnamese' : 'English'} mode`;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${this.currentMode === 'vietnamese' ? '#4CAF50' : '#2196F3'};
      color: white;
      padding: 10px 15px;
      border-radius: 5px;
      font-size: 14px;
      z-index: 10000;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
      animation: fadeInOut 2s ease-in-out;
    `;

    // Add animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeInOut {
        0% { opacity: 0; transform: translateY(-10px); }
        20% { opacity: 1; transform: translateY(0); }
        80% { opacity: 1; transform: translateY(0); }
        100% { opacity: 0; transform: translateY(-10px); }
      }
    `;
    document.head.appendChild(style);

    document.body.appendChild(notification);

    // Remove notification after animation
    setTimeout(() => {
      notification.remove();
      style.remove();
    }, 2000);
  }

  // Public method to manually toggle mode
  public async toggleMode() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.url) {
      const newMode = await StorageManager.toggleMode(tab.url);
      this.currentMode = newMode;
      this.showModeNotification();
    }
  }
}

// Initialize the Vietnamese input handler
const vietnameseHandler = new VietnameseInputHandler();

// Export for debugging
(window as any).vietnameseHandler = vietnameseHandler;