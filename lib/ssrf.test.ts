import { test } from "node:test";
import assert from "node:assert/strict";
import { isBlockedIp, validateDestinationUrl, UnsafeUrlError } from "./ssrf";

const strict = { allowPrivate: false, requireHttps: false };

async function reasonFor(raw: string, policy = strict): Promise<string | "OK"> {
  try {
    await validateDestinationUrl(raw, policy);
    return "OK";
  } catch (e) {
    if (e instanceof UnsafeUrlError) return e.reason;
    throw e;
  }
}

test("blocks private, loopback and metadata IPs", () => {
  for (const ip of [
    "127.0.0.1", "127.1.2.3", "10.0.0.5", "172.17.0.2", "192.168.1.1",
    "169.254.169.254", "0.0.0.0", "100.64.0.1", "224.0.0.1", "255.255.255.255",
    "::1", "::", "fe80::1", "fc00::1", "fd12:3456::1", "::ffff:127.0.0.1", "::ffff:10.0.0.1",
    "not-an-ip", "2002:7f00:1::", "64:ff9b:1::a00:1",
  ]) assert.equal(isBlockedIp(ip), true, ip);
});

test("allows normal public IPs", () => {
  for (const ip of ["8.8.8.8", "1.1.1.1", "93.184.216.34", "2606:4700:4700::1111"]) {
    assert.equal(isBlockedIp(ip), false, ip);
  }
});

test("rejects bad schemes and credentials", async () => {
  assert.equal(await reasonFor("ftp://example.com/x"), "bad_scheme");
  assert.equal(await reasonFor("file:///etc/passwd"), "bad_scheme");
  assert.equal(await reasonFor("gopher://8.8.8.8/"), "bad_scheme");
  assert.equal(await reasonFor("javascript:alert(1)"), "bad_scheme");
  assert.equal(await reasonFor("https://user:pw@8.8.8.8/"), "credentials_in_url");
  assert.equal(await reasonFor("not a url"), "invalid_url");
  assert.equal(await reasonFor("http://8.8.8.8/", { ...strict, requireHttps: true }), "https_required");
});

test("defeats alternate IP spellings (URL parser normalizes them)", async () => {
  for (const u of [
    "http://127.0.0.1/", "http://2130706433/", "http://0x7f000001/", "http://0177.0.0.1/",
    "http://127.1/", "http://0/", "http://[::1]/", "http://[::ffff:127.0.0.1]/",
    "http://[::ffff:7f00:1]/", "http://169.254.169.254/latest/meta-data/",
    "http://evil.com@127.0.0.1/",
  ]) {
    const r = await reasonFor(u);
    assert.notEqual(r, "OK", u);
  }
  assert.equal(await reasonFor("http://2130706433/"), "private_address");
  assert.equal(await reasonFor("http://[::ffff:127.0.0.1]/"), "private_address");
});

test("rejects internal-looking hostnames", async () => {
  assert.equal(await reasonFor("http://localhost/"), "bad_hostname");
  assert.equal(await reasonFor("http://localhost./"), "bad_hostname");
  assert.equal(await reasonFor("http://db:5432/"), "bad_hostname"); // docker service name
  assert.equal(await reasonFor("http://foo.internal/"), "bad_hostname");
  assert.equal(await reasonFor("http://app.localhost/"), "bad_hostname");
});

test("accepts a public IP literal, and keeps path/query", async () => {
  const url = await validateDestinationUrl("https://8.8.8.8:8443/hooks?a=1", strict);
  assert.equal(url.href, "https://8.8.8.8:8443/hooks?a=1");
});

test("allowPrivate lets localhost through but still checks syntax", async () => {
  const dev = { allowPrivate: true, requireHttps: false };
  assert.equal(await reasonFor("http://localhost:4000/hook", dev), "OK");
  assert.equal(await reasonFor("ftp://localhost/", dev), "bad_scheme");
});