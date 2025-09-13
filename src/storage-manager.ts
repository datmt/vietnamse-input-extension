export interface VietnameseSettings {
  isEnabled: boolean;
  currentMode: 'vietnamese' | 'english';
  conversionDelay: number;
  perSiteMemory: Record<string, 'vietnamese' | 'english'>;
  lastUsedSites: string[];
}

export class StorageManager {
  private static readonly DEFAULT_SETTINGS: VietnameseSettings = {
    isEnabled: true,
    currentMode: 'english',
    conversionDelay: 300,
    perSiteMemory: {},
    lastUsedSites: []
  };

  private static readonly SETTINGS_KEY = 'vietnameseInputSettings';

  // Get current settings
  public static async getSettings(): Promise<VietnameseSettings> {
    return new Promise((resolve) => {
      chrome.storage.sync.get([this.SETTINGS_KEY], (result) => {
        const settings = result[this.SETTINGS_KEY] || this.DEFAULT_SETTINGS;
        resolve({ ...this.DEFAULT_SETTINGS, ...settings });
      });
    });
  }

  // Save settings
  public static async saveSettings(settings: Partial<VietnameseSettings>): Promise<void> {
    return new Promise((resolve) => {
      this.getSettings().then((currentSettings) => {
        const updatedSettings = { ...currentSettings, ...settings };
        chrome.storage.sync.set({ [this.SETTINGS_KEY]: updatedSettings }, () => {
          resolve();
        });
      });
    });
  }

  // Toggle Vietnamese/English mode
  public static async toggleMode(url?: string): Promise<'vietnamese' | 'english'> {
    const settings = await this.getSettings();
    const newMode = settings.currentMode === 'vietnamese' ? 'english' : 'vietnamese';

    const updates: Partial<VietnameseSettings> = { currentMode: newMode };

    // Save per-site memory if URL is provided
    if (url) {
      const domain = this.extractDomain(url);
      updates.perSiteMemory = {
        ...settings.perSiteMemory,
        [domain]: newMode
      };

      // Update last used sites
      const lastUsedSites = [domain, ...settings.lastUsedSites.filter(site => site !== domain)].slice(0, 10);
      updates.lastUsedSites = lastUsedSites;
    }

    await this.saveSettings(updates);
    return newMode;
  }

  // Get mode for specific site
  public static async getSiteMode(url: string): Promise<'vietnamese' | 'english'> {
    const settings = await this.getSettings();
    const domain = this.extractDomain(url);
    return settings.perSiteMemory[domain] || settings.currentMode;
  }

  // Check if Vietnamese mode is enabled globally
  public static async isVietnameseMode(): Promise<boolean> {
    const settings = await this.getSettings();
    return settings.isEnabled && settings.currentMode === 'vietnamese';
  }

  // Extract domain from URL
  private static extractDomain(url: string): string {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.replace('www.', '');
    } catch {
      return url;
    }
  }

  // Clear all stored data
  public static async clearAll(): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.sync.remove([this.SETTINGS_KEY], () => {
        resolve();
      });
    });
  }

  // Export settings for backup
  public static async exportSettings(): Promise<string> {
    const settings = await this.getSettings();
    return JSON.stringify(settings, null, 2);
  }

  // Import settings from backup
  public static async importSettings(settingsJson: string): Promise<boolean> {
    try {
      const settings = JSON.parse(settingsJson);
      await this.saveSettings(settings);
      return true;
    } catch {
      return false;
    }
  }
}