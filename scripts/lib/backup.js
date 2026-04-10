/**
 * ForgeRaven — File Backup Utility
 *
 * Creates a timestamped copy of a file before any patch is applied.
 * Pattern: {original_path}.bak.2024-01-15T10-30-00-000Z
 */

import { copyFileSync, existsSync } from 'fs';

/**
 * Backs up a file with a timestamp suffix before patching.
 *
 * @param {string} filePath - Absolute path to the file to back up
 * @returns {string|null} The backup file path, or null if the original doesn't exist
 */
export function backupFile(filePath) {
  if (!existsSync(filePath)) return null;

  // Use ISO timestamp with colons replaced — safe on all filesystems
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = `${filePath}.bak.${ts}`;

  copyFileSync(filePath, backupPath);
  console.log(`  [BACKUP]  ${backupPath}`);

  return backupPath;
}
