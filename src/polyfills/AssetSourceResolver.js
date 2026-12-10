// Polyfill for react-native/unstable-internals-do-not-use
// React Native 0.79.5 doesn't have this module; AssetSourceResolver is at Libraries/Image/AssetSourceResolver
import AssetSourceResolver from 'react-native/Libraries/Image/AssetSourceResolver';

export { AssetSourceResolver };
