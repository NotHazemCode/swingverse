// Every person's look at once, for the worker that cuts their figures
// (player/cut-worker.js): a worker is built as one file. The page itself
// fetches each only when chosen (index.js).
import { look as banana } from './banana.js'
import { look as tam } from './tam.js'
import { look as nia } from './nia.js'
import { look as kai } from './kai.js'

// Peely plays in Rook's slot: the id stays 'rook' everywhere it is
// stored or sent, the banana is what is cut and drawn for it.
export const looks = {rook:banana, tam, nia, kai}
