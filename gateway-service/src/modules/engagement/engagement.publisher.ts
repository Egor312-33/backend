// Публикер в RabbitMQ: записи реакций идут через очередь (продакшен-паттерн больших сайтов).
// Продакшен-гарантии: persistent-сообщения + publisher confirms (confirm-канал),
// durable topic-exchange — топология совпадает с консьюмером engagement-service.
// Оценка и лайк — независимые события со своими routing keys (без action-флагов).
import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from "@nestjs/common";
import amqp, { type AmqpConnectionManager, type ChannelWrapper, type PublishOptions } from "amqp-connection-manager";

/** Имена должны совпадать с engagement-service (Rust, src/config.rs). */
export const ENGAGEMENT_EXCHANGE = "engagement.events";
export const ENGAGEMENT_ROUTING_KEY_RATING = "engagement.rating.changed";
export const ENGAGEMENT_ROUTING_KEY_LIKE = "engagement.like.changed";

export interface RatingChangedMessage {
  targetType: string;
  targetId: number;
  /** Из JWT (guard) — консьюмеру нужен для записи; клиент ничего не отправляет. */
  userId: string;
  /** null = «оценку снять». */
  rating: number | null;
}

export interface LikeChangedMessage {
  targetType: string;
  targetId: number;
  userId: string;
  isLiked: boolean;
}

/** deliveryMode=2 → persistent (числовой эквивалент флага — продакшен-стандарт). */
interface PersistentPublishOptions extends PublishOptions {
  deliveryMode: number;
}

@Injectable()
export class EngagementPublisher implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(EngagementPublisher.name);
  private connection?: AmqpConnectionManager;
  private channel?: ChannelWrapper;

  public async onModuleInit(): Promise<void> {
    const url = process.env.RMQ_URL;

    if (!url) {
      this.logger.error("RMQ_URL не задан — публикации реакций не будут работать");
      return;
    }

    this.connection = amqp.connect([url], { heartbeatIntervalInSeconds: 10 });
    this.channel = this.connection.createChannel({ json: true, confirm: true });

    // Durable topic-exchange; топология объявляется идемпотентно.
    await this.channel.assertExchange(ENGAGEMENT_EXCHANGE, "topic", { durable: true });

    this.logger.log(`publisher готов: exchange=${ENGAGEMENT_EXCHANGE}`);
  }

  public async onModuleDestroy(): Promise<void> {
    await this.channel?.close();
    await this.connection?.close();
  }

  /** confirm-канал: publish резолвится после подтверждения брокером.
   *  Консьюмер engagement-service — Rust: плоский JSON (без Nest-обёртки). */
  private async publish(routingKey: string, message: object): Promise<void> {
    await this.channel?.publish(ENGAGEMENT_EXCHANGE, routingKey, message, {
      deliveryMode: 2, // persistent (AMQP deliveryMode=2)
      contentType: "application/json",
    } satisfies PersistentPublishOptions);
  }

  public async publishRatingChanged(message: RatingChangedMessage): Promise<void> {
    await this.publish(ENGAGEMENT_ROUTING_KEY_RATING, message);

    this.logger.debug(
      `оценка опубликована: target=${message.targetType}:${message.targetId} user=${message.userId}`,
    );
  }

  public async publishLikeChanged(message: LikeChangedMessage): Promise<void> {
    await this.publish(ENGAGEMENT_ROUTING_KEY_LIKE, message);

    this.logger.debug(
      `лайк опубликован: target=${message.targetType}:${message.targetId} user=${message.userId}`,
    );
  }
}

