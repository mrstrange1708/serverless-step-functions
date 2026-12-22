'use strict';

const BbPromise = require('bluebird');
const deepMerge = require('../../../utils/deep-merge');

module.exports = {
  compileHttpIamRole() {
    const needDefaultIamRole = this.pluginhttpValidated.events.some(
      (event) => event.http && !event.http.iamRole,
    );

    if (!needDefaultIamRole) {
      return BbPromise.resolve();
    }

    const iamRoleApiGatewayToStepFunctionsAction = [
      'states:StartExecution',
    ];

    // generate IAM Role action by http.action parameter.
    this.pluginhttpValidated.events.forEach((event) => {
      if (event.http && event.http.action) {
        const actionName = `states:${event.http.action}`;

        if (iamRoleApiGatewayToStepFunctionsAction.indexOf(actionName) === -1) {
          iamRoleApiGatewayToStepFunctionsAction.push(actionName);
        }
      }
    });

    const iamRoleApiGatewayToStepFunctions = {
      Type: 'AWS::IAM::Role',
      Properties: {
        AssumeRolePolicyDocument: {
          Version: '2012-10-17',
          Statement: [
            {
              Effect: 'Allow',
              Principal: {
                Service: 'apigateway.amazonaws.com',
              },
              Action: 'sts:AssumeRole',
            },
          ],
        },
        Policies: [
          {
            PolicyName: 'apigatewaytostepfunctions',
            PolicyDocument: {
              Version: '2012-10-17',
              Statement: [
                {
                  Effect: 'Allow',
                  Action: iamRoleApiGatewayToStepFunctionsAction,
                  Resource: '*',
                },
              ],
            },
          },
        ],
      },
    };

    const permissionsBoundary = this.serverless.service?.provider?.rolePermissionsBoundary;
    if (permissionsBoundary) {
      iamRoleApiGatewayToStepFunctions.Properties.PermissionsBoundary = permissionsBoundary;
    }

    const rolePath = this.serverless.service?.provider?.iam?.role?.path;
    if (rolePath) {
      iamRoleApiGatewayToStepFunctions.Properties.Path = rolePath;
    }

    const getApiToStepFunctionsIamRoleLogicalId = this.getApiToStepFunctionsIamRoleLogicalId();
    const newIamRoleStateMachineExecutionObject = {
      [getApiToStepFunctionsIamRoleLogicalId]: iamRoleApiGatewayToStepFunctions,
    };

    deepMerge(
      this.serverless.service.provider.compiledCloudFormationTemplate.Resources,
      newIamRoleStateMachineExecutionObject,
    );
    return BbPromise.resolve();
  },
};
