export {createLocalNativeApi as createLocalOffertoryApi, createLocalNativeApi, listenLocalOffertoryApi} from '../shared/dev-api.mjs';

import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {listenLocalOffertoryApi} from '../shared/dev-api.mjs';

function startedFromCli() {
  if (!process.argv[1]) return false;
  try {
    return fileURLToPath(import.meta.url) === resolve(process.argv[1]);
  } catch {
    return false;
  }
}

if (startedFromCli()) {
  listenLocalOffertoryApi();
}
