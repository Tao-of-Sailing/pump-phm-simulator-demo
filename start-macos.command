#!/bin/bash
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:/Library/Frameworks/Python.framework/Versions/Current/bin:$PATH"
if command -v python3 >/dev/null 2>&1; then
  exec python3 launch.py "$@"
fi
printf 'Python 3 is required. Install Python 3, then run this launcher again.\n'
read -r -p "Press Enter to close."
exit 1
