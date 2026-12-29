# What happens when the reviewer says no?

**AEMFlow · A three-minute AEM Rockstar rehearsal**

Open [rehearsal.html](rehearsal.html) directly in Chrome. No service, network, login or installation is required. Reset demo restores the missing connection and clears both test results.

## Submission pitch

Your campaign approval workflow passed QA. Someone clicked Approve and the page reached the end. Then a reviewer spotted a pricing error. Where does the draft go now?

AEMFlow exposes a missing route on a visual map. In front of the audience, I connect the reviewer to the author, follow the corrected draft back through review and show that a revised draft must reach a separate final review step. The audience sees both run histories before the model download unlocks. The takeaway is a repeatable test for any approval workflow. Trace the return trip as carefully as the happy path.

## Stage directions

| Time | Action | What to say |
|---|---|---|
| 0:00–0:25 | Point to the arrow from Review copy to Approved. | “Our launch page says $19 instead of $190. Who can send it back?” |
| 0:25–0:50 | Point to the dashed line and the blocked revision test. | “We have an author step. There is no way to reach it. Counting boxes would miss this.” |
| 0:50–1:10 | Click **+ Add return route**. | “Now the reviewer has a choice. A connection alone still doesn't tell me whether the whole trip works.” |
| 1:10–1:30 | Click **Approve**. Show the disabled export. | “We just passed our old test. Would you ship it?” |
| 1:30–2:15 | Click **Start another run**, **Request changes**, then pause. Click **Resubmit**. | “As the author, I can resubmit. I can't skip review. Watch where the highlight goes.” |
| 2:15–2:40 | Click **Approve** and follow the history at the bottom. | “One review on the direct path. Two reviews when the copy changes.” |
| 2:40–3:00 | Click **Export AEM model**. Show the five transitions in the download. | “Take this test back to your team. When someone says no, can the draft get fixed and find its way back?” |

## Scope and live verification

This rehearsal uses a fixed five-step model. The browser simulates decisions and never calls Author. The separate general-purpose editor still exports an XML step preview. The JSON demo assigns all three participant steps to the local admin account for one-person rehearsal. The labels represent logical roles, without enforcing separate identities. No process step publishes a page.

The web and offline downloads match [approval.json](approval.json). The [verification record](VERIFY.md) covers two completed runs on local Author. A separate final review step avoids a cyclic transition and supports one revision round.

From the AEMFlow repository root, provide AEM_USER and AEM_PASSWORD through the shell environment. Use Node 22 or later. The [Author helper](author.mjs) targets only localhost port 4502 and accepts only the supplied model. Replace the reference file with the downloaded JSON to check the browser output.

```sh
node rockstar/author.mjs rockstar/approval.json --check
```

For an authorized local test, `--install` requests model creation at `/var/workflow/models/aemflow-rockstar` and creates an isolated payload at `/content/aemflow-rockstar`. It checks the stored nodes and transitions before proceeding. The separate `--run` flag starts one instance. Use the printed instance path with the following commands in separate runs. Each command completes real Inbox tasks for the local demo. Replace INSTANCE with the full path returned by the immediately preceding start.

```sh
node rockstar/author.mjs rockstar/approval.json --run
node rockstar/author.mjs rockstar/approval.json --direct INSTANCE
node rockstar/author.mjs rockstar/approval.json --run
node rockstar/author.mjs rockstar/approval.json --revision INSTANCE
```

Alternatively, complete the tasks manually in AEM Inbox. AEM names the routes after their destinations. Choose Approved for the direct case or Revise copy → Final review → Approved for the revision case. Verify both completed instance histories. If the server rejects a call, returns a different model ID or omits a route, record the response and inspect the instance before retrying. The helper never deletes resources.

## Developer checks

From ui.frontend, run `npm ci`, `npm run type-check`, `npm test -- --runInBand`, `npm run build` and `npm run test:rockstar`. The last command rebuilds the offline file and tests the web and file versions in local Chrome. Run `npm run build:rockstar` to regenerate only the offline copy. For development, run `npm run dev` and open /rockstar at the printed origin.
