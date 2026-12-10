# D2 Football: a Division II mod for NCAA Football 14 (PS3, RPCS3)

Turns your own copy of **NCAA Football 14 for PS3** into **D2 Football**, a separate game with Division II college
football, in RPCS3 or on a PS3 with HEN or CFW. Your NCAA Football 14 install and its saves are not changed.

![Gameplay](docs/img/screens/01.png)

| | |
|---|---|
| ![Screenshot](docs/img/screens/02.png) | ![Screenshot](docs/img/screens/03.png) |

## What you get

- **160 Division II teams** with names, colors and logos.
- **2026 rosters:** 90-man rosters and coaching staffs taken from the schools' own athletics sites.
- **Uniforms and home fields** for every team.
- **Dynasty:** the D2 conferences, conference title games and the polls.
- **Menus:** D2 conference logos, title and loading screens, menu art and the game's icon in RPCS3.
- **Its own game:** D2 Football has its own title id (DTWO00026) and its own saves. It can be installed next to
  [D3 Football](https://github.com/ericfox5/division-3-football-mod) and the [FCS mod](https://fcs-mod.online).
- **Built on 14Forever** by Fang, the engine that lets the game hold more than 126 teams. It comes with the download.

## What you need (RPCS3)

- Windows 10 or 11 and [RPCS3](https://rpcs3.net) with **NCAA Football 14 (BLUS31159)** and its **1.02 update**
  installed and working.
- The game can be unmodded or have College Football Revamped, 14Forever, the FCS mod or another mod on it. The
  installer reads only the parts of the game that mods leave alone and does not change your game. So far it has been
  tested with the FCS mod as the starting game. If it stops and says a game file is missing or changed, please open
  an issue.
- About 12 GB of free disk space for the game, plus about 7 GB for the data the installer downloads.

## Downloads

The [latest release](https://github.com/ericfox5/division-2-football-mod/releases/latest) has:

- **D2.exe**: the installer. It downloads the game data itself: about 6.7 GB for a new install, about 2.3 GB to
  update 2.0.0, 2.0.1 or 2.0.2. The data files are in a separate `data-` release; you do not need to download them.
- **SHA256SUMS**: the checksum of D2.exe.

## Install (RPCS3)

1. Download **D2.exe** from the
   [latest release](https://github.com/ericfox5/division-2-football-mod/releases/latest).
2. Close RPCS3.
3. Double-click **D2.exe** and press **Next**.
4. Choose your RPCS3 folder with **Browse...** if the installer did not find it.
5. Press **Install**. It downloads the game data, checks your files and builds the game. This takes several
   minutes plus the download.
6. Press **Finish**, open RPCS3 and start **D2 Football** from the game list.

Your NCAA Football 14 and its saves are not changed. Running D2.exe again repairs or finishes an install. To update
an earlier 2.0 install, run the new D2.exe: it downloads only what changed, and your dynasty keeps working.

| | |
|---|---|
| ![Installer: welcome](docs/img/installer/d2-1-welcome.png) | ![Installer: installing](docs/img/installer/d2-3-install.png) |

Dynasty saves from D2 Football 1.0.x (126 teams) do not work in 2.0. Start a new dynasty.

## Uninstall (RPCS3)

1. Delete the `D2 Football` game folder (the installer shows where it is).
2. Delete `dev_hdd0\game\DTWO00026` in your RPCS3 folder. D2 saves are the `DTWO00026-...` folders in
   `dev_hdd0\home\00000001\savedata`.
3. In RPCS3, right-click D2 Football and remove it from the game list.

## Real PS3 (HEN or CFW)

**The PS3 version is still D2 Football 1.0.1 (126 teams).** The 160-team 2.0 game has not been tested on a real
console yet. Use the files from the [1.0.1 release](https://github.com/ericfox5/division-2-football-mod/releases/tag/v1.0.1) for a PS3.

**D2-Football-PS3-Installer.exe** makes D2 Football for a real PS3 from your own game files. It uses the same
**D2-Football-data.zip**. Your NCAA Football 14 on the PS3 and its saves are not changed.

What you need:

- A PS3 with **HEN or custom firmware (CFW)** and **webMAN MOD** (it lists and starts the games in
  `/dev_hdd0/GAMES` and has the FTP server the installer uses).
- Your **NCAA Football 14 game folder**: the folder that holds `PS3_DISC.SFB` and `PS3_GAME`, copied to your PC
  (for example your game's folder in `/dev_hdd0/GAMES` on the PS3, or the game folder RPCS3 uses). Unmodded or
  modded, as for RPCS3.
- Your **1.02 update program**, unmodified: `/dev_hdd0/game/BLUS31159/USRDIR/EBOOT.BIN` on the PS3. If you used
  the FCS mod PS3 patcher, take `EBOOT.BIN.original` from the same folder. If NCAA Football 14 is in RPCS3 on this
  PC, the installer finds the game folder and the update there.
- About 8 GB of free disk space on the PC.

Install:

1. Download **D2-Football-PS3-Installer.exe** and **D2-Football-data.zip** (the same zip as for RPCS3) from the
   [latest release](https://github.com/ericfox5/division-2-football-mod/releases/latest) and put them in the same
   folder. Do not unzip the zip. Copy `EBOOT.BIN` from the PS3 into that folder too (or the installer asks for it).
2. Double-click **D2-Football-PS3-Installer.exe** and choose **1** (build). Choose your game folder when it asks.
   It makes a `D2 Football PS3` folder next to the exe. This takes a few minutes.
3. When it asks, type your PS3's IP address (XMB > Settings > Network Settings > Settings and Connection Status
   List). Leave the PS3 on the XMB with no game mounted while it sends. It sends the game to
   `/dev_hdd0/GAMES/DTWO00026-[D2 Football]` over FTP. Over Wi-Fi this takes about an hour; a network cable is faster. If it stops, run the exe again and choose **2**: it goes on where it stopped.
   To copy it yourself instead, copy `D2 Football PS3\dev_hdd0\GAMES\DTWO00026-[D2 Football]` to
   `/dev_hdd0/GAMES/` with any FTP program or file manager.
4. On the PS3, start **D2 Football** once. Wait for the main menu, then quit to the XMB. The first start makes the
   game's data folder, `/dev_hdd0/game/DTWODATA1`.
5. Run the exe again and choose **3** to send the uniforms. (By hand: copy the `D2_DLC_...` folders from
   `D2 Football PS3\dev_hdd0\game\DTWODATA1\USRDIR\DLC` to `/dev_hdd0/game/DTWODATA1/USRDIR/DLC/`.)
6. Roster: in D2 Football, save a roster (any name) and quit to the XMB. Run the exe, choose **4** and type the
   PS3's IP address. It puts the 90-man D2 roster into that save. (Without FTP: copy the save to a USB stick with
   XMB > Game > Saved Data Utility > Triangle > Copy, drag the save folder into the installer, then copy it back
   to the PS3.) In the game: Rosters > Load your roster, then start a dynasty from it.

D2 Football keeps its own saves (`DTWO00026-...`), apart from NCAA Football 14's.

Uninstall on the PS3: delete `/dev_hdd0/GAMES/DTWO00026-[D2 Football]` and `/dev_hdd0/game/DTWODATA1`. Delete the
`DTWO00026-...` saves in the Saved Data Utility if you want them gone too.

## Known limits

- 2.0 is for RPCS3 only for now. The real-PS3 installer is still 1.0.1 with 126 teams.
- The playoff bracket screen can show an error in the off-season. The games are still scheduled and played.
- The Heisman Watch screen keeps its old name, and bowl games still show the original bowl logos.
- The intro movie is a placeholder.
- News and recruiting photos are still the game's own.

## Build from source

The source in this repository builds the 1.0.x installers. The source of the 2.0 installer is not here yet.

Same tools as D3 Football, with the Division II settings in `divisions/d2`. You need Node 24 and npm, plus the
outputs of the build tools and your own game files.

```
npm install
DIVISION=d2 npm test
DIVISION=d2 npm run gather
DIVISION=d2 npm run build
node installer/build-ps3.mjs --division d2
```

The last line makes `installer/dist/d2/ps3/D2-Football-PS3-Installer.exe`. It needs the stock 1.02 program and the PS3
signing, save and EDAT keys, which are not in this repository (see the top of `installer/build-ps3.mjs`). The keys end
up inside the exe.

## Credits

- D2 Football is made by Eric Fox and builds on the [FCS mod](https://fcs-mod.online) project.
- Game engine: 14Forever by Fang, used and shared with his permission. 14Forever is built on College Football
  Revamped.
- Art from TheFloridaManCustoms, used with permission.
- Harding field by William Hagemann.
- Title lettering: Alfa Slab One by JM Sole (SIL Open Font License).
- Thanks to the NCAA Football 14 modding community and the RPCS3 team.

