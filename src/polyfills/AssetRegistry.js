// src/polyfills/AssetRegistry.js
// Polyfill for react-native-web/dist/exports/AssetRegistry
// This is needed for expo-asset compatibility with react-native-web v0.20+

const AssetRegistry = {
  registerAsset: (asset) => asset,
  getAssetByID: (id) => null,
  getAssetURL: (asset) => asset,
};

export default AssetRegistry;
export { AssetRegistry };