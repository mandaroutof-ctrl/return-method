module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    env: {
      production: {
        // SECURITY: Strips ALL console methods (log, warn, error, info, debug)
        // to prevent PHI or context leakage in production builds.
        // No 'exclude' option = all methods removed.
        plugins: ['transform-remove-console'],
      },
    },
  };
};
