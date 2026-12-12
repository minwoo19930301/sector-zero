#!/bin/sh
# Run after committing the release on main, logged in to gh as the repository owner.
set -eu
cd "$(dirname "$0")/.."
test "$(git branch --show-current)" = main
test -z "$(git status --porcelain --untracked-files=normal)"
test "$(gh api user --jq .login)" = minwoo19930301
test "$(git remote get-url origin)" = https://github.com/minwoo19930301/sector-zero.git
npm test
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push -u origin main
site=$(git subtree split --quiet --prefix Play main)
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push origin "$site:refs/heads/gh-pages"
