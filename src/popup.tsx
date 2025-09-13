import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { StorageManager } from "./storage-manager";
import { telexConverter } from "./telex-converter";

const Popup = () => {
  const [currentMode, setCurrentMode] = useState<'vietnamese' | 'english'>('english');
  const [currentURL, setCurrentURL] = useState<string>('');
  const [textContent, setTextContent] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [stats, setStats] = useState({ characters: 0, words: 0 });
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Get current tab information
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (tabs[0]) {
        setCurrentURL(tabs[0].url || '');
        const mode = await StorageManager.getSiteMode(tabs[0].url || '');
        setCurrentMode(mode);
      }
    });

    // Load saved text content
    loadSavedContent();
  }, []);

  // Setup Vietnamese input handler for popup textarea
  useEffect(() => {
    if (!textareaRef.current) return;

    const textarea = textareaRef.current;
    let isProcessing = false;

    const handleInput = (event: Event) => {
      if (currentMode !== 'vietnamese' || isProcessing) return;

      const target = event.target as HTMLTextAreaElement;
      isProcessing = true;

      try {
        const currentValue = target.value;
        const cursorPos = target.selectionStart || 0;

        if (cursorPos <= 0) {
          isProcessing = false;
          return;
        }

        const inputChar = currentValue.charAt(cursorPos - 1);
        if (inputChar === ' ' || inputChar === '\n' || inputChar === '\r') {
          isProcessing = false;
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

          // Update React state
          handleTextContentChange(newValue);
        }
      } finally {
        isProcessing = false;
      }
    };

    textarea.addEventListener('input', handleInput);
    return () => {
      textarea.removeEventListener('input', handleInput);
    };
  }, [currentMode]);

  useEffect(() => {
    // Update extension icon
    chrome.runtime.sendMessage({
      action: 'updateIcon',
      mode: currentMode
    });
  }, [currentMode]);

  const loadSavedContent = () => {
    chrome.storage.local.get(['vietnameseTextContent'], (result) => {
      if (result.vietnameseTextContent) {
        setTextContent(result.vietnameseTextContent);
      }
    });
  };

  const saveContent = (content: string) => {
    chrome.storage.local.set({ vietnameseTextContent: content });
  };

  const handleModeToggle = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.url) {
      const newMode = await StorageManager.toggleMode(tab.url);
      setCurrentMode(newMode);

      // Notify content script about mode change
      if (tab.id) {
        chrome.tabs.sendMessage(tab.id, {
          action: 'modeChanged',
          mode: newMode
        }, (response) => {
          if (chrome.runtime.lastError) {
            console.log('Could not send message to content script from popup:', chrome.runtime.lastError.message);
          }
        });
      }
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const content = e.target.value;
    setTextContent(content);
    saveContent(content);
    updateStats(content);
  };

  // Handle text changes when Vietnamese conversion happens
  const handleTextContentChange = (content: string) => {
    setTextContent(content);
    updateStats(content);
    saveContent(content);
  };

  const convertText = () => {
    const converted = telexConverter.convertText(textContent);
    setTextContent(converted);
    saveContent(converted);
    updateStats(converted);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(textContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const clearText = () => {
    setTextContent('');
    saveContent('');
    setStats({ characters: 0, words: 0 });
  };

  const updateStats = (text: string) => {
    const characters = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    setStats({ characters, words });
  };

  const getModeIcon = () => {
    return currentMode === 'vietnamese' ? '🇻🇳' : '🇬🇧';
  };

  const getModeText = () => {
    return currentMode === 'vietnamese' ? 'Vietnamese Mode' : 'English Mode';
  };

  return (
    <div className="popup-container" style={{
      width: '400px',
      minHeight: '300px',
      padding: '16px',
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f5f5f5'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
        paddingBottom: '12px',
        borderBottom: '1px solid #ddd'
      }}>
        <h2 style={{ margin: 0, fontSize: '18px', color: '#333' }}>
          🇻🇳 Vietnamese Telex Input
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '24px' }}>{getModeIcon()}</span>
          <button
            onClick={handleModeToggle}
            style={{
              padding: '6px 12px',
              fontSize: '12px',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              backgroundColor: currentMode === 'vietnamese' ? '#4CAF50' : '#2196F3',
              color: 'white',
              fontWeight: 'bold'
            }}
          >
            Toggle
          </button>
        </div>
      </div>

      {/* Current Mode Display */}
      <div style={{
        padding: '8px',
        marginBottom: '16px',
        borderRadius: '4px',
        backgroundColor: currentMode === 'vietnamese' ? '#e8f5e8' : '#e3f2fd',
        border: `1px solid ${currentMode === 'vietnamese' ? '#4CAF50' : '#2196F3'}`
      }}>
        <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#333' }}>
          {getModeText()}
        </div>
        <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
          Use Ctrl+Shift+V to toggle
        </div>
      </div>

      {/* Text Editor */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <label style={{ fontSize: '14px', fontWeight: 'bold', color: '#333' }}>
            Vietnamese Text Editor:
          </label>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {stats.characters} chars, {stats.words} words
          </div>
        </div>
        <textarea
          ref={textareaRef}
          value={textContent}
          onChange={handleTextChange}
          placeholder="Type Vietnamese text here..."
          style={{
            width: '100%',
            height: '120px',
            padding: '8px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '14px',
            fontFamily: 'inherit',
            resize: 'vertical',
            boxSizing: 'border-box'
          }}
        />
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button
          onClick={convertText}
          style={{
            flex: 1,
            padding: '8px',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            backgroundColor: '#FF9800',
            color: 'white',
            fontSize: '12px',
            fontWeight: 'bold'
          }}
        >
          Convert Text
        </button>
        <button
          onClick={copyToClipboard}
          style={{
            flex: 1,
            padding: '8px',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            backgroundColor: copied ? '#4CAF50' : '#9C27B0',
            color: 'white',
            fontSize: '12px',
            fontWeight: 'bold'
          }}
        >
          {copied ? '✓ Copied!' : 'Copy Text'}
        </button>
        <button
          onClick={clearText}
          style={{
            flex: 1,
            padding: '8px',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            backgroundColor: '#f44336',
            color: 'white',
            fontSize: '12px',
            fontWeight: 'bold'
          }}
        >
          Clear
        </button>
      </div>

      {/* Quick Reference */}
      <div style={{
        padding: '8px',
        backgroundColor: '#fff3e0',
        borderRadius: '4px',
        border: '1px solid #ff9800'
      }}>
        <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#333', marginBottom: '4px' }}>
          Quick Telex Reference:
        </div>
        <div style={{ fontSize: '11px', color: '#666', lineHeight: '1.4' }}>
          <strong>Vowels:</strong> aw→ă aa→â ee→ê oo→ô ow→ơ uw→ư dd→đ<br/>
          <strong>Tones:</strong> s→á f→à r→ả x→ã j→ạ<br/>
          <strong>Example:</strong> oof → ồ | oos → ó | oor →ỏ
        </div>
      </div>
    </div>
  );
};

const root = createRoot(document.getElementById("root")!);

root.render(
  <React.StrictMode>
    <Popup />
  </React.StrictMode>
);
