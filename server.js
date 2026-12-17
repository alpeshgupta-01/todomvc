import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import favicon from 'serve-favicon';

const require = createRequire(import.meta.url);
const learnJson = require('./learn.json');
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

app.use(express.static(__dirname));
app.use(favicon(path.join(__dirname, 'site-assets/favicon.ico')));

Object.defineProperty(app, 'learnJson', {
	set: function (backend) {
		learnJson.backend = backend;
		fs.writeFile(require.resolve('./learn.json'), JSON.stringify(learnJson, null, 2), function (err) {
			if (err) {
				throw err;
			}
		});
	}
});

export default app;
export { learnJson };
