import test from 'node:test';import assert from 'node:assert/strict';import {releaseIsNewer} from '../src/release-version.js';
const release=n=>({release_version:'5.1.1',release_url:'https://github.com/example/app/releases/download/v5.1.1-build'+n+'/app.apk'});
test('older public APK never offered as an upgrade to new build',()=>assert.equal(releaseIsNewer(release(98),'5.1.0-147-abc'),false));
test('newer actual build is offered',()=>assert.equal(releaseIsNewer(release(148),'5.1.0-147-abc'),true));
test('equal build not offered',()=>assert.equal(releaseIsNewer(release(147),'5.1.0-147-abc'),false));
test('fallback semver comparison',()=>assert.equal(releaseIsNewer({release_version:'5.2.0'},'5.1.0-147-abc'),true));
import {officialApkUrl} from '../src/release-version.js';
test('Only official APK links with matching build numbers are accepted',()=>{
 const base='https://github.com/gauravdubey1411-ship-it/rep-culture-fitness-fixed/releases/download/';
 assert.equal(officialApkUrl(base+'v5.1.0-build233/REP-CULTURE-5.1.0-233.apk'),base+'v5.1.0-build233/REP-CULTURE-5.1.0-233.apk');
 assert.equal(officialApkUrl(base+'v5.1.0-liquid-glass-preview-227/REP-CULTURE-5.1.0-227.apk'),base+'v5.1.0-liquid-glass-preview-227/REP-CULTURE-5.1.0-227.apk');
 assert.equal(officialApkUrl(base+'v5.1.0-build233/REP-CULTURE-5.1.0-227.apk'),null);
 assert.equal(officialApkUrl('https://example.com/app.apk'),null);
});

test('new version APK URL requires matching tag and filename versions',()=>{const base='https://github.com/gauravdubey1411-ship-it/rep-culture-fitness-fixed/releases/download/';assert.equal(officialApkUrl(base+'v5.1.2-build312/REP-CULTURE-5.1.2-312.apk'),base+'v5.1.2-build312/REP-CULTURE-5.1.2-312.apk');assert.equal(officialApkUrl(base+'v5.1.2-build312/REP-CULTURE-5.1.0-312.apk'),null)});
