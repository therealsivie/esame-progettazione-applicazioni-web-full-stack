const nxPreset = require('@nx/jest/preset').default;

module.exports = {
  ...nxPreset,
  // le librerie senza test non devono far fallire la pipeline
  passWithNoTests: true,
};
