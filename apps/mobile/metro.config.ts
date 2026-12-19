import { getDefaultConfig } from 'expo/metro-config';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const config = getDefaultConfig(dirname(fileURLToPath(import.meta.url)));
if (!config.resolver.assetExts.includes('db')) config.resolver.assetExts.push('db');
export default config;
