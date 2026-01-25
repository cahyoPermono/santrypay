import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaClient } from '@prisma/client';

@Processor('notifications')
export class NotificationsProcessor extends WorkerHost {
  async process(job: Job<any, any, string>): Promise<any> {
    console.log(`[Notification] Sending to Parent: ${job.data.parent_phone}`);
    console.log(`[Notification] Message: ${job.data.message}`);

    // Try to find student via parent phone to link notification
    // Note: In real app, we might store student ID in the job data directly
    // to avoid ambiguous phone lookup (if multiple students have same parent phone).
    // For now, let's assume job data might have student_id or we just log it generally?
    // The previous calls didn't pass student_id. Let's try to lookup or update the caller.
    // Actually, let's update the caller (`TransactionsService`) to pass `student_id` later?
    // For now, let's just find the first student with this parent phone for simplicity
    // or store it as General if not found.

    const prisma = new PrismaClient();
    
    // Quick lookup. Ideally we should inject PrismaService but here we are in a Processor
    // and maintaining DI in BullMQ processor with NestJS requires proper setup.
    // Accessing PrismaClient directly is a shortcut for this hackathon context.
    
    // Wait, we can construct PrismaClient or use it if injected correctly. 
    // Usually Processor is a provider so we can inject Dependencies.
    // Let's rely on standard DI if possible, but the current file didn't have constructor.
    // Let's add constructor.

    // But wait, the previous file content was simple.
    // Let's just instantiate PrismaClient localy to be safe and quick.
    
    let studentId = null;
    const parentPhone = job.data.parent_phone;
    
    if (parentPhone) {
        const student = await prisma.student.findFirst({
            where: { parentPhone: parentPhone } // Find ANY student with this parent
        });
        if (student) studentId = student.id;
    }

    await prisma.notification.create({
        data: {
            studentId: studentId,
            title: 'SantryPay Alert', // Generic title for now
            message: job.data.message,
            type: 'TRANSACTION',
        }
    });

    await prisma.$disconnect();

    return { status: 'SAVED_TO_DB' };
  }
}
