const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

const tabViewFile = /react-native-tab-view[\\/]lib[\\/]module[\\/]TabView\.js$/;
const swipePager = path.join(__dirname, "src/ui/SwipePager.tsx");

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === "./Pager" && tabViewFile.test(context.originModulePath)) {
    return { type: "sourceFile", filePath: swipePager };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
