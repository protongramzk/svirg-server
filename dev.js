import fastifyModule from './api/index.js';

const start = async () => {
  try {

    const fastify = fastifyModule.default?.fastify || fastifyModule.fastify;

    await fastify.listen({
      port: 3000,
      host: '0.0.0.0',
    });

    console.log('🚀 Dev server jalan');
    console.log('http://localhost:3000');

  } catch (err) {

    console.error(err);
    process.exit(1);
  }
};

start();
