# PolyForge Graph Packs

ADLC and Creative Team use versioned artifacts to carry work from one Graph node to the next.

## Language

**Current candidate**

For a given artifact identity and kind, the last revision recorded in the producing node's latest attempt is the current candidate only when the node's artifact record and the saved output identify that same revision. If those records disagree, the artifact has no current candidate.

**Persisted verification evidence**

The QA findings, check references and results recorded for a specific **current candidate**, PR head and verification scope. Their completeness is judged against the Graph version pinned to the run at submission, self-review revision and recovery.
