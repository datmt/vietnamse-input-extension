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

    // Find contenteditable elements (divs, spans, etc. that act as inputs)
    const contentEditables = document.querySelectorAll('[contenteditable="true"]');
    contentEditables.forEach((element) => {
      this.addContentEditableListener(element as HTMLElement);
    });

    // Find common custom input patterns (divs with input-like classes/attributes)
    const customInputs = document.querySelectorAll('div[role="textbox"], div.input, div[contenteditable], .input-field, .text-input, .rich-text-editor');
    customInputs.forEach((element) => {
      this.addCustomInputListener(element as HTMLElement);
    });
  }

  private addInputListener(input: HTMLInputElement | HTMLTextAreaElement) {
    // Remove existing listener to avoid duplicates
    input.removeEventListener('input', this.handleInput.bind(this));

    // Add the input event listener (VNKeys.js approach)
    input.addEventListener('input', this.handleInput.bind(this));
  }

  private addContentEditableListener(element: HTMLElement) {
    // Remove existing listener to avoid duplicates
    element.removeEventListener('input', this.handleContentEditableInput.bind(this));

    // Add event listener for contenteditable elements
    element.addEventListener('input', this.handleContentEditableInput.bind(this));
  }

  private addCustomInputListener(element: HTMLElement) {
    // Remove existing listener to avoid duplicates
    element.removeEventListener('input', this.handleCustomInput.bind(this));

    // Add event listener for custom input elements
    element.addEventListener('input', this.handleCustomInput.bind(this));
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

      if (cursorPos <= 0) {
        this.isProcessing = false;
        return;
      }

      const inputChar = currentValue.charAt(cursorPos - 1);
      if (inputChar === ' ' || inputChar === '\n' || inputChar === '\r') {
        this.isProcessing = false;
        return;
      }

      const prevChar = cursorPos > 1 ? currentValue.charAt(cursorPos - 2) : '';
      const mappedChar = telexConverter.convertChar(prevChar, inputChar);

      if (mappedChar !== null) {
        const newValue =
          currentValue.substring(0, cursorPos - 2) +
          mappedChar +
          currentValue.substring(cursorPos);

        target.value = newValue;
        target.selectionStart = target.selectionEnd = cursorPos - 1;

        // Trigger input event so other scripts know the value changed
        const newInputEvent = new Event('input', { bubbles: true });
        target.dispatchEvent(newInputEvent);
      }
    } finally {
      this.isProcessing = false;
    }
  }

  private handleContentEditableInput(event: Event) {
    console.log('Vietnamese Input Handler: handleContentEditableInput called, mode:', this.currentMode);
    if (this.currentMode !== 'vietnamese' || this.isProcessing) return;

    const target = event.target as HTMLElement;
    console.log('Vietnamese Input Handler: ContentEditable target:', target.tagName, target.className);

    this.isProcessing = true;

    try {
      const selection = window.getSelection();
      if (!selection || !selection.rangeCount || selection.rangeCount === 0) {
        this.isProcessing = false;
        return;
      }

      const range = selection.getRangeAt(0);
      const cursorPos = this.getTextPosition(target, range);

      if (cursorPos <= 0) {
        this.isProcessing = false;
        return;
      }

      const textContent = target.textContent || '';
      const inputChar = textContent.charAt(cursorPos - 1);
      if (inputChar === ' ' || inputChar === '\n' || inputChar === '\r') {
        this.isProcessing = false;
        return;
      }

      const prevChar = cursorPos > 1 ? textContent.charAt(cursorPos - 2) : '';
      const mappedChar = telexConverter.convertChar(prevChar, inputChar);

      if (mappedChar !== null) {
        // Save current selection
        const savedSelection = this.saveSelection(selection);

        // Replace the characters in the text content
        const newTextContent =
          textContent.substring(0, cursorPos - 2) +
          mappedChar +
          textContent.substring(cursorPos);

        target.textContent = newTextContent;

        // Restore selection at correct position
        this.restoreSelection(target, cursorPos - 1, savedSelection);

        // Trigger input event
        const newInputEvent = new Event('input', { bubbles: true });
        target.dispatchEvent(newInputEvent);
      }
    } finally {
      this.isProcessing = false;
    }
  }

  private handleCustomInput(event: Event) {
    console.log('Vietnamese Input Handler: handleCustomInput called, mode:', this.currentMode);
    // For now, delegate to contenteditable handler
    this.handleContentEditableInput(event);
  }

  private getTextPosition(element: Node, range: Range): number {
    const preCaretRange = range.cloneRange();
    preCaretRange.selectNodeContents(element);
    preCaretRange.setEnd(range.endContainer, range.endOffset);
    return preCaretRange.toString().length;
  }

  private saveSelection(selection: Selection): any {
    if (selection.rangeCount === 0) return null;

    const range = selection.getRangeAt(0);
    return {
      startContainer: range.startContainer,
      startOffset: range.startOffset,
      endContainer: range.endContainer,
      endOffset: range.endOffset
    };
  }

  private restoreSelection(element: HTMLElement, position: number, savedSelection: any): void {
    const selection = window.getSelection();
    if (!selection) return;

    try {
      if (savedSelection) {
        const range = document.createRange();
        range.setStart(savedSelection.startContainer, savedSelection.startOffset);
        range.setEnd(savedSelection.endContainer, savedSelection.endOffset);
        selection.removeAllRanges();
        selection.addRange(range);
      } else {
        // Fallback: set cursor to position
        const range = document.createRange();
        const textNode = element.firstChild || element;

        if (textNode.nodeType === Node.TEXT_NODE) {
          range.setStart(textNode, Math.min(position, textNode.textContent?.length || 0));
          range.setEnd(textNode, Math.min(position, textNode.textContent?.length || 0));
        } else {
          range.setStart(element, 0);
          range.setEnd(element, 0);
        }

        selection.removeAllRanges();
        selection.addRange(range);
      }
    } catch (error) {
      console.log('Error restoring selection:', error);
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
        // Standard inputs
        const inputs = node.querySelectorAll('input[type="text"], input[type="search"], input[type="email"], input[type="password"], textarea');
        inputs.forEach((input) => {
          this.addInputListener(input as HTMLInputElement | HTMLTextAreaElement);
        });

        // Contenteditable elements
        const contentEditables = node.querySelectorAll('[contenteditable="true"]');
        contentEditables.forEach((element) => {
          this.addContentEditableListener(element as HTMLElement);
        });

        // Custom input elements
        const customInputs = node.querySelectorAll('div[role="textbox"], div.input, div[contenteditable], .input-field, .text-input, .rich-text-editor');
        customInputs.forEach((element) => {
          this.addCustomInputListener(element as HTMLElement);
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