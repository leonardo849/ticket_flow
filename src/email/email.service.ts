import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer from 'nodemailer';
import type { SendEmailOptions } from './interfaces/send_email.js';

@Injectable()
export class EmailService {
  private readonly transporter: ReturnType<typeof nodemailer.createTransport>;
  private readonly from: string;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>('SMTP_HOST');
    const user = this.configService.get<string>('SMTP_USER');
    const password = this.configService.get<string>('SMTP_PASS');
    const from = this.configService.get<string>('EMAIL_FROM');
    const port = Number(this.configService.get<string>('SMTP_PORT') ?? 587);
    const secureSetting = this.configService.get<string>('SMTP_SECURE');
    const secure = secureSetting
      ? secureSetting.toLowerCase() === 'true'
      : port === 465;

    if (!host || !user || !password || !from || !Number.isInteger(port)) {
      throw new Error(
        'Email configuration is missing. Set SMTP_HOST, SMTP_USER, SMTP_PASS, and EMAIL_FROM.',
      );
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass: password },
    });
    this.from = from;
  }

  async send(options: SendEmailOptions): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: this.from,
        to: options.to,
        subject: options.subject,
        html: options.html,
      });
    } catch {
      throw new InternalServerErrorException(
        'Failed to send email.',
      );
    }
  }
}
