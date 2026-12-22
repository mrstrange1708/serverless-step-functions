'use strict';

const BbPromise = require('bluebird');
const deepMerge = require('../../../utils/deep-merge');

module.exports = {
  compileApiKeys() {
    const apiKeys = this.serverless.service.provider.apiGateway?.apiKeys
      || this.serverless.service.provider.apiKeys;
    if (apiKeys) {
      if (!Array.isArray(apiKeys)) {
        throw new this.serverless.classes.Error('apiKeys property must be an array');
      }

      for (const [i, apiKey] of apiKeys.entries()) {
        const apiKeyNumber = i + 1;

        if (typeof apiKey !== 'string' && typeof apiKey !== 'object') {
          throw new this.serverless.classes.Error('API Keys must be strings or objects');
        }

        const apiKeyName = typeof apiKey === 'object' ? apiKey.name : apiKey;
        const apiKeyValue = typeof apiKey === 'object' ? apiKey.value : undefined;

        const apiKeyLogicalId = this.provider.naming
          .getApiKeyLogicalId(apiKeyNumber);

        const properties = {
          Enabled: true,
          Name: apiKeyName,
          StageKeys: [{
            RestApiId: { Ref: this.apiGatewayRestApiLogicalId },
            StageName: this.provider.getStage(),
          }],
        };

        if (apiKeyValue !== undefined) {
          properties.Value = apiKeyValue;
        }

        deepMerge(this.serverless.service.provider.compiledCloudFormationTemplate.Resources, {
          [apiKeyLogicalId]: {
            Type: 'AWS::ApiGateway::ApiKey',
            Properties: properties,
            DependsOn: this.apiGatewayDeploymentLogicalId,
          },
        });
      }
    }
    return BbPromise.resolve();
  },
};
