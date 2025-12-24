import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

@Processor('notifications')
export class NotificationsProcessor extends WorkerHost {
  async process(job: Job<any, any, string>): Promise<any> {
    console.log(`[Notification] Sending to Parent: ${job.data.parent_phone}`);
    console.log(`[Notification] Message: ${job.data.message}`);
    // Here we would integrate with Firebase/WhatsApp API
    return { status: 'SENT' };
  }
}
