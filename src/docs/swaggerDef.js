const { version } = require('../../package.json');
const config = require('../config/config');

const swaggerDef = {
  openapi: '3.0.0',
  info: {
    title: 'kidlabs API documentation',
    version,
  },
  servers: [
    {
      url: process.env.NODE_ENV === 'production'
        ? `https://kidlabs.shop/api/v1`
        : `http://localhost:${config.port}/v1`,
    },
  ],
};

module.exports = swaggerDef;
