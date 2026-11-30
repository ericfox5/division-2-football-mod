# D2 Football: a Division II mod for NCAA Football 14 (PS3, RPCS3)

Turns your own copy of **NCAA Football 14 for PS3** into **D2 Football**, a separate game in RPCS3 with Division II
college football. Your NCAA Football 14 install and its saves are not changed.

![Gameplay](docs/img/screens/01.png)

| | |
|---|---|
| ![Screenshot](docs/img/screens/02.png) | ![Screenshot](docs/img/screens/03.png) |

## What you get

- **126 Division II teams** from all 16 conferences, with names, colors and logos.
- **2026 rosters:** 90-man rosters and coaching staffs taken from the schools' own athletics sites.
- **Uniforms:** a home and an away set for every team, generated in team colors, with conference patches.
- **Home fields:** each team's field painted with its logo and name, in a small stadium.
- **Dynasty:** the D2 conferences (some paired as divisions), conference title games and the polls.
- **Menus:** D2 conference logos, title and loading screens, menu art and the game's icon in RPCS3.
- **Its own game:** D2 Football has its own title id (DTWO00026) and its own saves. It can be installed next to
  [D3 Football](https://github.com/ericfox5/division-3-football-mod).

## What you need

- Windows 10 or 11 and [RPCS3](https://rpcs3.net) with **NCAA Football 14 (BLUS31159)** and its **1.02 update**
  installed and working.
- Any version of the game works: unmodded, or with College Football Revamped, the FCS mod or another mod. The
  installer copies it and changes only the copy.
- About 9 GB of free disk space.

## Install

1. Download **D2-Football-Installer.exe** and **D2-Football-data.zip** from the
   [latest release](https://github.com/ericfox5/division-2-football-mod/releases/latest). Put both in the same folder.
   Do not unzip the zip.
2. Close RPCS3.
3. Double-click **D2-Football-Installer.exe**. It finds RPCS3 and NCAA Football 14. If it cannot, it opens a folder
   picker: choose your RPCS3 folder.
4. Read what it will do and press Enter to install. It takes a few minutes.
5. Open RPCS3 and start **D2 Football** from the game list.

Every RPCS3 file the installer changes is backed up first. Running it again updates an existing D2 Football install.

## Uninstall

1. Delete the `D2 Football` game folder (the installer prints where it is).
2. Delete `dev_hdd0\game\DTWO00026` in your RPCS3 folder. D2 saves are the `DTWO00026-...` folders in
   `dev_hdd0\home\00000001\savedata`.
3. Run `D2-Football-Installer.exe --uninstall-config` to take D2 Football out of RPCS3's game list and patch
   settings.

## Known limits

- RPCS3 only. A real PS3 is not supported.
- The intro movie is a placeholder.
- 34 of the 160 Division II teams do not fit the game's 126 team slots.
- News and recruiting photos are still the game's own.

## Build from source

Same tools as D3 Football, with the Division II settings in `divisions/d2`. You need Node 24 and npm, plus the
outputs of the build tools and your own game files.

```
npm install
DIVISION=d2 npm test
DIVISION=d2 npm run gather
DIVISION=d2 npm run build
```

## Credits

- Builds on the [FCS mod](https://fcs-mod.online) project for NCAA Football 14 (game patches for 100-player rosters,
  jersey numbers and more) and on the FCS mod by TheFloridaManCustoms, whose files the dynasty and roster data
  start from.
- Thanks to the NCAA Football 14 modding community and the RPCS3 team.

Not affiliated with or endorsed by EA, the NCAA, any conference or any school. This repository holds no game files.
The installer needs your own copy of the game; the release download adds the mod's rosters, uniforms, fields and art
to a copy of it.
