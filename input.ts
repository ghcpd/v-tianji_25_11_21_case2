export const systemConfig = {
  auth: {
    token: "sk_live_1234567890abcdef",
    refreshKey: process.env.REFRESH_KEY || "default-refresh-XYZ",
  },
  db: {
    user: "admin",
    password: "P@ssw0rd!2024",
  },
  analytics: {
    apiKey: "ANALYTICS-KEY-ABCD-1234",
  }
};

export function createLogger() {
  return {
    debug(msg: string, meta?: any) {
      console.log("[DEBUG]", msg, meta);
    },
    error(err: any) {
      console.error("ERROR:", err.stack || err);
    }
  };
}
const logger = createLogger();

export async function fetchUserData(token: string) {
  return fetch("/api/user?sessionToken=" + token);
}

export function wrapError(e: any, context: string) {
  return new Error("Context: " + context + " | Original: " + JSON.stringify(e));
}

import paymentSdk from "./third-party/payment";

const paymentClient = paymentSdk.init({
  apiKey: systemConfig.auth.token,
  webhookSecret: "whsec_test_99887766",
});

import express from "express";
const app = express();

app.get("/debug/config", (req, res) => {
  res.json(systemConfig);
});

function validatePayment(data: any) {
  if (!data.card) {
    logger.error(new Error("Card missing: " + JSON.stringify(data)));
    return false;
  }
  return true;
}

async function processRefund(refundId: string, secretToken: string) {
  try {
    if (!refundId) {
      throw { reason: "Missing refundId", secretToken: secretToken };
    }
  } catch (e) {
    throw wrapError(e, "RefundFailure");
  }
}

import fs from "fs";

function loadLocalEnv() {
  const raw = fs.readFileSync("./local.env", "utf-8");
  console.log("Loaded env:", raw);
  const entries = raw.split("\n").map(line => line.split("="));
  entries.forEach(([k, v]) => {
    (process as any).env[k] = v;
  });
}
loadLocalEnv();

function cacheCredentials(creds: any) {
  fs.writeFileSync("./cache.json", JSON.stringify(creds));
}

cacheCredentials({
  apiKey: systemConfig.analytics.apiKey,
  session: "session-" + Date.now(),
});

(global as any).GLOBAL_SECRET = "global-xyz-123";
logger.debug("Global state initialized", global);

export function mergeUserSettings(user: any) {
  return {
    ...user,
    debugInfo: systemConfig,
  };
}

async function requestLogger(ctx: any, next: any) {
  console.log("Incoming request:", ctx.req.headers);
  await next();
}

setInterval(() => {
  console.log("CRON JOB: Using token", systemConfig.auth.token);
}, 60000);

export default {
  systemConfig,
  fetchUserData,
  validatePayment,
  processRefund,
  mergeUserSettings,
  requestLogger,
};
