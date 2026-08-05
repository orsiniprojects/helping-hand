// Dev-warn guards use the ecosystem-standard `process.env.NODE_ENV` pattern that consumer
// bundlers replace; this package must not see the full Node type surface (@types/node), so we
// shim only the one global these guards touch.
declare const process: { env: { NODE_ENV?: string } }
