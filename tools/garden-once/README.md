# Single-use private handoff, not a deployment

Only after separate approval and an old-client freeze. Do not put a real file, code, key or log in a web root, repository, workflow, public upload bucket, URL, or chat. Use the original private file on a trusted computer. Do not move or alter the original.

Operator: provision a single private, temporary Node 24 process on the trusted machine, not a stateless function. Reverse proxy only POST /__garden/transfer-v1 on the dedicated HTTPS origin to loopback 7319 via an authenticated private transport. Disable logging of bodies, analytics, caching and proxy buffering; allow response streaming above 25 MiB. No public static access to the gateway directory. Do not serve unrelated scripts on the receiver origin. Test this route with synthetic data before handing over a code. No endpoint is live as part of this change.

Start from the repository root on a private non-recorded terminal with stdin redirected:
    node tools/garden-once/gateway.mjs < /private/path/to/source.json

The single parent-facing activation step once provisioned: paste the private 43-character code into the installed Garden Study first-run screen. Do not use Safari's separate storage. No iPad file picker. The code acts like a password; use a private local display, clear the clipboard, never send it in a URL. No release of the code until the authorised adult confirms all legacy apps have stopped writing.

The process compresses once and keeps only the encrypted response and a verifier in memory after issue. No raw input path is served. A single random device binding can retry before closure. Activation validates a normalised copy against the existing import, confirms readback, then disables the receiver and closes the grant. A dropped close request leaves a device-bound grant until expiry (maximum 30 min); stop the process separately. No recurring sync. Do not reissue on a populated device or reuse a snapshot for another user. Restarting loses the grant; the original is kept by its owner.

Do not use the standalone manual importer for Emergency RAW. Unsupported or conflicting evidence, a partial archive or an interrupted installation must remain isolated for reconciliation. This is not approval to cut over, to clear data, or to discard a late legacy write. The prior code rollback may only be used after a completed, verified migration with no pending transfer or conflicting evidence.
