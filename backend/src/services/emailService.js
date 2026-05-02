exports.sendEmail = async ({ to, subject, html }) => {
  // TODO: integrate SendGrid/SES in production
  console.log('Email queued', { to, subject, preview: html?.slice(0, 80) });
};
