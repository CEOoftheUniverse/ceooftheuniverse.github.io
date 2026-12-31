# For this test build only: a few lines of Fud AI need parts of iOS 27, which GitHub's Xcode does not have. They read photos on the phone itself; the first minute does not use them.
import re, sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
s, n = re.subn(r'Attachment\([^\n]*\)\n\s*\.label\("image-\\\(index\)"\)', lambda m: '"photo"', s)
open(p, 'w', encoding='utf-8').write(s)
print('places left out for the test:', n)
