// craco.config.js
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, '.env') });

// Check if we're in development/preview mode (not production build)
// Craco sets NODE_ENV=development for start, NODE_ENV=production for build
const isDevServer = process.env.NODE_ENV !== "production";

// Environment variable overrides
const config = {
  enableHealthCheck: process.env.ENABLE_HEALTH_CHECK === "true",
};

// Conditionally load health check modules only if enabled
let WebpackHealthPlugin;
let setupHealthEndpoints;
let healthPluginInstance;

if (config.enableHealthCheck) {
  WebpackHealthPlugin = require("./plugins/health-check/webpack-health-plugin");
  setupHealthEndpoints = require("./plugins/health-check/health-endpoints");
  healthPluginInstance = new WebpackHealthPlugin();
}

let webpackConfig = {
  eslint: {
    configure: {
      extends: ["plugin:react-hooks/recommended"],
      rules: {
        "react-hooks/rules-of-hooks": "error",
        "react-hooks/exhaustive-deps": "warn",
      },
    },
  },
  webpack: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
    configure: (webpackConfig) => {

      // Add ignored patterns to reduce watched directories
        webpackConfig.watchOptions = {
          ...webpackConfig.watchOptions,
          ignored: [
            '**/node_modules/**',
            '**/.git/**',
            '**/build/**',
            '**/dist/**',
            '**/coverage/**',
            '**/public/**',
        ],
      };

      // Add health check plugin to webpack if enabled
      if (config.enableHealthCheck && healthPluginInstance) {
        webpackConfig.plugins.push(healthPluginInstance);
      }
      return webpackConfig;
    },
  },
};

// Wrap with visual edits FIRST (automatically adds babel plugin, dev server, and overlay in dev mode)
if (isDevServer) {
  try {
    const { withVisualEdits } = require("@emergentbase/visual-edits/craco");
    webpackConfig = withVisualEdits(webpackConfig);
  } catch (err) {
    if (err.code === 'MODULE_NOT_FOUND' && err.message.includes('@emergentbase/visual-edits/craco')) {
      console.warn(
        "[visual-edits] @emergentbase/visual-edits not installed — visual editing disabled."
      );
    } else {
      throw err;
    }
  }
}

// AFTER visual edits wrapper, add health check endpoints
// This ensures our health check setup isn't overwritten
if (config.enableHealthCheck && setupHealthEndpoints && healthPluginInstance) {
  const originalDevServer = webpackConfig.devServer;
  
  webpackConfig.devServer = (devServerConfig) => {
    // Apply any existing devServer config function first (from visual edits)
    if (typeof originalDevServer === 'function') {
      devServerConfig = originalDevServer(devServerConfig);
    }
    
    // Now wrap setupMiddlewares to add health endpoints
    const existingSetupMiddlewares = devServerConfig.setupMiddlewares;
    
    devServerConfig.setupMiddlewares = (middlewares, devServer) => {
      // Call existing setup first (visual edits, etc)
      if (existingSetupMiddlewares) {
        middlewares = existingSetupMiddlewares(middlewares, devServer);
      }
      
      // Setup health endpoints AFTER everything else
      setupHealthEndpoints(devServer, healthPluginInstance);
      
      return middlewares;
    };
    
    return devServerConfig;
  };
}

module.exports = webpackConfig;
