#!/bin/bash
git remote remove origin 2>/dev/null || true
git remote add origin https://dpgarrick38:${GITHUB_PUSH_TOKEN}@github.com/dpgarrick38/jobjot.git
GIT_ASKPASS=echo git push -u origin main
echo "Done! Check https://github.com/dpgarrick38/jobjot"
