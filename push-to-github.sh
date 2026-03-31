#!/bin/bash
git remote add origin https://${GITHUB_PUSH_TOKEN}@github.com/dpgarrick38/jobjot.git
git push -u origin main
echo "Done! Check https://github.com/dpgarrick38/jobjot"
