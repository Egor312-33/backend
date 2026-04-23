import { Injectable } from '@nestjs/common';
import { type OtpRequestedEvent } from '@trash-streamers/contracts';

@Injectable()
export class NotificationsService {
    public sendOtp(data: OtpRequestedEvent) {
        return true;
    }
}
