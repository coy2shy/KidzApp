const { withGradleProperties } = require('@expo/config-plugins');

// Keep R8 minification disabled in release builds (applied during prebuild).
function withMinifyDisabled(config) {
  return withGradleProperties(config, (cfg) => {
    cfg.modResults = cfg.modResults.filter(
      (prop) => prop.key !== 'android.enableMinifyInReleaseBuilds'
    );
    cfg.modResults.push({
      type: 'property',
      key: 'android.enableMinifyInReleaseBuilds',
      value: 'false',
    });
    return cfg;
  });
}

module.exports = withMinifyDisabled;
