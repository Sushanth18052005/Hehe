/**
 * SoundBar afterPack: bundle the Microsoft Visual C++ runtime next to
 * onnxruntime's binaries so the local speech/embedding models load on a laptop
 * that never installed the VC++ Redistributable. This is the same step the
 * Natively build runs; it is Windows-only and returns at once on macOS.
 *
 * Deliberately does NOT rebuild native addons from source or sign the app:
 * the binaries packed here are already built for this Electron ABI, and no
 * code-signing certificate is configured.
 */
const { bundleVcRuntimeForAfterPack } = require('../bundle-vc-runtime.cjs');

module.exports = async function afterPack(context) {
  await bundleVcRuntimeForAfterPack(context);
};
