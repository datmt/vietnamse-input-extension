import { StorageManager } from './storage-manager';

// Handle toggle command from keyboard shortcut
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'toggle-vietnamese') {
    await handleToggleCommand();
  }
});

// Handle messages from popup and content scripts
chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  switch (message.action) {
    case 'toggleMode':
      const newMode = await StorageManager.toggleMode(message.url);
      await updateExtensionIcon(newMode);
      sendResponse({ success: true, mode: newMode });
      break;

    case 'getCurrentMode':
      const currentMode = await StorageManager.getSiteMode(message.url);
      sendResponse({ mode: currentMode });
      break;

    case 'updateIcon':
      await updateExtensionIcon(message.mode);
      sendResponse({ success: true });
      break;

    default:
      sendResponse({ success: false, error: 'Unknown action' });
  }
});

// Handle toggle command from keyboard shortcut
async function handleToggleCommand() {
  try {
    // Get current active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (tab && tab.url) {
      const newMode = await StorageManager.toggleMode(tab.url);
      await updateExtensionIcon(newMode);

      // Notify content script about mode change
      if (tab.id) {
        console.log('Sending mode change message to tab:', tab.id, 'mode:', newMode);
        chrome.tabs.sendMessage(tab.id, {
          action: 'modeChanged',
          mode: newMode
        }, (response) => {
          if (chrome.runtime.lastError) {
            console.log('Could not send message to content script:', chrome.runtime.lastError.message);
          }
        });
      }
    }
  } catch (error) {
    console.error('Error handling toggle command:', error);
  }
}

// Update extension icon based on current mode
async function updateExtensionIcon(mode: 'vietnamese' | 'english') {
  try {
    const iconPath = mode === 'vietnamese' ? {
      "16": "/icon16-vn.png",
      "48": "/icon48-vn.png",
      "128": "/icon128-vn.png"
    } : {
      "16": "/icon16.png",
      "48": "/icon48.png",
      "128": "/icon128.png"
    };

    console.log('Setting icon to:', iconPath);
    await chrome.action.setIcon({ path: iconPath });

    // Set badge text to show current mode
    await chrome.action.setBadgeText({
      text: mode === 'vietnamese' ? 'VN' : ''
    });

    // Set badge background color
    await chrome.action.setBadgeBackgroundColor({
      color: mode === 'vietnamese' ? '#4CAF50' : '#666666'
    });

    // Set tooltip
    await chrome.action.setTitle({
      title: `Vietnamese Telex Input - ${mode === 'vietnamese' ? 'Vietnamese Mode' : 'English Mode'}`
    });
  } catch (error) {
    console.error('Error updating extension icon:', error);
  }
}

// Initialize extension on installation
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    // Initialize default settings
    await StorageManager.saveSettings({});

    // Set initial icon to English mode
    await updateExtensionIcon('english');
  }
});

// Update icon when extension starts
chrome.runtime.onStartup.addListener(async () => {
  const settings = await StorageManager.getSettings();
  await updateExtensionIcon(settings.currentMode);
});
