import {
  initial,
  model,
  replay,
  routes,
  scenarios,
} from '../../src/rockstar/model';

describe('Campaign approval', () => {
  test('a passing happy path cannot hide the missing return route', () => {
    expect(replay(initial, scenarios[0]).complete).toBe(true);
    expect(replay(initial, scenarios[1]).failed).toBe('Request changes');
    expect(() => model(initial)).toThrow();
  });
  test('changes must return to the reviewer before completion', () => {
    expect(replay(routes, scenarios[1]).path).toEqual([
      'node0',
      'node1',
      'node2',
      'node4',
      'node3',
    ]);
    expect(
      replay(routes, ['Submit', 'Request changes', 'Approve']).failed,
    ).toBe('Approve');
  });
  test('ambiguous decisions cannot be exported', () => {
    expect(() => model([...initial, routes[1]])).toThrow();
  });
  test('export preserves both decisions and the return edge', () => {
    const output = JSON.parse(JSON.stringify(model(routes)));
    expect(output.transitions).toEqual(
      routes.map(({ from, to, label }) => ({
        from,
        to,
        rule: '',
        metaData: { label },
      })),
    );
    expect(output.nodes.map((n: { type: string }) => n.type)).toEqual([
      'START',
      'PARTICIPANT',
      'PARTICIPANT',
      'PARTICIPANT',
      'END',
    ]);
  });
});
