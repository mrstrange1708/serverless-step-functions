'use strict';

const BbPromise = require('bluebird');
const deepMerge = require('../../utils/deep-merge');

module.exports = {
  compileActivities() {
    if (this.isActivities()) {
      this.getAllActivities().forEach((activityName) => {
        const Name = this.getActivity(activityName);
        const activityLogicalId = this.getActivityLogicalId(activityName);
        const activityOutputLogicalId = this.getActivityOutputLogicalId(activityName);
        const activityTemplate = {
          Type: 'AWS::StepFunctions::Activity',
          Properties: {
            Name: Name,
          },
        };

        const newActivityObject = {
          [activityLogicalId]: activityTemplate,
        };

        deepMerge(
          this.serverless.service.provider.compiledCloudFormationTemplate.Resources,
          newActivityObject,
        );

        const activityOutPutObject = {
          Description: 'Current StateMachine Arn',
          Value: {
            Ref: activityLogicalId,
          },
        };

        const newActivityOutPutObject = {
          [activityOutputLogicalId]: activityOutPutObject,
        };

        deepMerge(
          this.serverless.service.provider.compiledCloudFormationTemplate.Outputs,
          newActivityOutPutObject,
        );
        return BbPromise.resolve();
      });
    }
  },
};
