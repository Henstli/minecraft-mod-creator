# Nomad Planet Scanner

Desktop app for previewing planets of the **Nomad** Minecraft mod without starting the game,
and exploring them together live.

- 3D surface and planet map, computed with the same maths as the mod (terrain, biomes, colours, alien flora)
- live: see who is online, follow a friend's camera, change the planet together
- shared saved planets with notes (Supabase, separated by a secret team code)
- updates itself from GitHub Releases

## Install
Download `Nomad-Planet-Scanner-Setup-x.y.z.exe` from the latest release and run it.
Windows may warn about an unknown publisher (the app is not code-signed): click **More info → Run anyway**.

## Release a new version
1. Bump `version` in `package.json`.
2. Commit, then tag and push: `git tag v1.0.1 && git push --tags`.
3. GitHub Actions builds the installer and publishes the release; installed apps update on their next start.
