'use strict';

const logger = require('../../../utils/logger');

function getPermissions(state) {
  if ((state?.Parameters?.TopicArn !== undefined)
      || (state?.Parameters?.['TopicArn.$'] !== undefined)) {
    const topicArn = state.Parameters['TopicArn.$'] ? '*' : state.Parameters.TopicArn;
    return [{ action: 'sns:Publish', resource: topicArn }];
  }
  logger.log('SNS task missing Parameters.TopicArn or Parameters.TopicArn.$');
  return [];
}

module.exports = { getPermissions };
