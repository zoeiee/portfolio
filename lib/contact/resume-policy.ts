/** Temporary documents may only be served by the local development preview. */
export function localResumeAllowed(environment:string|undefined,hostname:string) {
  return environment==="development"&&["localhost","127.0.0.1","[::1]","::1"].includes(hostname.toLowerCase());
}
