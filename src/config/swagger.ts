import path from "node:path";
import express, { type Express, type Request, type Response } from "express";
import swaggerUi from "swagger-ui-express";
import swaggerJSDoc from "swagger-jsdoc";
import { env } from "./env.js";

const VAZIRMATN_WEIGHTS = [
  { file: "Vazirmatn-Regular.woff2", weight: 400 },
  { file: "Vazirmatn-Medium.woff2", weight: 500 },
  { file: "Vazirmatn-SemiBold.woff2", weight: 600 },
  { file: "Vazirmatn-Bold.woff2", weight: 700 },
] as const;

const buildSwaggerCustomCss = (fontsBasePath: string): string => {
  const fontFaces = VAZIRMATN_WEIGHTS.map(
    ({ file, weight }) => `
@font-face {
  font-family: 'Vazirmatn';
  src: url('${fontsBasePath}/${file}') format('woff2');
  font-weight: ${weight};
  font-style: normal;
  font-display: swap;
}`,
  ).join("\n");

  return `${fontFaces}

.swagger-ui {
  direction: rtl;
  text-align: right;
  font-family: 'Vazirmatn', sans-serif;
}

.swagger-ui *:not(pre):not(code):not(kbd):not(samp):not(.code):not(textarea.curl):not(.opblock-summary-path):not(.opblock-summary-method):not(.parameter__type):not(.parameter__in):not(.parameter__extension):not(.model):not(.microlight) {
  font-family: 'Vazirmatn', sans-serif;
}

.swagger-ui .info .title,
.swagger-ui .info .description,
.swagger-ui .opblock-tag,
.swagger-ui .opblock-tag small,
.swagger-ui .opblock-description-wrapper,
.swagger-ui .opblock-title_normal,
.swagger-ui .markdown,
.swagger-ui .renderedMarkdown,
.swagger-ui .response-col_description,
.swagger-ui .dialog-ux .modal-ux-content,
.swagger-ui .auth-container {
  direction: rtl;
  text-align: right;
}

.swagger-ui .info .base-url {
  direction: ltr;
  unicode-bidi: isolate;
}

.swagger-ui .opblock .opblock-summary {
  direction: ltr;
  text-align: left;
}

.swagger-ui .opblock .opblock-summary-description {
  direction: rtl;
  text-align: right;
  padding-right: 10px;
}

.swagger-ui .topbar,
.swagger-ui .servers,
.swagger-ui .scheme-container .schemes,
.swagger-ui pre,
.swagger-ui code,
.swagger-ui textarea,
.swagger-ui input,
.swagger-ui select,
.swagger-ui .model-box,
.swagger-ui .model,
.swagger-ui .microlight,
.swagger-ui .curl-command,
.swagger-ui .request-url,
.swagger-ui .response-col_status,
.swagger-ui .parameter__name,
.swagger-ui .parameter__type,
.swagger-ui .parameter__in,
.swagger-ui .json-schema-2020-12 {
  direction: ltr;
  text-align: left;
}

.swagger-ui table thead tr th,
.swagger-ui table tbody tr td {
  text-align: right;
}

.swagger-ui table tbody tr td.response-col_status,
.swagger-ui table thead tr th.col_header.response-col_status {
  text-align: left;
}
`;
};

const baseUrl = env.BASE_URL;
const port = env.PORT;
const isTypeScriptRuntime = import.meta.url.endsWith(".ts");

const swaggerServers = env.isProduction
  ? [
      {
        url: baseUrl || "/",
        description: "سرور جاری (Production)",
      },
    ]
  : [
      {
        url: `http://localhost:${port}${baseUrl}`,
        description: "محیط توسعه لوکال (Development)",
      },
      {
        url: baseUrl || "/",
        description: "دامنه جاری (Current Origin)",
      },
    ];

const swaggerOptions: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Shop API Documentation",
      version: "1.0.0",
      description: "مستندات تعاملی REST API فروشگاه همراه با احراز هویت کوکی",
    },
    servers: swaggerServers,
    components: {
      securitySchemes: {
        userSessionCookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "user_session",
          description: "کوکی امضاشده سشن موقت کاربر عادی (Browser Session Cookie)",
        },
        userTokenCookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "user_token",
          description: "کوکی امضاشده پایدار ۷ روزه کاربر عادی (Persistent Cookie)",
        },
      },
    },
  },
  apis: isTypeScriptRuntime
    ? ["./src/modules/**/*.routes.ts", "./src/routes/*.ts"]
    : ["./dist/modules/**/*.routes.js", "./dist/routes/*.js"],
};

export const swaggerSpec = swaggerJSDoc(swaggerOptions);

export const setupSwagger = (app: Express): void => {
  const docsPath = baseUrl ? `${baseUrl}/docs` : "/docs";
  const fontsPath = `${docsPath}/fonts`;
  const fontsDir = path.resolve(import.meta.dirname, "../../public/fonts/vazirmatn");

  // Serve local Vazirmatn font files (same-origin so default Helmet CSP allows them)
  app.use(fontsPath, express.static(fontsDir));

  // Swagger UI route
  app.use(
    docsPath,
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      customSiteTitle: "Shop API - Swagger UI",
      customCss: buildSwaggerCustomCss(fontsPath),
    })
  );

  // Raw JSON spec route
  app.get(`${docsPath}.json`, (_req: Request, res: Response) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
  });
};

export default setupSwagger;
