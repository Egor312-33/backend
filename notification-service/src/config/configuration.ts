import validationSchema from "./validation.schema";

export default () => {
  const parsed = validationSchema.safeParse(process.env);

  if (!parsed.success) {
    console.error("Invalid environment variables", parsed.error.format());
    process.exit(1);
  }

  const env = parsed.data;

  return {
    app: {
      nodeEnv: env.NODE_ENV,
    },
    rmq: {
      url: env.RMQ_URL,
      queue: env.RMQ_QUEUE,
    },
    smtp: {
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      username: env.SMTP_USERNAME,
      password: env.SMTP_PASSWORD,
      fromAddress: env.SMTP_FROM_ADDRESS,
      secure: env.SMTP_SECURE,
    },
    database: {
      user: env.DATABASE_USER,
      password: env.DATABASE_PASSWORD,
      host: env.DATABASE_HOST,
      port: env.DATABASE_PORT,
      name: env.DATABASE_NAME,
    },
  };
};
