#!/usr/bin/env python3
"""Put tools/enemy_special.js + tools/enemy_rest.js back into index.html (between their first line and the ER_END mark)."""
h = open('index.html', encoding='utf-8', newline='').read()
a = h.index('// ================================================================ v1.324 THE OTHER MOVES OF THE ENEMIES GOJO')
b = h.index('// ER_END\n', a) + len('// ER_END\n')
new = open('tools/enemy_special.js', encoding='utf-8').read().rstrip('\n') + '\n\n' + open('tools/enemy_rest.js', encoding='utf-8').read().rstrip('\n') + '\n'
assert new.endswith('// ER_END\n'), 'tools/enemy_rest.js must end with // ER_END'
open('index.html', 'w', encoding='utf-8', newline='').write(h[:a] + new + h[b:])
