export const steps = [
  { id: 'node0', title: 'Submit draft', type: 'START' },
  { id: 'node1', title: 'Review copy', type: 'PARTICIPANT' },
  { id: 'node2', title: 'Revise copy', type: 'PARTICIPANT' },
  { id: 'node4', title: 'Final review', type: 'PARTICIPANT' },
  { id: 'node3', title: 'Approved', type: 'END' },
] as const;

export const routes = [
  { from: 'node0', to: 'node1', label: 'Submit' },
  { from: 'node1', to: 'node3', label: 'Approve' },
  { from: 'node2', to: 'node4', label: 'Resubmit' },
  { from: 'node4', to: 'node3', label: 'Approve' },
  { from: 'node1', to: 'node2', label: 'Request changes' },
] as const;
export type Route = (typeof routes)[number];
export type Action = Route['label'];
export const initial = routes.slice(0, 4);
export const scenarios: Action[][] = [
  ['Submit', 'Approve'],
  ['Submit', 'Request changes', 'Resubmit', 'Approve'],
];

export function replay(edges: readonly Route[], actions: Action[]) {
  const path: string[] = ['node0'];
  for (const action of actions) {
    const matches = edges.filter(
      (e) => e.from === path[path.length - 1] && e.label === action,
    );
    if (matches.length !== 1) return { path, failed: action, complete: false };
    path.push(matches[0].to);
  }
  return { path, failed: null, complete: path[path.length - 1] === 'node3' };
}

export function model(edges: readonly Route[]) {
  if (
    edges.length !== routes.length ||
    scenarios.some((s) => !replay(edges, s).complete)
  ) {
    throw new Error('Both approval paths must reach the end.');
  }
  return {
    id: '/var/workflow/models/aemflow-rockstar',
    title: 'AEMFlow Rockstar',
    description: 'Local approval rehearsal. No activation or replication.',
    metaData: {},
    variables: [],
    nodes: steps.map((step) => ({
      ...step,
      metaData:
        step.type === 'PARTICIPANT'
          ? { PARTICIPANT: 'admin', DO_NOTIFY: 'false' }
          : {},
    })),
    transitions: edges.map(({ from, to, label }) => ({
      from,
      to,
      rule: '',
      metaData: { label },
    })),
  };
}
