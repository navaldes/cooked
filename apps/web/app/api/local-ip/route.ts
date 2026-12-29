import { networkInterfaces } from 'os'

export async function GET() {
  const nets = networkInterfaces()
  let localIp = 'localhost'

  for (const ifaces of Object.values(nets)) {
    if (!ifaces) continue
    for (const iface of ifaces) {
      if (iface.family === 'IPv4' && !iface.internal) {
        localIp = iface.address
        break
      }
    }
    if (localIp !== 'localhost') break
  }

  return Response.json({ ip: localIp })
}
