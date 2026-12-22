'use strict';

const BbPromise = require('bluebird');
const deepMerge = require('../../../utils/deep-merge');

// a function URI looks like this
// "Fn::Join": [
//   "",
//   [
//     "arn:",
//     { "Ref": "AWS::Partition" },
//     ":apigateway:",
//     { "Ref": "AWS::Region" },
//     ":lambda:path/2015-03-31/functions/",
//     {
//       "Fn::GetAtt": [
//         "HelloLambdaFunction",
//         "Arn"
//       ]
//     },
//     "/invocations"
//   ]
// ]
const getFunctionLogicalId = (uri) => {
  const parts = uri['Fn::Join'][1];
  const functionRef = parts.find((x) => Object.hasOwn(x, 'Fn::GetAtt'));
  return functionRef?.['Fn::GetAtt']?.[0] ?? parts[parts.length - 2];
};

const ARNRegex = /^arn:[^:\n]*:[^:\n]*:[^:\n]*:[^:\n]*:(?<resourceName>[^:/]*)[:/]?.*$/;

const getLambdaPermission = (logicalId) => ({
  Type: 'AWS::Lambda::Permission',
  Properties: {
    FunctionName: ARNRegex.test(logicalId) ? logicalId : {
      'Fn::GetAtt': [logicalId, 'Arn'],
    },
    Action: 'lambda:InvokeFunction',
    Principal: {
      'Fn::Sub': 'apigateway.${AWS::URLSuffix}',
    },
  },
});

module.exports = {
  compileHttpLambdaPermissions() {
    const resources = this.serverless?.service?.provider?.compiledCloudFormationTemplate?.Resources ?? {};
    const authorizers = Object.values(resources).filter((r) => r.Type === 'AWS::ApiGateway::Authorizer');
    const customAuthorizers = authorizers.filter(
      (r) => r.Properties.Type === 'CUSTOM' || r.Properties.Type === 'TOKEN',
    );
    const uris = customAuthorizers.map((r) => r.Properties.AuthorizerUri);
    const funcLogicalIds = [...new Set(uris.map(getFunctionLogicalId))];
    if (!funcLogicalIds || (Array.isArray(funcLogicalIds) && funcLogicalIds.length === 0) || (Object.keys(funcLogicalIds).length === 0)) {
      return BbPromise.resolve();
    }

    const lambdaPermissions = Object.fromEntries(
      funcLogicalIds.map((id) => {
        const key = (() => {
          if (ARNRegex.test(id)) {
            const { groups: { resourceName } } = id.match(ARNRegex);
            return `${resourceName}LambdaPermission`;
          }

          return `${id}LambdaPermission`;
        })();
        return [key, getLambdaPermission(id)];
      }),
    );

    deepMerge(
      this.serverless.service.provider.compiledCloudFormationTemplate.Resources,
      lambdaPermissions,
    );
    return BbPromise.resolve();
  },
};
