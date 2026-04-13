const express = require('express');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const swaggerDefinition = require('../../docs/swaggerDef');

const router = express.Router();

const specs = swaggerJsdoc({
  swaggerDefinition,
  apis: ['./src/routes/v1/*.js'],
});

// Correctly mount static Swagger files
router.use('/', swaggerUi.serveFiles(specs), swaggerUi.setup(specs, { explorer: true }));

module.exports = router;
