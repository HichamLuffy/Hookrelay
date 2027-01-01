import { BlockList, isIP } from "node:net";
import { lookup } from "node:dns/promises";

export type UnsafeUrlReason =
  | "invalid_url"
  | "bad_scheme"
  | "https_required"
  | "credentials_in_url"
  | "bad_hostname"
  | "private_address"
  | "unresolvable";


export class UnsafeUrlError extends Error {
    constructor(public readonly reason: UnsafeUrlReason, message: string){
        super(message);
        this.name = "UnsafeUrlError";
    }
}

export type DestinationUrlPolicy = {
    allowPrivate: boolean; // allows localhost for testing 
    requireHttps: boolean; // production
}

// deny-list of ip ranges 
const denied  = new BlockList();

const IPV4_RANGES: [string, number][] = [
  ["0.0.0.0", 8],        // "this network"; 0.0.0.0 often reaches localhost
  ["10.0.0.0", 8],       // private
  ["100.64.0.0", 10],    // carrier-grade NAT / some cloud-internal ranges
  ["127.0.0.0", 8],      // loopback
  ["169.254.0.0", 16],   // link-local  -> cloud metadata (169.254.169.254)
  ["172.16.0.0", 12],    // private (Docker's default bridge lives here)
  ["192.0.0.0", 24],     // IETF protocol assignments
  ["192.0.2.0", 24],     // documentation
  ["192.168.0.0", 16],   // private
  ["198.18.0.0", 15],    // benchmarking
  ["198.51.100.0", 24],  // documentation
  ["203.0.113.0", 24],   // documentation
  ["224.0.0.0", 4],      // multicast
  ["240.0.0.0", 4],      // reserved (includes 255.255.255.255)
];

const IPV6_RANGES: [string, number][] = [
  ["::", 128],           // unspecified
  ["::1", 128],          // loopback
  ["64:ff9b::", 96],     // NAT64: can embed a private IPv4
  ["100::", 64],         // discard-only
  ["2001:db8::", 32],    // documentation
  ["fc00::", 7],         // unique local (IPv6 "private")
  ["fe80::", 10],        // link-local
  ["ff00::", 8],         // multicast
  ["64:ff9b:1::", 48],   // local-use NAT64
  ["2002::", 16],        // 6to4
];

for (const [addr, prefix] of IPV4_RANGES)
    denied.addSubnet(addr, prefix, "ipv4");
for (const [addr, prefix] of IPV6_RANGES)
    denied.addSubnet(addr, prefix, "ipv6");

export function isBlockedIp(ip: string): boolean {
    const family = isIP(ip);
    if (family === 0) return true;
    try {
        return denied.check(ip, family === 4 ? "ipv4" : "ipv6");
    } catch {
        return true;
    }
}

// host name rules

const BLOCKED_SUFFIXES = [".localhost", ".local", ".internal", ".lan", ".home", ".corp", ".intranet"];

function isBlockedHostname(host: string): boolean {
    if (host === "localhost") return true;
    return BLOCKED_SUFFIXES.some((s) => host.endsWith(s))
}

// DNS: resolve all adresses with a timeout 

const DNS_TIMEOUT_MS = 3000;

const HOSTNAME_NOT_PUBLIC = "That hostname does not resolve to a public address.";

async function resolveAll(host: string): Promise<string[]> {
  let timer: NodeJS.Timeout | undefined;
  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("dns timeout")), DNS_TIMEOUT_MS);
    });
    const records = await Promise.race([lookup(host, { all: true, verbatim: true }), timeout]);
    return records.map((r) => r.address);
  } catch {
    throw new UnsafeUrlError("unresolvable", HOSTNAME_NOT_PUBLIC);
  } finally {
    clearTimeout(timer);
  }
}

// the validator

export async function validateDestinationUrl(raw: string, policy: DestinationUrlPolicy): Promise<URL> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new UnsafeUrlError("invalid_url", "Enter a full URL, like https://example.com/webhooks");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new UnsafeUrlError("bad_scheme", "Only http:// and https:// URLs are allowed.");
  }
  if (policy.requireHttps && url.protocol !== "https:") {
    throw new UnsafeUrlError("https_required", "Destinations must use https://.");
  }
  if (url.username || url.password) {
    throw new UnsafeUrlError("credentials_in_url", "Do not put a username or password in the URL.");
  }


  const host = url.hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "").toLowerCase();
  if (!host) throw new UnsafeUrlError("bad_hostname", "That URL has no hostname.");

  if (policy.allowPrivate) return url;

  if (isIP(host)) {
    if (isBlockedIp(host)) {
      throw new UnsafeUrlError("private_address", "That address is private or reserved and cannot be used.");
    }
    return url;
  }

  if (!host.includes(".") || isBlockedHostname(host)) {
    throw new UnsafeUrlError("bad_hostname", "Use a public domain name (like hooks.example.com).");
  }

  const addresses = await resolveAll(host);
  if (addresses.length === 0 || addresses.some(isBlockedIp)) {
    throw new UnsafeUrlError("private_address", HOSTNAME_NOT_PUBLIC);
  }
  return url;
}