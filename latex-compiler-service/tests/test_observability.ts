import { LatexCompiler } from '../src/core/compiler.ts';
import { register } from '../src/utils/metrics.ts';

const compiler = new LatexCompiler();

async function runTest() {
    console.log("👀 Running Observability Test...\n");

    // 1. Run a Success Job
    await compiler.compile(`\\documentclass{article}\\begin{document}Hello Metrics\\end{document}`);

    // 2. Run a Fail Job (Timeout)
    // Note: Using the fast failing loop from before for speed
    await compiler.compile(`\\documentclass{article}\\begin{document}\\newcount\\n\\n=0\\loop\\ifnum\\n=0\\repeat\\end{document}`);

    // 3. Dump Metrics
    console.log("\n📊 METRICS EXPORT:");
    console.log(await register.metrics());
}

runTest();