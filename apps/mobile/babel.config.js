const {
  expoRouterBabelPlugin,
} = require('babel-preset-expo/build/expo-router-plugin');

module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // Explicitly load expoRouterBabelPlugin because babel-preset-expo is hoisted
    // to root node_modules while expo-router is nested in apps/mobile/node_modules.
    plugins: [expoRouterBabelPlugin],
  };
};
