import { spawnSync } from 'node:child_process'

const [script, ...args] = process.argv.slice(2)

if (!script) {
  console.error('Usage: node scripts/run-powershell.mjs <script.ps1> [...args]')
  process.exit(2)
}

const executable = process.platform === 'win32' ? 'powershell.exe' : 'pwsh'
const result = spawnSync(
  executable,
  ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script, ...args],
  { stdio: 'inherit' },
)

if (result.error) {
  console.error(`Failed to start ${executable}: ${result.error.message}`)
  process.exit(1)
}

process.exit(result.status ?? 1)
