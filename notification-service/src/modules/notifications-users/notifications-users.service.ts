import { Injectable } from "@nestjs/common";
import { NotificationUsersRepository } from "./notifications-users.repository";
import { NotificationType } from "@prisma/generated/enums";


@Injectable()
export class NotificationsUsersService {
  public constructor(private readonly notificationsUsersService: NotificationUsersRepository) {}

  public async createVerifyUser(data: ) {
    const title = "Совершён вход в аккаунт";
    const message = `Дата входа${data.date}, Устройство: ${data.device}}, Сервис: через ${data.service}, Геопозиция: ${data.geolocation} Если это были не вы, срочно завершите этот подозрительный сеант`;

    return this.notificationsUsersService.create(data.userId, title, message, NotificationType.NEw_SESSION);
  }
}
