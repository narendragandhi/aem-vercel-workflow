import { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  AlertCircle,
  Download,
  FileText,
  GitBranch,
  PencilLine,
  RotateCcw,
  ScanEye,
  Workflow,
} from 'lucide-react';
import {
  initial,
  model,
  replay,
  routes,
  scenarios,
  steps,
  type Action,
} from './model';
import './rehearsal.css';

const icons = [FileText, ScanEye, PencilLine, ScanEye, CheckCircle2];
const places = [
  [16, 32],
  [50, 32],
  [50, 78],
  [84, 78],
  [84, 32],
];
const lines = [
  'M 27 32 H 39',
  'M 61 32 H 73',
  'M 61 78 H 73',
  'M 84 69 V 41',
  'M 50 41 V 69',
];
const description = [
  'Campaign page',
  'Reviewer',
  'Author',
  'Reviewer',
  'End of workflow',
];

export default function Rehearsal() {
  const [edges, setEdges] = useState(initial);
  const [actions, setActions] = useState<Action[]>(['Submit']);
  const [tested, setTested] = useState<boolean[]>([false, false]);
  const [downloaded, setDownloaded] = useState(false);
  const result = replay(edges, actions);
  const here = result.path[result.path.length - 1];
  const checks = scenarios.map((s) => replay(edges, s));
  const broken = checks.some((c) => !c.complete);
  const ready = !broken && tested.every(Boolean);
  function reset() {
    setEdges(initial);
    setTested([false, false]);
    setActions(['Submit']);
    setDownloaded(false);
  }
  function move(action: Action) {
    const next = [...actions, action];
    const trace = replay(edges, next);
    if (trace.failed) return;
    setActions(next);
    if (trace.complete) {
      const index = next.includes('Request changes') ? 1 : 0;
      setTested(tested.map((done, i) => done || i === index));
    }
  }
  function download() {
    const data = JSON.stringify(model(edges), null, 2);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(
      new Blob([data], { type: 'application/json' }),
    );
    link.download = 'aemflow-rockstar.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    setDownloaded(true);
  }
  return (
    <main className="rehearsal">
      <header>
        <a href={window.location.protocol === 'file:' ? '#root' : '/'}>
          <Workflow size={25} /> AEMFlow
        </a>
        <span>Workflow rehearsal</span>
        <button onClick={reset}>
          <RotateCcw size={16} /> Reset demo
        </button>
      </header>
      <section className="studio">
        <div className="eyebrow">AEM ROCKSTAR &nbsp; / &nbsp; WORKFLOW LAB</div>
        <div className="titleline">
          <h1>Campaign approval</h1>
          <span>Local simulation</span>
        </div>
        <p>
          Can a reviewer send this draft back without losing the approval step?
        </p>
        <div className="workbench">
          <div className="map">
            <div className="maphead">
              <span>
                <GitBranch size={17} /> Workflow model
              </span>
              <span>
                {steps.length} steps · {edges.length} routes
              </span>
            </div>
            <div className="graph" aria-label="Approval workflow">
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {routes.map((edge, i) => (
                  <path
                    key={edge.from + '-' + edge.to}
                    d={lines[i]}
                    className={
                      !edges.includes(edge)
                        ? 'gap'
                        : result.path.some(
                              (id, k) =>
                                id === edge.from &&
                                result.path[k + 1] === edge.to,
                            )
                          ? 'used'
                          : ''
                    }
                  />
                ))}
              </svg>
              {steps.map((node, i) => {
                const Icon = icons[i];
                return (
                  <div
                    key={node.id}
                    className={
                      'station ' +
                      (here === node.id
                        ? 'active'
                        : result.path.includes(node.id)
                          ? 'visited'
                          : '')
                    }
                    style={{
                      left: places[i][0] + '%',
                      top: places[i][1] + '%',
                    }}
                  >
                    <Icon size={22} />
                    <strong>{node.title}</strong>
                    <small>{description[i]}</small>
                  </div>
                );
              })}
              <span className="send">→</span>
              <span className="approve">→</span>
              <span className="return">→</span>
              <span className="final-approval">↑ Approve</span>
              {broken ? (
                <button
                  className="gapfix"
                  onClick={() => setEdges([...routes])}
                >
                  + Add return route
                </button>
              ) : (
                <span className="reject">Request changes ↓</span>
              )}
            </div>
            <div className="trail" aria-live="polite">
              <b>Run history</b>
              {result.path.map((id, i) => (
                <span key={i}>
                  {i > 0 && <ArrowRight size={13} />}
                  {steps.find((n) => n.id === id)?.title}
                </span>
              ))}
            </div>
          </div>
          <aside>
            <div className="eyebrow">ROUTE CHECK</div>
            <div role="status" className={broken ? 'problem' : 'success'}>
              {broken ? <AlertCircle /> : <CheckCircle2 />}
              <div>
                <strong>
                  {broken ? 'Missing return route' : 'Both paths connected'}
                </strong>
                <p>
                  {broken
                    ? 'The reviewer can only approve. Connect Review copy to Revise copy.'
                    : 'A revised draft must pass through review again.'}
                </p>
              </div>
            </div>
            <div className="eyebrow">TRY BOTH PATHS</div>
            {['Direct approval', 'Revision and approval'].map((name, i) => (
              <div className="checkrow" key={name}>
                <span>{name}</span>
                <b>
                  {tested[i]
                    ? '✓ Passed'
                    : checks[i].complete
                      ? 'To run'
                      : 'Blocked'}
                </b>
              </div>
            ))}
            <div className="controls">
              {broken ? (
                <p>Use the orange control on the canvas to repair the model.</p>
              ) : result.complete ? (
                <>
                  <strong>
                    <Check size={18} /> Approved
                  </strong>
                  <button onClick={() => setActions(['Submit'])}>
                    Start another run <ArrowRight size={16} />
                  </button>
                </>
              ) : (
                <>
                  <strong>
                    {here === 'node2' ? 'Author revision' : 'Reviewer decision'}
                  </strong>
                  {edges
                    .filter((e) => e.from === here)
                    .map((e) => (
                      <button key={e.label} onClick={() => move(e.label)}>
                        {e.label}
                        <ArrowRight size={16} />
                      </button>
                    ))}
                </>
              )}
            </div>
            <button className="export" disabled={!ready} onClick={download}>
              <Download size={17} /> Export AEM model
            </button>
            <small>
              {downloaded
                ? 'JSON downloaded. No content was published.'
                : ready
                  ? 'Five steps and five transitions in AEM JSON.'
                  : 'Complete both runs to unlock the JSON download.'}
            </small>
          </aside>
        </div>
      </section>
    </main>
  );
}
