import { LatexCompiler } from '../src/core/compiler.ts';

const compiler = new LatexCompiler();

async function runLifecycleTests() {
  console.log("⚙️  Testing Lifecycle State Machine...\n");

  // TEST 1: SUCCESS CASE
  console.log("1️⃣  TEST: Valid LaTeX (Expect FINISHED)");
  const validCode = `\\documentclass{article}\\begin{document}Hello Lifecycle\\end{document}`;
  const res1 = await compiler.compile(validCode);
  console.log(`   Status: ${res1.status}`); // Should be 'finished'
  console.log(`   PDF Size: ${res1.pdf?.length} bytes`);
  console.log(`   Errors: ${res1.errors.length}`);

  if (res1.status !== 'finished') console.error("   ❌ FAILED Valid Test");
  else console.log("   ✅ PASSED");
  console.log("-".repeat(40));


  // TEST 2: SYNTAX ERROR (Expect FAILED)
  console.log("2️⃣  TEST: Syntax Error (Expect FAILED)");
  const invalidCode = `\\documentclass{article}\\begin{document} \\invalidcommand {Hello} \\end{document}`;
  const res2 = await compiler.compile(invalidCode);
  console.log(`   Status: ${res2.status}`); // Should be 'failed'
  console.log(`   PDF Exists: ${!!res2.pdf}`); // Should be false
  console.log(`   Error Type: ${res2.errors[0]?.type}`); // Should be 'syntax'

  if (res2.status !== 'failed' || res2.pdf !== null) console.error("   ❌ FAILED Syntax Test");
  else console.log("   ✅ PASSED");
  console.log("-".repeat(40));


  // TEST 3: TIMEOUT (Expect FAILED + TIMEOUT ERROR)
  console.log("3️⃣  TEST: Infinite Loop (Expect TIMEOUT)");
  const loopCode = `\\documentclass{article}\\begin{document}\\loop\\repeat\\end{document}`;
  const res3 = await compiler.compile(loopCode);
  console.log(`   Status: ${res3.status}`); // Should be 'failed'
  console.log(`   Error Type: ${res3.errors[0]?.type}`); // Should be 'timeout'
  console.log(`   Time: ${res3.compile_time_ms}ms`);

  if (res3.errors[0]?.type !== 'timeout') console.error("   ❌ FAILED Timeout Test");
  else console.log("   ✅ PASSED");
}

runLifecycleTests();