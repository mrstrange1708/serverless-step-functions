'use strict';

const BbPromise = require('bluebird');
const deepMerge = require('../../../utils/deep-merge');

module.exports = {
  compileUsagePlan() {
    const usagePlan = this.serverless.service.provider.apiGateway?.usagePlan
      || this.serverless.service.provider.usagePlan;
    if (usagePlan
      || this.serverless.service.provider.apiGateway?.apiKeys
      || this.serverless.service.provider.apiKeys) {
      this.apiGatewayUsagePlanLogicalId = this.provider.naming.getUsagePlanLogicalId();
      deepMerge(this.serverless.service.provider.compiledCloudFormationTemplate.Resources, {
        [this.apiGatewayUsagePlanLogicalId]: {
          Type: 'AWS::ApiGateway::UsagePlan',
          DependsOn: this.apiGatewayDeploymentLogicalId,
          Properties: {
            ApiStages: [
              {
                ApiId: {
                  Ref: this.apiGatewayRestApiLogicalId,
                },
                Stage: this.provider.getStage(),
              },
            ],
            Description: `Usage plan for ${this.serverless.service.service} ${
              this.provider.getStage()} stage`,
            UsagePlanName: `${this.serverless.service.service}-${
              this.provider.getStage()}`,
          },
        },
      });
      if (usagePlan && 'quota' in usagePlan && usagePlan.quota !== null) {
        deepMerge(this.serverless.service.provider.compiledCloudFormationTemplate.Resources, {
          [this.apiGatewayUsagePlanLogicalId]: {
            Properties: {
              Quota: deepMerge(
                { Limit: usagePlan.quota.limit },
                { Offset: usagePlan.quota.offset },
                { Period: usagePlan.quota.period },
              ),
            },
          },
        });
      }
      if (usagePlan && 'throttle' in usagePlan && usagePlan.throttle !== null) {
        deepMerge(this.serverless.service.provider.compiledCloudFormationTemplate.Resources, {
          [this.apiGatewayUsagePlanLogicalId]: {
            Properties: {
              Throttle: deepMerge(
                { BurstLimit: usagePlan.throttle.burstLimit },
                { RateLimit: usagePlan.throttle.rateLimit },
              ),
            },
          },
        });
      }
    }
    return BbPromise.resolve();
  },
};
