#!/usr/bin/env bash
# Rename placeholder __id__ folders to [id] (filesystem forbids [] in some tooling)
set -e
mv app/host/__id__ "app/host/[id]"
mv "app/j/__id__" "app/j/[id]"
echo "Done. Now run: npm install && npm run dev"
