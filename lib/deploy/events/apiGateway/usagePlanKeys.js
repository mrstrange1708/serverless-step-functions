'use strict';

const BbPromise = require('bluebird');
const deepMerge = require('../../../utils/deep-merge');

module.exports = {
  compileUsagePlanKeys() {
    const apiKeys = this.serverless.service.provider.apiGateway?.apiKeys || this.serverless.service.provider.apiKeys;
    if (apiKeys) {
      if (!Array.isArray(apiKeys)) {
        throw new this.serverless.classes.Error('apiKeys property must be an array');
      }

      for (const [i, apiKey] of apiKeys.entries()) {
        const usagePlanKeyNumber = i + 1;

        if (typeof apiKey !== 'string' && typeof apiKey !== 'object') {
          throw new this.serverless.classes.Error('API Keys must be strings or objects');
        }

        const usagePlanKeyLogicalId = this.provider.naming
          .getUsagePlanKeyLogicalId(usagePlanKeyNumber);

        const apiKeyLogicalId = this.provider.naming
          .getApiKeyLogicalId(usagePlanKeyNumber);

        deepMerge(this.serverless.service.provider.compiledCloudFormationTemplate.Resources, {
          [usagePlanKeyLogicalId]: {
            Type: 'AWS::ApiGateway::UsagePlanKey',
            Properties: {
              KeyId: {
                Ref: apiKeyLogicalId,
              },
              KeyType: 'API_KEY',
              UsagePlanId: {
                Ref: this.apiGatewayUsagePlanLogicalId,
              },
            },
          },
        });
      }
    }
    return BbPromise.resolve();
  },
};
