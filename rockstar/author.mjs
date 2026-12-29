// Local Author only. Write operations require explicit flags and an exact demo model.
import { readFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';

const base = 'http://localhost:4502';
const expected = JSON.parse(
  await readFile(new URL('./approval.json', import.meta.url), 'utf8'),
);
const [file, mode = '--check'] = process.argv.slice(2);
const payload = '/content/aemflow-rockstar';
const collection = '/var/workflow/models';
const id = collection + '/aemflow-rockstar';
const user = process.env.AEM_USER;
const password = process.env.AEM_PASSWORD;

async function request(path, fields) {
  const url = new URL(path, base);
  if (url.origin !== base) throw Error('Expected a local Author path');
  const headers = {
    authorization:
      'Basic ' + Buffer.from(user + ':' + password).toString('base64'),
  };
  if (fields) {
    const csrf = await request('/libs/granite/csrf/token.json');
    if (!csrf.ok) throw Error('Unable to obtain CSRF token');
    const { token } = await csrf.json();
    if (!token) throw Error('Missing CSRF token');
    headers['CSRF-Token'] = token;
    headers.referer = base + '/';
  }
  return fetch(url, {
    method: fields ? 'POST' : 'GET',
    headers,
    redirect: 'manual',
    signal: AbortSignal.timeout(10000),
    body: fields ? new URLSearchParams(fields) : undefined,
  });
}
async function get(path) {
  const res = await request(path + '.json');
  if (res.status === 404) return null;
  if (!res.ok) throw Error('GET ' + path + ' returned ' + res.status);
  return res.json();
}
async function post(path, fields) {
  const res = await request(path, fields);
  if (![200, 201, 202].includes(res.status))
    throw Error('POST ' + path + ' returned ' + res.status);
  return res.headers.get('location');
}
function sameModel(m) {
  const nodes = (x) =>
    x.nodes
      .map((n) => [
        n.id,
        n.title,
        n.type,
        n.metaData?.PARTICIPANT,
        n.metaData?.DO_NOTIFY,
      ])
      .sort();
  const routes = (x) =>
    x.transitions
      .map((t) => [t.from, t.to, t.rule || '', t.metaData?.label])
      .sort();
  return (
    m?.id === id &&
    m.title === expected.title &&
    isDeepStrictEqual(nodes(m), nodes(expected)) &&
    isDeepStrictEqual(routes(m), routes(expected))
  );
}
async function complete(path, sequence) {
  if (
    !/^\/var\/workflow\/instances\/[\w-]+\/[\w-]+\/aemflow-rockstar(?:_\d+)?$/.test(
      path,
    )
  )
    throw Error('Expected the dedicated demo instance path');
  const read = async () => {
    const run = await get(path);
    if (
      run?.id !== path ||
      run.model !== id ||
      run.payload !== payload ||
      run.initiator !== user
    )
      throw Error('Instance does not match this demo and user.');
    return run;
  };
  let run = await read();
  const trace = [];
  for (const [source, target] of sequence) {
    const step = run.workItems?.[0];
    if (
      run.state !== 'RUNNING' ||
      run.workItems.length !== 1 ||
      step.node !== source ||
      !step.id.startsWith(path + '/workItems/')
    )
      throw Error('Expected one active demo step at ' + source);
    const item = await get(step.id);
    if (
      item?.instance !== path ||
      item.id !== step.id ||
      item.node !== source ||
      item.model !== id ||
      item.payload !== payload
    )
      throw Error('Unexpected work item.');
    const choices = item.routes.filter(
      (r) => r.destinations.length === 1 && r.destinations[0].id === target,
    );
    if (choices.length !== 1)
      throw Error('Missing or ambiguous route to ' + target);
    const response = await request('/bin/workflow/inbox', {
      item: step.id,
      route: choices[0].id,
    });
    console.log(source, '→', target, choices[0].name, 'HTTP', response.status);
    for (let i = 0; i < 15; i++) {
      await delay(250);
      run = await read();
      if (run.state !== 'RUNNING' || run.workItems?.[0]?.node === target) break;
    }
    if (
      target === 'node3'
        ? run.state !== 'COMPLETED'
        : run.state !== 'RUNNING' || run.workItems?.[0]?.node !== target
    )
      throw Error('Transition unconfirmed. Inspect instance before retrying.');
    trace.push({ source, target, route: choices[0].name });
  }
  console.log(JSON.stringify({ instance: path, state: run.state, trace }));
}
async function main() {
  if (
    !file ||
    !['--check', '--install', '--run', '--direct', '--revision'].includes(mode)
  )
    throw Error(
      'Usage: node author.mjs model.json [--check|--install|--run|--direct INSTANCE|--revision INSTANCE]',
    );
  const model = JSON.parse(await readFile(file, 'utf8'));
  if (model.id !== id || !isDeepStrictEqual(model, expected))
    throw Error('Unexpected model. Export the repaired approval rehearsal.');
  if (!user || !password)
    throw Error('Set AEM_USER and AEM_PASSWORD in the shell.');
  const control = await get(collection + '/request_for_activation');
  if (!control?.nodes?.length || !control.transitions?.length)
    throw Error('Cannot read Author reference model');
  console.log(
    'Read local Author reference model:',
    control.nodes.length,
    'steps,',
    control.transitions.length,
    'routes',
  );
  let stored = await get(id);
  let page = await get(payload);
  if (stored && !sameModel(stored))
    throw Error('Existing workflow differs. Refusing to overwrite or run it.');
  if (page && page.aemflowDemo !== 'approval-v1')
    throw Error('Payload path in use.');
  console.log(
    'Model:',
    stored ? 'matched' : 'absent',
    '| Demo payload:',
    page ? 'present' : 'absent',
  );
  if (mode === '--check') return;
  if (mode === '--install') {
    if (!stored) {
      await post(collection, { type: 'JSON', model: JSON.stringify(model) });
      stored = await get(id);
      if (!sameModel(stored))
        throw Error('Model readback did not match. No workflow started.');
    }
    if (!page) {
      await post(payload, {
        'jcr:primaryType': 'nt:unstructured',
        'jcr:title': 'AEMFlow campaign rehearsal',
        aemflowDemo: 'approval-v1',
      });
      page = await get(payload);
    }
    if (page?.aemflowDemo !== 'approval-v1')
      throw Error('Demo payload not verified');
    console.log(
      'Verified five steps and five routes on Author. No workflow started.',
    );
    return;
  }
  if (!stored || !page) throw Error('Run --install first.');
  if (mode === '--direct')
    return complete(process.argv[4], [['node1', 'node3']]);
  if (mode === '--revision')
    return complete(process.argv[4], [
      ['node1', 'node2'],
      ['node2', 'node4'],
      ['node4', 'node3'],
    ]);
  const location = await post('/etc/workflow/instances', {
    model: id,
    payloadType: 'JCR_PATH',
    payload,
  });
  if (!location)
    throw Error('No instance URL returned. Check AEM Inbox before retrying.');
  console.log('Instance:', location);
  const uri = new URL(location, base);
  if (
    uri.origin !== base ||
    !/^\/(var|etc)\/workflow\/instances\//.test(uri.pathname)
  )
    throw Error('Unexpected instance URL');
  for (let i = 0; i < 10; i++) {
    await delay(500);
    const instance = await get(uri.pathname.replace(/\.json$/, ''));
    if (instance?.state === 'RUNNING') {
      console.log(
        'RUNNING. Complete the review manually in ' + base + '/aem/inbox',
      );
      return;
    }
  }
  throw Error('Instance start unconfirmed. Check Inbox before retrying.');
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
