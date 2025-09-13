import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { StorageManager, VietnameseSettings } from "./storage-manager";

const Options = () => {
  const [settings, setSettings] = useState<VietnameseSettings | null>(null);
  const [status, setStatus] = useState<string>("");
  const [exportData, setExportData] = useState<string>("");
  const [importData, setImportData] = useState<string>("");

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const currentSettings = await StorageManager.getSettings();
      setSettings(currentSettings);
    } catch (error) {
      console.error('Error loading settings:', error);
      setStatus('Error loading settings');
    }
  };

  const saveSettings = async () => {
    if (!settings) return;

    try {
      await StorageManager.saveSettings(settings);
      setStatus('Settings saved successfully!');
      setTimeout(() => setStatus(""), 2000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setStatus('Error saving settings');
    }
  };

  const handleSettingChange = (key: keyof VietnameseSettings, value: any) => {
    if (settings) {
      setSettings({ ...settings, [key]: value });
    }
  };

  const handleSiteMemoryChange = (site: string, mode: 'vietnamese' | 'english') => {
    if (settings) {
      setSettings({
        ...settings,
        perSiteMemory: {
          ...settings.perSiteMemory,
          [site]: mode
        }
      });
    }
  };

  const removeSiteMemory = (site: string) => {
    if (settings) {
      const newPerSiteMemory = { ...settings.perSiteMemory };
      delete newPerSiteMemory[site];
      setSettings({
        ...settings,
        perSiteMemory: newPerSiteMemory
      });
    }
  };

  const exportSettings = async () => {
    try {
      const data = await StorageManager.exportSettings();
      setExportData(data);
    } catch (error) {
      console.error('Error exporting settings:', error);
      setStatus('Error exporting settings');
    }
  };

  const importSettings = async () => {
    try {
      const success = await StorageManager.importSettings(importData);
      if (success) {
        setStatus('Settings imported successfully!');
        setImportData("");
        await loadSettings();
      } else {
        setStatus('Error importing settings: Invalid format');
      }
      setTimeout(() => setStatus(""), 2000);
    } catch (error) {
      console.error('Error importing settings:', error);
      setStatus('Error importing settings');
    }
  };

  const clearAllData = async () => {
    if (confirm('Are you sure you want to clear all settings and data?')) {
      try {
        await StorageManager.clearAll();
        await loadSettings();
        setStatus('All data cleared successfully!');
        setTimeout(() => setStatus(""), 2000);
      } catch (error) {
        console.error('Error clearing data:', error);
        setStatus('Error clearing data');
      }
    }
  };

  if (!settings) {
    return <div>Loading...</div>;
  }

  return (
    <div className="options-container" style={{
      maxWidth: '800px',
      margin: '0 auto',
      padding: '20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{ color: '#333', marginBottom: '30px' }}>
        🇻🇳 Vietnamese Telex Input Settings
      </h1>

      {/* Status Message */}
      {status && (
        <div style={{
          padding: '10px',
          marginBottom: '20px',
          borderRadius: '4px',
          backgroundColor: status.includes('success') ? '#d4edda' : '#f8d7da',
          color: status.includes('success') ? '#155724' : '#721c24',
          border: `1px solid ${status.includes('success') ? '#c3e6cb' : '#f5c6cb'}`
        }}>
          {status}
        </div>
      )}

      {/* General Settings */}
      <div style={{
        marginBottom: '30px',
        padding: '20px',
        border: '1px solid #ddd',
        borderRadius: '8px',
        backgroundColor: '#f9f9f9'
      }}>
        <h2 style={{ color: '#333', marginBottom: '15px' }}>General Settings</h2>

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Extension Enabled:
          </label>
          <input
            type="checkbox"
            checked={settings.isEnabled}
            onChange={(e) => handleSettingChange('isEnabled', e.target.checked)}
            style={{ marginRight: '10px' }}
          />
          <span>Enable Vietnamese Telex input functionality</span>
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Default Input Mode:
          </label>
          <select
            value={settings.currentMode}
            onChange={(e) => handleSettingChange('currentMode', e.target.value as 'vietnamese' | 'english')}
            style={{
              padding: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          >
            <option value="english">English</option>
            <option value="vietnamese">Vietnamese</option>
          </select>
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Conversion Delay (ms):
          </label>
          <input
            type="number"
            value={settings.conversionDelay}
            onChange={(e) => handleSettingChange('conversionDelay', parseInt(e.target.value) || 300)}
            min="100"
            max="1000"
            style={{
              padding: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px',
              width: '100px'
            }}
          />
          <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
            Delay before converting Telex input (100-1000ms)
          </div>
        </div>
      </div>

      {/* Site-specific Memory */}
      <div style={{
        marginBottom: '30px',
        padding: '20px',
        border: '1px solid #ddd',
        borderRadius: '8px',
        backgroundColor: '#f9f9f9'
      }}>
        <h2 style={{ color: '#333', marginBottom: '15px' }}>Site-specific Memory</h2>

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Remember input mode for specific websites:
          </label>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>
            The extension will remember your preferred input mode for each website
          </div>
        </div>

        {Object.entries(settings.perSiteMemory).length > 0 ? (
          <div style={{ border: '1px solid #ddd', borderRadius: '4px', padding: '10px' }}>
            {Object.entries(settings.perSiteMemory).map(([site, mode]) => (
              <div key={site} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '8px 0',
                borderBottom: '1px solid #eee'
              }}>
                <span style={{ fontWeight: 'bold' }}>{site}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <select
                    value={mode}
                    onChange={(e) => handleSiteMemoryChange(site, e.target.value as 'vietnamese' | 'english')}
                    style={{
                      padding: '4px 8px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}
                  >
                    <option value="english">English</option>
                    <option value="vietnamese">Vietnamese</option>
                  </select>
                  <button
                    onClick={() => removeSiteMemory(site)}
                    style={{
                      padding: '4px 8px',
                      border: 'none',
                      borderRadius: '4px',
                      backgroundColor: '#f44336',
                      color: 'white',
                      fontSize: '12px',
                      cursor: 'pointer'
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ color: '#666', fontStyle: 'italic' }}>
            No site-specific preferences saved yet.
          </div>
        )}
      </div>

      {/* Data Management */}
      <div style={{
        marginBottom: '30px',
        padding: '20px',
        border: '1px solid #ddd',
        borderRadius: '8px',
        backgroundColor: '#f9f9f9'
      }}>
        <h2 style={{ color: '#333', marginBottom: '15px' }}>Data Management</h2>

        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ color: '#333', marginBottom: '10px' }}>Export Settings</h3>
          <button
            onClick={exportSettings}
            style={{
              padding: '8px 16px',
              border: 'none',
              borderRadius: '4px',
              backgroundColor: '#2196F3',
              color: 'white',
              cursor: 'pointer',
              marginRight: '10px'
            }}
          >
            Export Settings
          </button>
          {exportData && (
            <div style={{ marginTop: '10px' }}>
              <textarea
                value={exportData}
                readOnly
                style={{
                  width: '100%',
                  height: '100px',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '12px',
                  fontFamily: 'monospace'
                }}
              />
            </div>
          )}
        </div>

        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ color: '#333', marginBottom: '10px' }}>Import Settings</h3>
          <textarea
            value={importData}
            onChange={(e) => setImportData(e.target.value)}
            placeholder="Paste exported settings data here..."
            style={{
              width: '100%',
              height: '100px',
              padding: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '12px',
              fontFamily: 'monospace',
              marginBottom: '10px'
            }}
          />
          <button
            onClick={importSettings}
            disabled={!importData.trim()}
            style={{
              padding: '8px 16px',
              border: 'none',
              borderRadius: '4px',
              backgroundColor: importData.trim() ? '#4CAF50' : '#ccc',
              color: 'white',
              cursor: importData.trim() ? 'pointer' : 'not-allowed'
            }}
          >
            Import Settings
          </button>
        </div>

        <div>
          <h3 style={{ color: '#333', marginBottom: '10px' }}>Clear All Data</h3>
          <button
            onClick={clearAllData}
            style={{
              padding: '8px 16px',
              border: 'none',
              borderRadius: '4px',
              backgroundColor: '#f44336',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            Clear All Data
          </button>
          <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
            This will remove all settings, site preferences, and saved text content.
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div style={{ textAlign: 'center' }}>
        <button
          onClick={saveSettings}
          style={{
            padding: '12px 24px',
            border: 'none',
            borderRadius: '4px',
            backgroundColor: '#4CAF50',
            color: 'white',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          Save Settings
        </button>
      </div>
    </div>
  );
};

const root = createRoot(document.getElementById("root")!);

root.render(
  <React.StrictMode>
    <Options />
  </React.StrictMode>
);
