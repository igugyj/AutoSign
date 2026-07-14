import { registerModule } from './core/registry'
import { touchgalModule } from './sites/touchgal/index'
import { a3asmrModule } from './sites/a3asmr/index'
import { run } from './core/runner'
import './utils/settings-ui'
import { log } from './utils/log'

log(`[AutoSign] Starting up`)

registerModule(touchgalModule)
registerModule(a3asmrModule)

if (document.readyState === 'loading') {
  log(`[AutoSign] Waiting for DOMContentLoaded`)
  document.addEventListener('DOMContentLoaded', run)
} else {
  run()
}
