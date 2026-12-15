# json-flattener-20261215

Entry for make.fun "Fastest Nested JSON Flattener to Dotted CSV"
(`u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce`).

`main.ts` (plain JavaScript, Node 22, standard library only) reads the single
file in `MAKEFUN_INPUT_DIR` (fallback `/input`), parses the JSON array of
objects, flattens nested objects into `.`-joined column names (arrays stay
compact `JSON.stringify` text, `null` is an empty cell that still names its
column, `{}` names no column), sorts columns with JavaScript's default string
order, and writes CSV to `MAKEFUN_OUTPUT_DIR` (fallback `/output`): LF after
every line including the last, quoting only fields containing a comma, double
quote, LF or CR (inner quotes doubled).

Speed: one `JSON.parse`, one recursive walk that stores pre-escaped cells,
one scatter into per-row cell arrays, and a single joined write.

License: MIT (see LICENSE).
