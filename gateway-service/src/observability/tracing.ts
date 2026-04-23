import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node'
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-grpc'
import { resourceFromAttributes } from '@opentelemetry/resources'
import { NodeSDK } from '@opentelemetry/sdk-node'
import { ReadableSpan, SimpleSpanProcessor } from '@opentelemetry/sdk-trace-base'
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions'
import * as dotenv from 'dotenv'
import { EventEmitter } from 'events'
import * as path from 'path'

EventEmitter.defaultMaxListeners = 20;

dotenv.config({ path: path.resolve(process.cwd(), '.env.development.local') });

const traceExporter = new OTLPTraceExporter({
    url: process.env.TRACING_URL
})

class FilteringProcessor extends SimpleSpanProcessor {
    onEnd(span: ReadableSpan) {
        const route = span.attributes['http.route'] as string ?? '';
        const target = span.attributes['http.target'] as string ?? '';
        const spanName = span.name ?? '';

        if (route === '/metrics' || target.startsWith('/metrics')) return;
        if (spanName.startsWith('middleware - patched')) return;
        super.onEnd(span);
    }
}

export const otelSdk = new NodeSDK({
    spanProcessors: [new FilteringProcessor(traceExporter)],
    resource: resourceFromAttributes({
        [ATTR_SERVICE_NAME]: 'gateway-service'
    }),
    instrumentations: [
        getNodeAutoInstrumentations({
            '@opentelemetry/instrumentation-express': { enabled: true },
            '@opentelemetry/instrumentation-nestjs-core': { enabled: true },
            '@opentelemetry/instrumentation-grpc': { enabled: true },
            '@opentelemetry/instrumentation-graphql': {
                enabled: true,
                mergeItems: true,
                depth: 2,
                allowValues: true
            },
            '@opentelemetry/instrumentation-fs': { enabled: false },
            '@opentelemetry/instrumentation-dns': { enabled: false },
            '@opentelemetry/instrumentation-net': { enabled: false },
        })
    ]
})

otelSdk.start()
