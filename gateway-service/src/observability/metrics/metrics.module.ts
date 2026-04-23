import { Global, Module } from '@nestjs/common'
import { APP_INTERCEPTOR } from '@nestjs/core'
import {
	makeCounterProvider,
	makeGaugeProvider,
	makeHistogramProvider,
	PrometheusModule
} from '@willsoto/nestjs-prometheus'
import { HttpMetricsInterceptor } from './http-metrics.interceptor'
import { RmqMetricsInterceptor } from './rmq-metrics.interceptor'


@Global()
@Module({
	imports: [
		PrometheusModule.register({
			path: '/metrics',
			defaultMetrics: {
				enabled: true
			}
		})
	],
	providers: [
		makeHistogramProvider({
			name: 'http_request_duration_seconds',
			help: 'HTTP request latency',
			labelNames: ['service', 'method', 'route', 'status'],
			buckets: [0.05, 0.1, 0.2, 0.3, 0.5, 1, 1.5, 2, 3, 5]
		}),
		makeGaugeProvider({
			name: 'http_requests_in_flight',
			help: 'Current number of in-flight HTTP requests',
			labelNames: ['service']
		}),
		makeCounterProvider({
			name: 'http_requests_total',
			help: 'Total HTTP requests',
			labelNames: ['service', 'method', 'route', 'status']
		}),
		HttpMetricsInterceptor,
		{
			provide: APP_INTERCEPTOR,
			useClass: HttpMetricsInterceptor
		},
    RmqMetricsInterceptor,
    makeHistogramProvider({
      name: "rmq_event_processing_duration_seconds",
      help: "RabbitMQ event processing duration",
      labelNames: ["service", "event"],
      buckets: [0.05, 0.1, 0.2, 0.5, 1, 2, 5],
    }),
    makeCounterProvider({
      name: "rmq_events_total",
      help: "Total RMQ events processed",
      labelNames: ["service", "event", "status"],
    }),
    makeCounterProvider({
      name: "rmq_events_ack_total",
      help: "Total ACKed RMQ events",
      labelNames: ["service", "event"],
    }),
    makeCounterProvider({
      name: "rmq_events_nack_total",
      help: "Total NACKed RMQ events",
      labelNames: ["service", "event"],
    }),
  ],
  exports: [
    "PROM_METRIC_RMQ_EVENT_PROCESSING_DURATION_SECONDS",
    "PROM_METRIC_RMQ_EVENTS_TOTAL",
    "PROM_METRIC_RMQ_EVENTS_ACK_TOTAL",
    "PROM_METRIC_RMQ_EVENTS_NACK_TOTAL",

    RmqMetricsInterceptor,]
})
export class MetricsModule { }
