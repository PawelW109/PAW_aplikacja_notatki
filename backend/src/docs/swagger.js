
const swaggerJsdoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Notatki API",
            version: "1.0.0",
            description: "Dokumentacja REST API aplikacji do zarządzania notatkami"
        },
        servers: [
            {
                url: "http://localhost:3000",
                description: "Serwer lokalny"
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            }
        }
    },
    apis: ["./src/routes/*.js"]
};


module.exports = swaggerJsdoc(options);
