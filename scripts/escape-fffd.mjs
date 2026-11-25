// Algunas librerías (marked) incluyen el carácter U+FFFD literal; lo escapamos como �
// para que el index.html autocontenido sea UTF-8 limpio al publicarlo.
import fs from 'node:fs'
const f = 'dist-single/index.html'
fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replaceAll('�', '\\uFFFD'))
