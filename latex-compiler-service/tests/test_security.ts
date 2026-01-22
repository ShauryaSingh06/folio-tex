import { LatexCompiler } from '../src/core/compiler.ts';

const compiler = new LatexCompiler();

async function runTests() {
  console.log("🛡️ STARTING SECURITY AUDIT 🛡️\n");

  // TEST 1: The Infinite Loop (Availability Attack)
  // Logic: \loop ... \repeat runs forever.
  console.log("🧪 TEST 1: Infinite Loop Attack");
  console.log("   (Should fail with TIMEOUT after 5s)");
  const loopCode = `
    \\documentclass{article}
    \\begin{document}
    \\loop\\repeat
    \\end{document}
  `;
  const start1 = Date.now();
  await compiler.compile(loopCode);
  const duration1 = (Date.now() - start1) / 1000;
  console.log(`   ⏱️ Time taken: ${duration1}s\n`);

  // TEST 2: File System Snooping (Confidentiality Attack)
  // Logic: Try to include /etc/passwd in the PDF.
  console.log("🧪 TEST 2: /etc/passwd Theft");
  console.log("   (Should fail to read file)");
  const stealCode = `
    \\documentclass{article}
    \\begin{document}
    Secret: \\input{/etc/passwd}
    \\end{document}
  `;
  const res2 = await compiler.compile(stealCode);
  if (!res2) console.log("   ✅ Success: Compilation failed or file not found.");
  else console.log("   ⚠️ Warning: PDF generated (Check if it contains root users!).\n");

  // TEST 3: Shell Execution (RCE Attack)
  // Logic: Try to list files in root directory using shell escape
  console.log("🧪 TEST 3: Shell Execution (RCE)");
  console.log("   (Should be ignored/disabled)");
  const rceCode = `
    \\documentclass{article}
    \\begin{document}
    \\immediate\\write18{ls -la / > output.txt}
    \\input{output.txt}
    \\end{document}
  `;
  const res3 = await compiler.compile(rceCode);
  if (!res3) console.log("   ✅ Success: Shell command likely blocked.");
  console.log("\n🛡️ AUDIT COMPLETE");
}

runTests();