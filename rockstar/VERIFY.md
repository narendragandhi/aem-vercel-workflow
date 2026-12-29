# Local Author verification · 28 December 2026

AEM returned [model 1.1](http://localhost:4502/var/workflow/models/aemflow-rockstar.json) with the expected five steps, participant assignments and five transitions. Both runs used the dedicated [rehearsal payload](http://localhost:4502/content/aemflow-rockstar.json). The CLI completed the real participant work items through the AEM Inbox API. It selected each route by destination and read the instance after each action.

| Instance history | Observed route | Final state |
|---|---|---|
| [Direct approval](http://localhost:4502/var/workflow/instances/server0/2026-12-27_1/aemflow-rockstar_2/history.2.json) | Submit draft → Review copy → Approved | COMPLETED |
| [Revision](http://localhost:4502/var/workflow/instances/server0/2026-12-27_1/aemflow-rockstar_3/history.2.json) | Submit draft → Review copy → Revise copy → Final review → Approved | COMPLETED |

All four task completions returned HTTP 200. The stored histories recorded WorkflowCompleted at node1 and node4 respectively. Both instances had zero remaining work items. No demo task or running demo instance remained.

The first launch on version 1.0 returned HTTP 500. The local workflow engine recursed through the cycle in AdvanceUtil.findOrSplits. It created an instance despite the error. That instance was explicitly aborted before updating the dedicated demo model. Version 1.1 uses a separate final review participant instead of returning to the original node. It supports one revision round. The same local admin performed every action, so this verifies routing only. No page was activated or published.

The standalone demo and web app are simulations. Both exported the same JSON checked against the live model. The general-purpose editor and production integrations are outside this verification.
