import fs from 'node:fs';
import {Config} from '@remotion/cli/config';

// Use a Chromium that is already on the machine when there is one; otherwise Remotion fetches its own.
const local = process.env.CHROMIUM_PATH ?? '/opt/pw-browsers/chromium';
if (fs.existsSync(local)) Config.setBrowserExecutable(local);
Config.setChromeMode('chrome-for-testing');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setConcurrency(4);
Config.setCodec('h264');
Config.setCrf(16);
Config.setOverwriteOutput(true);
