import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { runInNewContext } from 'node:vm';
import { createHash } from 'node:crypto';
import { AccountStore } from '../server/lib/account-store.mjs';
import { LeaderboardStore } from '../server/lib/leaderboard-store.mjs';
import { PresenceStore } from '../server/lib/presence-store.mjs';

test('心跳按最后一次刷新顺序过期，重复标签不会增加人数', () => {
  const presence = new PresenceStore(45);
  assert.equal(presence.heartbeat('fixture-user-01', 0), 1);
  assert.equal(presence.heartbeat('fixture-user-02', 20), 2);
  assert.equal(presence.heartbeat('fixture-user-01', 40), 2);
  assert.equal(presence.count(65), 1);
  assert.equal(presence.count(85), 0);
});

test('排行榜事务导入一次，保留历史最高值、匿名同分顺序及九十天边界', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'silver-board-'));
  const accounts = new AccountStore(dir);
  t.after(async () => { accounts.close(); await rm(dir, { recursive:true, force:true }); });
  const file = path.join(dir, 'leaderboard.json');
  const users = Array.from({length:32}, (_, i) => ({
    username: 'p' + String(i).padStart(2,'0') + String.fromCharCode(97+i%26),
    opened:1000, spent:60000000, epic:2, updatedAt:1
  }));
  await writeFile(file, JSON.stringify({ players:Object.fromEntries(users.map(u=>[u.username,u])) }));
  let board = await LeaderboardStore.open(accounts.database, dir);
  const initial = board.rankings(1);
  assert.equal(initial.players,32);
  assert.deepEqual(initial.shipped.map(x=>x.username),users.map(u=>'p***'+u.username.at(-1)).sort((a,b)=>a.localeCompare(b)).slice(0,20));
  const top = board.submit({...users[0],opened:900,epic:3,spent:1},2);
  assert.equal(top.shipped[0].opened,1000);
  assert.equal(top.rate[0].epic,3);
  await writeFile(file,'{}');
  board = await LeaderboardStore.open(accounts.database, dir);
  assert.equal(board.rankings(1+90*86400000).players,32);
  assert.equal(board.rankings(2+90*86400000).players,1);
  assert.equal(board.rankings(3+90*86400000).players,0);
});

test('所有奖池条目和赛季专属图均可解析到内容指纹正确的缩略图', async () => {
  const window = {};
  const root = new URL('../public/', import.meta.url);
  for (const file of ['reward-media-verified.js','reward-thumbnails.js','reward-art.js']) {
    runInNewContext(await readFile(new URL(file,root),'utf8'), {window});
  }
  for (const entry of Object.values(window.VERIFIED_REWARD_MEDIA.entries)) {
    for (const variant of [entry,...Object.values(entry.boxAssets || {})]) {
      assert.match(window.rewardThumbnail({image:variant.assetPath+'?v=legacy'}),/^thumbnails\//);
    }
  }
  for (const file of new Set(Object.values(window.REWARD_THUMBNAILS))) {
    const bytes = await readFile(new URL('assets/thumbnails/'+file,root));
    assert.equal(file,createHash('sha256').update(bytes).digest('hex').slice(0,24)+'.webp');
  }
  const wager = {wagerIcon:'official-wagers/wager_kills.svg'};
  assert.ok(window.rewardThumbnail({...wager,wagerCount:5}));
  assert.notEqual(window.rewardThumbnail({...wager,wagerCount:5}),window.rewardThumbnail({...wager,wagerCount:10}));
});

