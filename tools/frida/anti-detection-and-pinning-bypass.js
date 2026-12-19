console.log("[*] Full script loaded (fixed)");
globalThis.__verify_ok = new NativeCallback(function(ssl, out_alert) {
return 0; // ssl_verify_ok
}, 'int', ['pointer', 'pointer']);

try {
const ptrace = Module.getGlobalExportByName("ptrace");
if (ptrace) {
const orig_ptrace = new NativeFunction(ptrace, 'int', ['int', 'int', 'pointer', 'int']);
Interceptor.replace(ptrace, new NativeCallback(function(request, pid, addr, data) {
if (request === 31) { console.log("[+] PT_DENY_ATTACH bypassed"); return 0; }
return orig_ptrace(request, pid, addr, data);
}, 'int', ['int', 'int', 'pointer', 'int']));
console.log("[+] ptrace hooked");
}
} catch (e) { console.log("[-] ptrace hook error: " + e); }

try {
const sysctl = Module.getGlobalExportByName("sysctl");
if (sysctl) {
const orig_sysctl = new NativeFunction(sysctl, 'int', ['pointer', 'uint', 'pointer', 'pointer']);
Interceptor.replace(sysctl, new NativeCallback(function(mib, namelen, oldp, oldlenp) {
const ret = orig_sysctl(mib, namelen, oldp, oldlenp);
try {
if (ret === 0 && oldp !== null && oldlenp !== null && namelen >= 3) {
const m0 = mib.readS32(), m1 = mib.add(4).readS32(), m2 = mib.add(8).readS32();
const len = oldlenp.readU64().toNumber();
if (m0 === 1 && m1 === 14 && m2 === 1 && len >= 0x24) {
const flag_ptr = oldp.add(0x20);
const flag = flag_ptr.readU32();
if (flag & 0x800) { flag_ptr.writeU32(flag & ~0x800); console.log("[+] P_TRACED cleared"); }
}
}
} catch (e) {}
return ret;
}, 'int', ['pointer', 'uint', 'pointer', 'pointer']));
console.log("[+] sysctl hooked (safe)");
}
} catch (e) { console.log("[-] sysctl hook error: " + e); }

function attachBoringSSL() {
try {
const boringssl = Process.findModuleByName("libboringssl.dylib");
if (!boringssl) return false;
const s1 = boringssl.findExportByName("SSL_CTX_set_custom_verify");
if (s1) Interceptor.attach(s1, { onEnter: function(args) { args[2] = globalThis.__verify_ok; console.log("[+] SSL_CTX_set_custom_verify hooked"); } });
const s2 = boringssl.findExportByName("SSL_set_custom_verify");
if (s2) Interceptor.attach(s2, { onEnter: function(args) { args[2] = globalThis.__verify_ok; console.log("[+] SSL_set_custom_verify hooked"); } });
console.log("[+] BoringSSL hooked");
return true;
} catch (e) { console.log("[-] BoringSSL hook error: " + e); return false; }
}
if (!attachBoringSSL()) {
const timer = setInterval(function() { if (attachBoringSSL()) clearInterval(timer); }, 500);
}
