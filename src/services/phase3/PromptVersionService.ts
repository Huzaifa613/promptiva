import { PromptVersion, PromptSnapshot, Prompt } from '../../types';

export class PromptVersionService {
  private static STORAGE_KEY = 'promptiva_versions';
  private static SNAPSHOT_KEY = 'promptiva_snapshots';

  private static getStoredVersions(): Record<string, PromptVersion[]> {
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  }

  private static saveStoredVersions(versions: Record<string, PromptVersion[]>) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(versions));
  }

  static getVersionsForPrompt(promptId: string): PromptVersion[] {
    const all = this.getStoredVersions();
    return all[promptId] || [];
  }

  static addVersion(prompt: Prompt, changeSummary: string, triggerType: PromptVersion['triggerType']): PromptVersion {
    const all = this.getStoredVersions();
    if (!all[prompt.id]) {
      all[prompt.id] = [];
    }

    const versionNumber = all[prompt.id].length + 1;
    
    const newVersion: PromptVersion = {
      id: `v_${prompt.id}_${Date.now()}`,
      promptId: prompt.id,
      versionNumber,
      content: prompt.content,
      changeSummary,
      targetAi: prompt.aiTarget,
      qualityScore: prompt.qualityScore,
      subScores: prompt.subScores,
      warnings: prompt.warnings,
      triggerType,
      createdAt: new Date().toISOString()
    };

    all[prompt.id].push(newVersion);
    this.saveStoredVersions(all);
    return newVersion;
  }

  static restoreVersion(promptId: string, versionId: string): PromptVersion | null {
    const versions = this.getVersionsForPrompt(promptId);
    return versions.find(v => v.id === versionId) || null;
  }

  // Snapshots
  static createSnapshot(promptId: string, versionId: string, name: string): PromptSnapshot {
    const snapshots = this.getStoredSnapshots();
    const newSnapshot: PromptSnapshot = {
      id: `snap_${Date.now()}`,
      promptId,
      name,
      versionId,
      createdAt: new Date().toISOString()
    };
    if (!snapshots[promptId]) snapshots[promptId] = [];
    snapshots[promptId].push(newSnapshot);
    localStorage.setItem(this.SNAPSHOT_KEY, JSON.stringify(snapshots));
    return newSnapshot;
  }

  static getSnapshots(promptId: string): PromptSnapshot[] {
    return this.getStoredSnapshots()[promptId] || [];
  }

  private static getStoredSnapshots(): Record<string, PromptSnapshot[]> {
    const data = localStorage.getItem(this.SNAPSHOT_KEY);
    return data ? JSON.parse(data) : {};
  }
}
