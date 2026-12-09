export async function load(url, context, nextLoad) {
  if (url.endsWith('.sql')) {
    const {readFileSync} = await import('node:fs');
    const {fileURLToPath} = await import('node:url');
    return {
      format: 'module',
      source: `export default ${JSON.stringify(readFileSync(fileURLToPath(url), 'utf8'))};\n`,
      shortCircuit: true
    };
  }
  return nextLoad(url, context);
}
