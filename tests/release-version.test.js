import test from 'node:test';import assert from 'node:assert/strict';import {releaseIsNewer} from '../src/release-version.js';
const release=n=>({release_version:'5.1.1',release_url:'https://github.com/example/app/releases/download/v5.1.1-build'+n+'/app.apk'});
test('older public APK never offered as an upgrade to new build',()=>assert.equal(releaseIsNewer(release(98),'5.1.0-147-abc'),false));
test('newer actual build is offered',()=>assert.equal(releaseIsNewer(release(148),'5.1.0-147-abc'),true));
test('equal build not offered',()=>assert.equal(releaseIsNewer(release(147),'5.1.0-147-abc'),false));
test('fallback semver comparison',()=>assert.equal(releaseIsNewer({release_version:'5.2.0'},'5.1.0-147-abc'),true));