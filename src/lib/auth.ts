import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";

export type UserRole = "SUPER_ADMIN" | "ADMIN" | "USER";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  exp: number;
}

interface StoredUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

const SESSION_COOKIE = "tecnix_session";
const SECRET = process.env.AUTH_SECRET || "tecnix-dev-secret-key-change-in-prod-2026";
const USERS_PATH = path.join(process.cwd(), "data", "users.json");

const DEFAULT_USERS: StoredUser[] = [
  {
    id: "u-superadmin",
    name: "Super Admin TECNIX",
    email: "superadmin@tecnix.com.ar",
    password: process.env.SUPERADMIN_PASSWORD || "TecnixSuper2026!",
    role: "SUPER_ADMIN",
  },
  {
    id: "u-admin",
    name: "Administrador Operativo",
    email: "admin@tecnix.com.ar",
    password: process.env.ADMIN_PASSWORD || "TecnixAdmin2026!",
    role: "ADMIN",
  },
  {
    id: "u-user",
    name: "Cliente Demo",
    email: "cliente@tecnix.com.ar",
    password: process.env.USER_PASSWORD || "TecnixUser2026!",
    role: "USER",
  },
];

function readUsers(): StoredUser[] {
  const dir = path.dirname(USERS_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(USERS_PATH)) {
    fs.writeFileSync(USERS_PATH, JSON.stringify(DEFAULT_USERS, null, 2), "utf8");
    return DEFAULT_USERS;
  }
  try {
    return JSON.parse(fs.readFileSync(USERS_PATH, "utf8")) as StoredUser[];
  } catch {
    return DEFAULT_USERS;
  }
}

function writeUsers(users: StoredUser[]) {
  const dir = path.dirname(USERS_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(USERS_PATH, JSON.stringify(users, null, 2), "utf8");
}

function signPayload(payloadB64: string): string {
  return crypto.createHmac("sha256", SECRET).update(payloadB64).digest("base64url");
}

export function createSessionToken(user: Omit<SessionUser, "exp">): string {
  const session: SessionUser = {
    ...user,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const payloadB64 = Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token || !token.includes(".")) return null;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;

  const expectedSig = signPayload(payloadB64);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as SessionUser;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  return verifySessionToken(raw);
}

export function authenticateCredentials(email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  const found = readUsers().find(
    (u) => u.email.toLowerCase() === normalized && u.password === password
  );
  if (!found) return null;
  return {
    id: found.id,
    name: found.name,
    email: found.email,
    role: found.role,
  };
}

export function registerNewUser(name: string, email: string, password: string) {
  const users = readUsers();
  const normalized = email.trim().toLowerCase();
  if (users.some((u) => u.email.toLowerCase() === normalized)) {
    return { error: "Ya existe una cuenta registrada con ese email." };
  }
  const newUser: StoredUser = {
    id: `u-${crypto.randomBytes(4).toString("hex")}`,
    name: name.trim(),
    email: normalized,
    password,
    role: "USER",
  };
  writeUsers([...users, newUser]);
  return {
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
    },
  };
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE;
