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
  { file: "Vazirmatn-ExtraBold.woff2", weight: 800 },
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
  word-spacing: normal;
  letter-spacing: normal;
}

.swagger-ui *:not(pre):not(code):not(kbd):not(samp):not(.code):not(textarea.curl):not(.opblock-summary-path):not(.opblock-summary-method):not(.parameter__type):not(.parameter__in):not(.parameter__extension):not(.model):not(.microlight) {
  font-family: 'Vazirmatn', sans-serif;
}

/*
 * بلوک‌های متنی: جهت هر پاراگراف با قانون اولین کاراکتر قوی تعیین می‌شود
 * (unicode-bidi: plaintext). این کار ترتیب کلمات و فاصله بین کلمات فارسی و
 * انگلیسی را درست نگه می‌دارد و جلوی چسبیدن کلمه‌ها به هم را می‌گیرد.
 */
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
  unicode-bidi: plaintext;
  text-align: start;
}

.swagger-ui .info .base-url {
  direction: ltr;
  unicode-bidi: isolate;
}

.swagger-ui .opblock .opblock-summary {
  direction: ltr;
  text-align: left;
  gap: 14px;
}

.swagger-ui .opblock .opblock-summary-description {
  unicode-bidi: plaintext;
  text-align: start;
  padding: 0 14px;
  margin-inline-start: 8px;
}

.swagger-ui .opblock .opblock-section-header > label {
  gap: 10px;
}

.swagger-ui .opblock .opblock-section-header > label > span {
  padding: 0;
}

.swagger-ui .tab {
  direction: ltr;
  gap: 18px;
}

.swagger-ui .tab li:first-of-type {
  padding-right: 0;
}

.swagger-ui .tab li:first-of-type:after {
  right: -9px;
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

.swagger-ui table.responses-table thead tr td.response-col_status,
.swagger-ui table.responses-table tbody tr td.response-col_status {
  text-align: center;
  padding: 12px 12px 12px 24px;
  min-width: 76px;
  white-space: nowrap;
}

.swagger-ui table.responses-table thead tr td.response-col_description,
.swagger-ui table.responses-table tbody tr td.response-col_description {
  padding: 12px 16px;
}

/* کدهای وضعیت پاسخ: درشت، بولد، با فاصله مناسب و رنگی بر اساس کلاس پاسخ */
.swagger-ui td.response-col_status:not(.col_header) {
  font-family: 'Vazirmatn', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-weight: 800;
  font-size: 16px;
  letter-spacing: 0.02em;
  text-shadow: 0 0 0.4px currentColor;
}

.swagger-ui td.response-col_status.dsh-status-1xx {
  color: #7c3aed;
}

.swagger-ui td.response-col_status.dsh-status-2xx {
  color: #16a34a;
}

.swagger-ui td.response-col_status.dsh-status-3xx {
  color: #2563eb;
}

.swagger-ui td.response-col_status.dsh-status-4xx {
  color: #d97706;
}

.swagger-ui td.response-col_status.dsh-status-5xx {
  color: #dc2626;
}

/*
 * فاصله‌گذاری بخش درخواست و پاسخ زنده: عنوان‌ها نباید به محتوایشان یا
 * به بلوک قبلی بچسبند
 */
.swagger-ui .request-url {
  margin: 4px 0 14px;
}

.swagger-ui .request-url h4 {
  margin: 0 0 6px;
}

.swagger-ui .request-url pre {
  margin: 0;
}

.swagger-ui h5 {
  margin: 12px 0 6px;
}

.swagger-ui .headers-wrapper {
  margin-top: 12px;
}

.swagger-ui .headers__title {
  margin: 0 0 6px;
}

.swagger-ui .opblock-section-header h4 {
  margin: 0;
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
  const jsPath = `${docsPath}/js`;
  const jsDir = path.resolve(import.meta.dirname, "../../public/js");

  // Serve local Vazirmatn font files (same-origin so default Helmet CSP allows them)
  app.use(fontsPath, express.static(fontsDir));

  // Serve the status-code coloring script (external same-origin script, CSP-safe)
  app.use(jsPath, express.static(jsDir));

  // Swagger UI route
  app.use(
    docsPath,
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      customSiteTitle: "Shop API - Swagger UI",
      customCss: buildSwaggerCustomCss(fontsPath),
      customJs: `${jsPath}/swagger-status-colors.js`,
    })
  );

  // Raw JSON spec route
  app.get(`${docsPath}.json`, (_req: Request, res: Response) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
  });
};

export default setupSwagger;
