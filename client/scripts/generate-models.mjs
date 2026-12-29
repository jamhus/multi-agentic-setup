// Generates one TypeScript type per DTO from the API's exported OpenAPI document.
// Usage: node scripts/generate-models.mjs <openapi.json> <output.d.ts>
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import ts from 'typescript';
import openapiTS, { astToString } from 'openapi-typescript';

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('Usage: node scripts/generate-models.mjs <openapi.json> <output.d.ts>');
  process.exit(1);
}

let document;
try {
  document = JSON.parse(await readFile(resolve(input), 'utf8'));
} catch (err) {
  console.error(`Cannot read OpenAPI document ${input}: ${err.message}. Build the API first.`);
  process.exit(1);
}

// Only records (objects with properties) and enums become exported types. Helper schemas the API
// generates for collections, dictionaries and primitives (e.g. IReadOnlyListOfX, DateOnly) are inlined.
const schemaMap = document.components?.schemas ?? {};
const isModel = (schema) => Boolean(schema.enum) || Boolean(schema.properties);
const refName = (ref) => ref.replace('#/components/schemas/', '');

const inline = (node, seen = new Set()) => {
  if (Array.isArray(node)) return node.map((item) => inline(item, seen));
  if (!node || typeof node !== 'object') return node;
  if (typeof node.$ref === 'string') {
    const name = refName(node.$ref);
    const target = schemaMap[name];
    if (target && !isModel(target) && !seen.has(name)) return inline(target, new Set(seen).add(name));
    return node;
  }
  return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, inline(value, seen)]));
};

const helperNames = Object.keys(schemaMap).filter((name) => !isModel(schemaMap[name]));
const inlined = inline(document);
for (const name of helperNames) delete inlined.components.schemas[name];

const ast = await openapiTS(inlined);

// openapi-typescript emits `export interface components { schemas: { Name: <type>; ... } }`.
const components = ast.find((n) => ts.isInterfaceDeclaration(n) && n.name.text === 'components');
const schemas = components?.members.find((m) => ts.isPropertySignature(m) && m.name.text === 'schemas');
const members = schemas?.type && ts.isTypeLiteralNode(schemas.type) ? [...schemas.type.members] : [];
if (members.length === 0) console.warn(`Warning: no DTO schemas found in ${input}.`);

// `components["schemas"]["Foo"]` -> `Foo`
const unwrapRefs = (text) => text.replace(/components\["schemas"\]\["([A-Za-z_$][\w$]*)"\]/g, '$1');

const declarations = members
  .filter(ts.isPropertySignature)
  .sort((a, b) => a.name.text.localeCompare(b.name.text))
  .map((member) => {
    const name = member.name.text;
    const body = unwrapRefs(astToString(member.type).trim());
    return ts.isTypeLiteralNode(member.type)
      ? `export interface ${name} ${body}`
      : `export type ${name} = ${body};`;
  });

const header = '/**\n * Auto-generated from the API\'s OpenAPI document by scripts/generate-models.mjs.\n * Do not make direct changes to the file.\n */\n';
const content = `${header}\n${declarations.length ? declarations.join('\n\n') : 'export {};'}\n`;

await mkdir(dirname(resolve(output)), { recursive: true });
await writeFile(resolve(output), content, 'utf8');
console.log(`Generated ${declarations.length} model type(s) -> ${output}`);
