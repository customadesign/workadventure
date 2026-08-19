const http = require("http");
const crypto = require("crypto");

const SECRET = process.env.AUTH_SECRET;
const LOGIN_URL = process.env.LOGIN_URL || "https://auth.supersmartagents.com/login";
const START_ROOM_URL =
  process.env.START_ROOM_URL ||
  "/_/global/app.supersmartagents.com/maps/nature-office/map.json";
const COOKIE_NAME = "wa-session";
const PORT = 3000;

function appRedirectPath(forwardedUri) {
  let path = forwardedUri || "/";
  try {
    if (path.startsWith("http://") || path.startsWith("https://")) {
      path = new URL(path).pathname;
    }
  } catch {
    return START_ROOM_URL;
  }
  if (path.startsWith("/_/global/app.supersmartagents.com/maps/nature-office/")) {
    return path;
  }
  return START_ROOM_URL;
}

if (!SECRET) {
  console.error("AUTH_SECRET environment variable is required");
  process.exit(1);
}

function base64UrlDecode(str) {
  str = str.replace(/-/g, "+").replace(/_/g, "/");
  while (str.length % 4) str += "=";
  return Buffer.from(str, "base64");
}

function verifyJwt(token) {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const header = JSON.parse(base64UrlDecode(parts[0]).toString());
  if (header.alg !== "HS256") return null;

  const signature = crypto
    .createHmac("sha256", SECRET)
    .update(parts[0] + "." + parts[1])
    .digest("base64url");

  if (signature !== parts[2]) return null;

  const payload = JSON.parse(base64UrlDecode(parts[1]).toString());
  if (payload.exp && payload.exp < Date.now() / 1000) return null;

  return payload;
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(";").forEach((cookie) => {
    const [name, ...rest] = cookie.trim().split("=");
    cookies[name] = rest.join("=");
  });
  return cookies;
}

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200);
    res.end("ok");
    return;
  }

  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[COOKIE_NAME];

  if (!token) {
    const redirect = appRedirectPath(req.headers["x-forwarded-uri"]);
    res.writeHead(302, {
      Location: `${LOGIN_URL}?redirect=https://app.supersmartagents.com${redirect}`,
    });
    res.end();
    return;
  }

  const payload = verifyJwt(token);
  if (!payload) {
    const redirect = appRedirectPath(req.headers["x-forwarded-uri"]);
    res.writeHead(302, {
      Location: `${LOGIN_URL}?redirect=https://app.supersmartagents.com${redirect}`,
    });
    res.end();
    return;
  }

  res.writeHead(200, { "X-Auth-User": payload.email || "" });
  res.end();
});

server.listen(PORT, () => {
  console.log(`Auth verifier listening on port ${PORT}`);
});
