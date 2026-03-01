/**
 * Ukrainian Troops Service
 * Serves Ukrainian troop positions from a local JSON file.
 * Watches the file for changes and reloads automatically,
 * allowing positions to be updated without redeploying.
 */

import { readFileSync, watchFile } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_PATH = join(__dirname, '../../data/ua-troop-positions.json');

let troopsCache = null;

function loadTroops() {
  try {
    const raw = readFileSync(DATA_PATH, 'utf-8');
    troopsCache = JSON.parse(raw);
    console.log(`[UATroops] Loaded ${troopsCache.length} Ukrainian troop positions`);
  } catch (err) {
    console.error('[UATroops] Failed to load troop positions:', err.message);
    if (!troopsCache) troopsCache = [];
  }
}

// Initial load
loadTroops();

// Watch for file changes and reload automatically
watchFile(DATA_PATH, { interval: 5000 }, () => {
  console.log('[UATroops] File changed, reloading...');
  loadTroops();
});

class UATroopsService {
  getUkrainianTroops() {
    return troopsCache || [];
  }
}

export const uaTroopsService = new UATroopsService();
export default uaTroopsService;
