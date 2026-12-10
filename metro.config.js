// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Fix for expo-sqlite module resolution
config.resolver.unstable_enablePackageExports = true;
config.resolver.unstable_conditionNames = ['require', 'default'];

// Use experimental node modules resolution
config.resolver.nodeModulesPaths = [__dirname + '/node_modules'];

// Fix for @react-navigation packages TypeScript declaration files
// Block both Windows and Unix path separators
config.resolver.blockList = [
  /node_modules[\\/]@react-navigation[\\/][^\\/]+[\\/]lib[\\/]typescript[\\/]src[\\/].*\.d\.ts$/,
  /node_modules[\\/]use-latest-callback[\\/]lib[\\/]src[\\/].*\.d\.ts$/,
];

// Ensure web platform is properly resolved
config.resolver.platforms = ['web', 'native', 'ios', 'android'];

// Fix for @react-navigation/native v7 - resolve to the correct entry points
config.resolver.alias = {
  '@react-navigation/native': require.resolve('@react-navigation/native'),
  'react-native-web': path.resolve(__dirname, 'node_modules/react-native-web'),
};

module.exports = config;