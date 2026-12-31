import { InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EmailService } from './email.service.js';

const { sendMock, createTransportMock } = vi.hoisted(() => ({
  sendMock: vi.fn(),
  createTransportMock: vi.fn(),
}));

vi.mock('nodemailer', () => ({
  default: {
    createTransport: createTransportMock,
  },
}));

describe('EmailService', () => {
  let configService: ConfigService;

  beforeEach(() => {
    sendMock.mockReset();
    createTransportMock.mockReset().mockReturnValue({ sendMail: sendMock });
    const values: Record<string, string> = {
      SMTP_HOST: 'smtp.example.com',
      SMTP_PORT: '587',
      SMTP_USER: 'smtp-user',
      SMTP_PASS: 'smtp-password',
      EMAIL_FROM: 'TicketFlow <test@example.com>',
    };
    configService = {
      get: vi.fn((key: string) => values[key]),
    } as unknown as ConfigService;
  });

  it('throws when the email configuration is missing', () => {
    const missingConfig = {
      get: vi.fn(() => undefined),
    } as unknown as ConfigService;

    expect(() => new EmailService(missingConfig)).toThrow(
      'Email configuration is missing.',
    );
  });

  it('sends the email using the configured sender', async () => {
    sendMock.mockResolvedValue({ messageId: 'email-id' });
    const service = new EmailService(configService);

    await expect(
      service.send({
        to: 'user@example.com',
        subject: 'Verify your email',
        html: '<p>Welcome!</p>',
      }),
    ).resolves.toBeUndefined();

    expect(createTransportMock).toHaveBeenCalledWith({
      host: 'smtp.example.com',
      port: 587,
      secure: false,
      auth: { user: 'smtp-user', pass: 'smtp-password' },
    });
    expect(sendMock).toHaveBeenCalledWith({
      from: 'TicketFlow <test@example.com>',
      to: 'user@example.com',
      subject: 'Verify your email',
      html: '<p>Welcome!</p>',
    });
  });

  it('throws an internal server error when SMTP sending fails', async () => {
    sendMock.mockRejectedValue(new Error('SMTP failure'));
    const service = new EmailService(configService);

    await expect(
      service.send({
        to: 'user@example.com',
        subject: 'Verify your email',
        html: '<p>Welcome!</p>',
      }),
    ).rejects.toBeInstanceOf(InternalServerErrorException);
  });
});
