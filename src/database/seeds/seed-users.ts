import dataSource from '../data-source.js';
import { User } from '../../users/entities/user.entity.js';
import { PlatformAdmins } from '../../platform-admins/entities/platform-admins.entity.js';
import { hashPassword } from '../../common/crypto/password.util.js';
import { ConfigService } from '@nestjs/config';
import { EmailService } from '../../email/email.service.js';
import { verificationEmailTemplate } from '../../email/templates/code_template.js';
import { generateVerificationCode } from '../../common/crypto/code.util.js';

const email = process.env.SEED_ADMIN_EMAIL;
const password = process.env.SEED_ADMIN_PASSWORD;
// const verificationUrl = process.env.EMAIL_VERIFICATION_URL;

if (!email || !password ) {
  throw new Error(
    'Set SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD in .env before running the seed.',
  );
}

const passwordHash = await hashPassword(password);

await dataSource.initialize();

try {
  const seededAdmin = await dataSource.transaction(async (manager) => {
    const users = manager.getRepository(User);
    const platformAdmins = manager.getRepository(PlatformAdmins);

    const existingUser = await users.findOneBy({ email });

    if (existingUser) {
      console.log(`Seed skipped: user ${email} already exists.`);
      return undefined;
    }
    const { code, codeHash } = generateVerificationCode();
    const admin = users.create({
      name: 'Admin',
      email,
      passwordHash,
      verified: false,
      verificationExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
      code_hash: codeHash,
    });

    await users.save(admin);

    const platformAdmin = platformAdmins.create({
      user: admin,
    });

    await platformAdmins.save(platformAdmin);

    return { admin, code };
  });
 
  if (seededAdmin) {
    const emailService = new EmailService(new ConfigService());
    await emailService.send({
      to: seededAdmin.admin.email,
      subject: 'Verify your TicketFlow email',
      html: verificationEmailTemplate({
        name: seededAdmin.admin.name,
        code: seededAdmin.code,
      }),
    });
    console.log(`Seed complete: created platform admin and sent verification email to ${email}.`);
  }
} finally {
  await dataSource.destroy();
}
