'use strict';

const endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT;
if (!endpoint) {
  module.exports = { started: false };
} else {
  const { NodeSDK } = require('@opentelemetry/sdk-node');
  const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
  const { ConsoleInstrumentation } = require('@opentelemetry/instrumentation-console');
  const { Resource } = require('@opentelemetry/resources');

  const attrs = {
    'service.name': process.env.OTEL_SERVICE_NAME || 'todomvc',
  };
  const vcsUrl = process.env.VCS_REPOSITORY_URL_FULL;
  const vcsRev = process.env.VCS_REF_HEAD_REVISION;
  if (vcsUrl) attrs['vcs.repository.url.full'] = vcsUrl;
  if (vcsRev) attrs['vcs.ref.head.revision'] = vcsRev;

  const sdk = new NodeSDK({
    resource: new Resource(attrs),
    instrumentations: [
      getNodeAutoInstrumentations(),
      new ConsoleInstrumentation(),
    ],
  });

  sdk.start();
  module.exports = { started: true, sdk };

  const shutdown = async () => {
    try {
      await sdk.shutdown();
    } catch {
      // keep original app behavior on shutdown errors
    }
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}