import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ServiceControl } from '../server/lib/service-control.mjs';

test('服务关闭状态在重新打开数据目录后保留，恢复时更新版本', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'silver-service-state-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const initial = await ServiceControl.open(dir);
  assert.equal(initial.isEnabled(), true);
  await initial.setEnabled(false, 0);
  const restarted = await ServiceControl.open(dir);
  assert.equal(restarted.isEnabled(), false);
  await assert.rejects(restarted.runPlayer(() => assert.fail('closed handler must not run')), { code: 'SERVICE_DISABLED' });
  await restarted.setEnabled(true, 1);
  assert.equal((await ServiceControl.open(dir)).current().revision, 2);
});

test('开关写入失败不改变运行状态，损坏的状态文件阻止启动', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'silver-service-failure-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const control = await ServiceControl.open(dir);
  const file = path.join(dir, 'service-state.json');
  await mkdir(file);
  await assert.rejects(control.setEnabled(false, 0));
  assert.deepEqual(control.current(), { enabled: true, revision: 0, updatedAt: 0 });
  await rm(file, { recursive: true });
  await control.setEnabled(false, 0);
  await writeFile(file, JSON.stringify({ enabled: 'false', revision: 1, updatedAt: 1 }));
  await assert.rejects(ServiceControl.open(dir), /Invalid service-state/);
});
