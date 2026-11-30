import { Workbook } from '@oai/artifact-tool';
const workbook = Workbook.create();
console.log(workbook.help('csv', {search:'csv|CSV', include:'index,examples,notes', maxChars:3500}).ndjson);
