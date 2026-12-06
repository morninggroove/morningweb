import { expect, test } from "@playwright/test";
import { addressBucket } from "../lib/forms/ip";

test("rate limiting counts IPv6 per /64 and IPv4 per address", () => {
  expect(addressBucket("2001:db8:1:2:aaaa::1")).toBe("2001:0db8:0001:0002::/64");
  expect(addressBucket("2001:db8:1:2:ffff:ffff:ffff:ffff")).toBe("2001:0db8:0001:0002::/64");
  expect(addressBucket("2001:db8::1")).toBe("2001:0db8:0000:0000::/64");
  expect(addressBucket("::1")).toBe("0000:0000:0000:0000::/64");
  expect(addressBucket("::ffff:203.0.113.7")).toBe("203.0.113.7");
  expect(addressBucket("203.0.113.7")).toBe("203.0.113.7");
  expect(addressBucket("unknown")).toBe("unknown");
});
