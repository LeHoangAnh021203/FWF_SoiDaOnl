function parseIpv4(ip: string): number | null {
  const parts = ip.split(".")
  if (parts.length !== 4) return null

  let value = 0
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return null
    const octet = Number(part)
    if (octet < 0 || octet > 255) return null
    value = (value << 8) + octet
  }
  return value >>> 0
}

function isIpv4InCidr(ip: string, cidr: string): boolean {
  const [network, prefixRaw] = cidr.split("/")
  const prefix = Number(prefixRaw)
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return false

  const ipNum = parseIpv4(ip)
  const netNum = parseIpv4(network)
  if (ipNum === null || netNum === null) return false

  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
  return (ipNum & mask) === (netNum & mask)
}

export function isIpAllowed(ip: string, rules: string[]): boolean {
  const normalizedIp = ip.trim()
  if (!normalizedIp) return false

  for (const rule of rules) {
    const candidate = rule.trim()
    if (!candidate) continue

    if (candidate.includes("/")) {
      if (isIpv4InCidr(normalizedIp, candidate)) return true
      continue
    }

    if (normalizedIp === candidate) return true
  }
  return false
}

