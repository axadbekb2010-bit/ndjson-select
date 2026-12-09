# ndjson-select

Filter newline-delimited JSON records by nested field equality and project selected fields.

Extract records from application log exports without installing a database.

## Run

Requires Node.js 22 or newer. No dependencies, installation, account, or network access required.

```sh
node cli.mjs example.json
# Or pipe a JSON request to stdin:
node cli.mjs < example.json
node --test
```

## Input

text contains NDJSON; optional where is {path: [key, ...], equals: value}; optional select maps output names to path arrays.

```json
{
  "text": "{\"user\":{\"id\":1},\"ok\":true}\n{\"ok\":false}\n",
  "where": {
    "path": [
      "ok"
    ],
    "equals": true
  },
  "select": {
    "id": [
      "user",
      "id"
    ]
  }
}
```

## Output

```json
[
  {
    "id": 1
  }
]
```

An array of matching records or projected objects. Missing projected fields become null.

## Library

```js
import { run } from './index.mjs';
const result = await run({"text":"{\"user\":{\"id\":1},\"ok\":true}\n{\"ok\":false}\n","where":{"path":["ok"],"equals":true},"select":{"id":["user","id"]}});
```

The CLI accepts a UTF-8 JSON file path as its only argument, or reads JSON from standard input. It writes JSON to stdout. Invalid input produces an error on stderr and exit code 1. It does not modify input files.

## Scope and limits

Blank lines are skipped. Invalid records fail with a line number. Equality compares JSON structures by serialized form; object key order matters for object-valued filters.

Version 0.1.0 is an initial implementation. Review results before using them in a production workflow.

## Development

Run `node --test` after changes. Tests cover examples, edge cases, invalid input, and the CLI protocol. Contributions should include a reproducible example and a regression test.

## License

MIT. See [LICENSE](LICENSE).
