# M06 Scratchpad: Neon Nightclub Redesign

Status: Active notebook. This file has no authority.

- Pre-redesign worktree backup (including uncommitted M05 work) lives outside
  the repository in the operator's scratch directory.
- Visual specs freeze CSS animations but not framer-motion springs. The Kings
  Cup card deal spring must settle before its baseline matches; under heavy
  CPU contention it may not settle within the 5 s screenshot timeout.
- `src/styles/launcher/game-link.css` is 406 lines with one responsibility
  (the launcher card). Split only if it grows.
