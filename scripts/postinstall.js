// scripts/postinstall.js
// Creates missing node_modules modules required by expo-asset and expo-router
// on React Native 0.79.5 / Expo SDK 58
const fs = require('fs');
const path = require('path');

const rnDir = path.dirname(require.resolve('react-native/package.json'));

// react-native/asset-registry polyfill
fs.writeFileSync(
  path.join(rnDir, 'asset-registry.js'),
  "const AssetRegistry = {\n  registerAsset: (asset) => asset,\n  getAssetByID: (id) => null,\n  getAssetURL: (asset) => asset,\n};\nexport default AssetRegistry;\nexport { AssetRegistry };\n"
);

// react-native/unstable-internals-do-not-use polyfill
fs.writeFileSync(
  path.join(rnDir, 'unstable-internals-do-not-use.js'),
  "import AssetSourceResolver from './Libraries/Image/AssetSourceResolver';\nexport { AssetSourceResolver };\n"
);

console.log('Postinstall: Created react-native polyfill modules');
