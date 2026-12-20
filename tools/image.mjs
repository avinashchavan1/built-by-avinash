// Resolve from the Launch Kit package to share its native image dependency.
import {createRequire} from 'node:module'
const require=createRequire(new URL('../launch-kit/package.json',import.meta.url))
export default require('sharp')
