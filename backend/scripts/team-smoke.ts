import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { prisma } from "../src/config/prisma";
import { config } from "../src/config";

if (config.nodeEnv === "production") throw new Error("Refusing to run API smoke test in production.");

const base = process.env.TEST_API_URL || "http://localhost:5000/api";
const companyIds: string[] = [];
const marker = randomUUID();
const password = `Test-${marker}!`;

async function request(path: string, method = "GET", body?: unknown, cookie?: string) {
  const response = await fetch(base + path, {
    method,
    headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = await response.json();
  return { status: response.status, payload, cookie: response.headers.get("set-cookie")?.split(";")[0] || "" };
}

async function main() {
  try {
    const admin = await request("/auth/register", "POST", {
      companyName: `Team test ${marker}`, adminName: "Test Admin",
      adminEmail: `admin-${marker}@example.test`, password,
    });
    assert.equal(admin.status, 201, JSON.stringify(admin.payload));
    companyIds.push(admin.payload.data.company.id);
    const adminCookie = admin.cookie;

    const second = await request("/auth/register", "POST", {
      companyName: `Other team test ${marker}`, adminName: "Other Admin",
      adminEmail: `other-${marker}@example.test`, password,
    });
    assert.equal(second.status, 201, JSON.stringify(second.payload));
    companyIds.push(second.payload.data.company.id);

    const list = await request("/users", "GET", undefined, adminCookie);
    assert.equal(list.status, 200);
    assert.equal(list.payload.data.length, 1);
    assert.equal(list.payload.data[0].companyId, companyIds[0]);
    assert.equal(list.payload.data[0].password, undefined);
    const dashboard = await request("/dashboard", "GET", undefined, adminCookie);
    assert.equal(dashboard.status, 200);
    assert.equal(dashboard.payload.data.members.length, 1);
    assert.equal(dashboard.payload.data.members[0].id, admin.payload.data.user.id);
    assert.equal(dashboard.payload.data.metrics.total, 0);

    const agentEmail = `agent-${marker}@example.test`;
    const created = await request("/users", "POST", { name: "Test Agent", email: agentEmail, password }, adminCookie);
    assert.equal(created.status, 201, JSON.stringify(created.payload));
    assert.equal(created.payload.data.role, "AGENT");
    assert.equal(created.payload.data.password, undefined);
    const id = created.payload.data.id;
    assert.equal((await request("/users", "POST", { name: "Forged", email: `forged-${marker}@example.test`, password, companyId: companyIds[1] }, adminCookie)).status, 400);

    const duplicate = await request("/users", "POST", { name: "Duplicate", email: agentEmail, password }, adminCookie);
    assert.equal(duplicate.status, 409);
    const updated = await request(`/users/${id}`, "PATCH", { name: "Updated Agent" }, adminCookie);
    assert.equal(updated.status, 200);
    assert.equal(updated.payload.data.name, "Updated Agent");
    assert.equal((await request(`/users/${id}`, "GET", undefined, second.cookie)).status, 404);
    assert.equal((await request(`/users/${id}/status`, "PATCH", { isActive: false }, second.cookie)).status, 404);
    assert.equal((await request(`/users/${admin.payload.data.user.id}`, "PATCH", { role: "AGENT" }, adminCookie)).status, 403);
    assert.equal((await request(`/users/${admin.payload.data.user.id}/status`, "PATCH", { isActive: false }, adminCookie)).status, 403);

    const agentLogin = await request("/auth/login", "POST", { email: agentEmail, password });
    assert.equal(agentLogin.status, 200);
    assert.equal((await request("/users", "GET", undefined, agentLogin.cookie)).status, 200);
    assert.equal((await request("/users", "POST", { name: "Forbidden", email: `blocked-${marker}@example.test`, password }, agentLogin.cookie)).status, 403);
    assert.equal((await request(`/users/${id}/status`, "PATCH", { isActive: false }, agentLogin.cookie)).status, 403);

    assert.equal((await request(`/users/${id}/status`, "PATCH", { isActive: false }, adminCookie)).status, 200);
    assert.equal((await request("/auth/login", "POST", { email: agentEmail, password })).status, 403);
    assert.equal((await request("/auth/me", "GET", undefined, agentLogin.cookie)).status, 401);
    assert.equal((await request(`/users/${id}/status`, "PATCH", { isActive: true }, adminCookie)).status, 200);
    assert.equal((await request("/auth/login", "POST", { email: agentEmail, password })).status, 200);
    console.log("Team API smoke tests passed.");
  } finally {
    if (companyIds.length) {
      await prisma.user.deleteMany({ where: { companyId: { in: companyIds } } });
      await prisma.company.deleteMany({ where: { id: { in: companyIds } } });
    }
    await prisma.$disconnect();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
