module.exports = function (api) {
  api.cache(true);
  return {
    // babel-preset-expo tự thêm plugin react-native-worklets (cho Reanimated 4)
    presets: ['babel-preset-expo'],
  };
};
