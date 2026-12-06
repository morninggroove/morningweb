import { isIP } from "node:net";

// IPv6 visitors usually control a whole /64 (billions of addresses), so for rate limiting they
// are counted per /64 network. IPv4 (and IPv4-mapped IPv6) addresses are counted individually.
export function addressBucket(ip: string): string {
  if (isIP(ip) !== 6) return ip;
  const addr = ip.toLowerCase().split("%")[0];
  const mapped = addr.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return mapped[1];
  const [head, tail] = addr.split("::");
  const h = head ? head.split(":") : [];
  const t = tail === undefined ? [] : tail ? tail.split(":") : [];
  const fill = Array(Math.max(0, 8 - h.length - t.length)).fill("0");
  const groups = tail === undefined ? h : [...h, ...fill, ...t];
  const prefix = groups
    .slice(0, 4)
    .map((g) => g.padStart(4, "0"))
    .join(":");
  return `${prefix}::/64`;
}
