import {
    type CallHandler,
    type ExecutionContext,
    Injectable,
    type NestInterceptor
} from '@nestjs/common'
import { type GqlContextType, GqlExecutionContext } from '@nestjs/graphql'
import { InjectMetric } from '@willsoto/nestjs-prometheus'
import type { GraphQLResolveInfo } from 'graphql'
import { Counter, Gauge, Histogram } from 'prom-client'
import { catchError, finalize, type Observable, throwError } from 'rxjs'
import { grpcToHttpStatus } from 'src/shared/utils'

@Injectable()
export class HttpMetricsInterceptor implements NestInterceptor {
    private readonly SERVICE_NAME: string

    public constructor(
        @InjectMetric('http_requests_total')
        private readonly counter: Counter<string>,
        @InjectMetric('http_request_duration_seconds')
        private readonly histogram: Histogram<string>,
        @InjectMetric('http_requests_in_flight')
        private readonly inFlight: Gauge<string>
    ) {
        this.SERVICE_NAME = 'gateway'
    }

    public intercept(
        context: ExecutionContext,
        next: CallHandler<any>
    ): Observable<any> {
        console.log('intercept called, type:', context.getType())
        if (context.getType<GqlContextType>() !== 'graphql') {
            console.log("я тут")
            return next.handle();
        }
        const gqlContext = GqlExecutionContext.create(context)
        const info = gqlContext.getInfo<GraphQLResolveInfo>()
        if (!info.operation) {
            return next.handle()
        }
        const operationType = info.operation.operation.toUpperCase()
        const route = info.fieldName || 'unknown'

        this.inFlight.inc({ service: this.SERVICE_NAME })

        const endTimer = this.histogram.startTimer()

        let status = '200'

        return next.handle().pipe(
            catchError((err) => {
                if (err.code) {
                    status = (grpcToHttpStatus[err.code] || 500).toString();
                } else if (err.status) {
                    status = err.status.toString();
                } else {
                    status = '500';
                }
                return throwError(() => err);
            }),
            finalize(() => {

                this.counter.inc({
                    service: this.SERVICE_NAME,
                    method: operationType,
                    route,
                    status
                })

                endTimer({
                    service: this.SERVICE_NAME,
                    method: operationType,
                    route,
                    status
                })

                this.inFlight.dec({ service: this.SERVICE_NAME })
            })
        )
    }
}
