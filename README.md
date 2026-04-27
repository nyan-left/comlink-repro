# comlink-repro

Minimal repro of comlink dropping in-flight worker replies when the proxy is GC'd mid-`await`.

## Run

Serve this directory however you like, then launch Chrome with `--expose-gc`:

```bash
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
  --js-flags="--expose-gc" \
  --user-data-dir=/tmp/comlink-repro
```

Open the page, open DevTools console.

## Expected

Calls 0..N all complete successfully:

```
call 0: got hello from worker
call 1: got hello from worker
...
```

## Actual

First call succeeds, second hangs forever. All subsequent calls also hang (port is closed):

```
call 0: got hello from worker
call 1: starting...
call 1: HANG — no reply after 10s
```
