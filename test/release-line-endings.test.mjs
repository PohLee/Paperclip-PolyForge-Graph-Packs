import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { pack as adlc } from '../packs/adlc/index.mjs';
import { pack as marketing } from '../packs/marketing/index.mjs';
import { pack as creative } from '../packs/adlc-creative-team/index.mjs';
import { installedPacks, installedReleasePaths } from '../catalog.mjs';

test('pack payload digests match LF release values', () => {
  for (const [pack, expected] of [[adlc,'a9dce7876eff700b5dcb3b157eded8bed7fb00a9231c75ce4a149ed86ccc11be'],[marketing,'1c070d0121ad1afaf269488126698b1a27a6cea970c47feeb2f248c9d1270c2b'],[creative,'7a2e9079fdb05fd7ef8a0b4e9e78620698f2c5e6b22822b109ca2051074b8525']]) {
    const { release, ...payload } = pack;
    assert.equal(createHash('sha256').update(JSON.stringify(payload)).digest('hex'), expected);
  }
});

test('the catalog keeps the previous discovery release immutable alongside the citation contract', () => {
  assert.deepEqual(installedReleasePaths.filter(([id, version]) => id === 'adlc' && ['0.3.9', '0.3.10'].includes(version)),
    [['adlc', '0.3.9'], ['adlc', '0.3.10']]);
  const discovery = adlc.graphs.find(graph => graph.id === 'product-discovery');
  assert.equal(discovery.version, '0.2.2');
  assert.equal(discovery.compatibility.requiredCapabilities['review-source-refs'], '^1.0.0');
  assert.equal(discovery.nodes.find(node => node.id === 'synthesize-discovery').review.requiredSourceRefs.reportKind, 'discovery_brief');
});

const historicalDiscovery = installedPacks.find(item => item.id === 'adlc' && item.version === '0.3.9');
test('the installed adlc@0.3.9 release keeps discovery without the citation contract', {
  skip: historicalDiscovery ? false : 'dist/adlc/0.3.9 is not installed; build it to check the historical release'
}, () => {
  assert.equal(historicalDiscovery.release.digest, 'sha256:ae427d571c77112541a03f728223a1fae0178108490b71f5e7e02dab00bd7630');
  const discovery = historicalDiscovery.graphs.find(graph => graph.id === 'product-discovery');
  assert.equal(discovery.version, '0.2.1');
  assert.equal(discovery.nodes.find(node => node.id === 'synthesize-discovery').review.requiredSourceRefs, undefined);
});
