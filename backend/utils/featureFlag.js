// utils/featureFlag.js
const config = require('../config');

/**
 * Checks if a specific feedback entity type is enabled via configuration.
 * @param {string} entityType - The type of entity (e.g., 'driver', 'app').
 * @returns {boolean} True if the feature is enabled.
 */
exports.getFeatureFlag = (entityType) => {
    return config.FEATURE_FLAGS[entityType] || false;
};