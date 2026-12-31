interface VerificationEmailTemplateOptions {
  name: string;
  code: string;
}

export function verificationEmailTemplate({
  name,
  code,
}: VerificationEmailTemplateOptions): string {
  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Verify your email address</title>
      </head>
      <body>
        <h1>Hello, ${name}!</h1>

        <p>
          Thank you for signing up for TicketFlow.
          To activate your account, please verify your email address.
        </p>

        <h2>this is your code ${code}</h2>


        <p>
          If you did not create an account, you can safely ignore this email.
        </p>
      </body>
    </html>
  `;
}