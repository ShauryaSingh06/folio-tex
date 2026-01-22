import fetch from 'node-fetch'; // npm install node-fetch

async function test() {
  const res = await fetch('http://localhost:3000/compile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source: "\\documentclass{article}\\begin{document}Step 4 Complete!\\end{document}" })
  });

  const data: any = await res.json();
  console.log("Status:", res.status);
  console.log("Job ID:", data.job_id);
  console.log("PDF generated:", !!data.pdf);
}
test();