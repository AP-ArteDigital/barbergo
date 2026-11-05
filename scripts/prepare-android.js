// Script de Preparación y Sincronización Multi-App para Android
// BarberGo (Cliente) y BarberGo Pro (Profesionales)

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function copyFolderSync(from, to) {
  if (!fs.existsSync(to)) {
    fs.mkdirSync(to, { recursive: true });
  }
  fs.readdirSync(from).forEach((element) => {
    const stat = fs.lstatSync(path.join(from, element));
    if (stat.isFile()) {
      fs.copyFileSync(path.join(from, element), path.join(to, element));
    } else if (stat.isDirectory()) {
      copyFolderSync(path.join(from, element), path.join(to, element));
    }
  });
}

console.log('🚀 Preparando bundles nativos para BarberGo y BarberGo Pro...');

const distClient = path.join(rootDir, 'dist/client');
const distPro = path.join(rootDir, 'dist/pro');

const targetClientAssets = path.join(rootDir, 'android/app/src/client/assets/public');
const targetProAssets = path.join(rootDir, 'android/app/src/pro/assets/public');
const targetMainAssets = path.join(rootDir, 'android/app/src/main/assets/public');

if (fs.existsSync(distClient)) {
  copyFolderSync(distClient, targetClientAssets);
  copyFolderSync(distClient, targetMainAssets);
  console.log('✅ Bundle Cliente sincronizado a android/app/src/client/assets/public');
} else {
  console.warn('⚠️ Advertencia: dist/client no existe. Ejecuta npm run build:client primero.');
}

if (fs.existsSync(distPro)) {
  copyFolderSync(distPro, targetProAssets);
  console.log('✅ Bundle Pro sincronizado a android/app/src/pro/assets/public');
} else {
  console.warn('⚠️ Advertencia: dist/pro no existe. Ejecuta npm run build:pro primero.');
}

console.log('🎉 Estructura Android Multi-Flavors lista para compilar APKs.');
