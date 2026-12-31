# For this test build only: a few lines of Fud AI need parts of iOS 27, which GitHub's Xcode does not have. The first minute does not use them.
import re, sys
root = sys.argv[1].rstrip('/') + '/'
total = 0
for f in ('Services/OnDeviceFoodService.swift', 'Services/ChatService.swift', 'Views/FoodEditorViews.swift'):
    s = open(root + f, encoding='utf-8').read()
    s, a = re.subn(r'(?m)^(\s*)Attachment\([^\n]*\)[ \t]*(\n\s*\.label\([^\n]*\))?', r'\1"photo"', s)
    s, b = re.subn(r'if #available\(iOS 27\.0, \*\) \{ visibilityPriority\(\.high\) \} else \{ self \}', 'self', s)
    open(root + f, 'w', encoding='utf-8').write(s)
    total += a + b
print('places left out for the test:', total)
