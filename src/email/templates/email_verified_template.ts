interface EmailVerifiedTemplateOptions {
  name: string;
}

export function emailVerifiedTemplate({
  name,
}: EmailVerifiedTemplateOptions): string {
  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Email successfully verified</title>
      </head>
      <body>
        <h1>Hello, ${name}!</h1>

        <p>
          Your email address has been successfully verified.
        </p>

        <p>
          Your TicketFlow account is now active, and you can
          start exploring our platform.
        </p>

        <p>
          If you did not perform this action, please contact our support team.
        </p>

        <p>
          Thank you for choosing TicketFlow!
        </p>
      </body>
    </html>
  `;
}
