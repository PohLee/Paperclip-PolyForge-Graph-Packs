import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { pack as adlc } from '../packs/adlc/index.mjs';
import { pack as marketing } from '../packs/marketing/index.mjs';
import { pack as creative } from '../packs/adlc-creative-team/index.mjs';
import { installedPacks, installedReleasePaths } from '../catalog.mjs';

test('pack payload digests match LF release values', () => {
  for (const [pack, expected] of [[adlc,'b16923efc37fb747ec0a85c254a464f1fcd0793130915f2d678c4c894ec12239'],[marketing,'826ef405bbe7bd11b7489b4c60ad78666ab3b89db3d501c60b591cfd45a26549'],[creative,'071fc41728155e95928847e7d614be72057c68dafc13943d8c83ec9f751651db']]) {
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
