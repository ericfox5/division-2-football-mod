# D2 Football: a Division II mod for NCAA Football 14 (PS3, RPCS3)

Turns your own copy of **NCAA Football 14 for PS3** into **D2 Football**, a separate game with Division II college
football. Your NCAA Football 14 install and its saves are not changed.

**D2 Football 3.1** (160 teams) is the current version. One installer, D2.exe, puts it in RPCS3 or makes it for a
[real PS3 with HEN or CFW](#real-ps3-hen-or-cfw). New in 3.1: Road to Glory TRANSFER no longer freezes the game. New
in 3.0: [Road to Glory](#road-to-glory), a career mode from high school to college, with a Transfer Portal to our
other mods.

![Gameplay](docs/img/screens/01.png)

| | |
|---|---|
| ![Screenshot](docs/img/screens/02.png) | ![Screenshot](docs/img/screens/03.png) |

## What you get

- **160 Division II teams** with names, colors and logos.
- **2026 rosters:** 90-man rosters and coaching staffs taken from the schools' own athletics sites.
- **Uniforms and home fields** for every team.
- **Dynasty:** the D2 conferences, conference title games and the polls.
- **Road to Glory** (new in 3.0): create a player at any position, play a high school season, sign with a D2 school
  and play his career season after season. Move him to another school, or to one of our other mods, through the
  **Transfer Portal**. See [Road to Glory](#road-to-glory).
- **Harlon Hill** watch list on the ESPN tab, in the news and on the news ticker, in place of the Heisman Watch.
- **Menus:** D2 conference logos, title and loading screens, menu art and the game's icon in RPCS3.
- **Its own game:** D2 Football has its own title id (DTWO00026) and its own saves. It can be installed next to
  [D3 Football](https://github.com/ericfox5/division-3-football-mod) and the [FCS mod](https://fcs-mod.online).
- **Built on 14Forever** by Fang, the engine that lets the game hold more than 126 teams. It comes with the download.

## What you need (RPCS3)

(For a real PS3, see [Real PS3 (HEN or CFW)](#real-ps3-hen-or-cfw).)

- Windows 10 or 11 and [RPCS3](https://rpcs3.net) with **NCAA Football 14 (BLUS31159)** and its **1.02 update**
  installed and working.
- The game can be unmodded or have College Football Revamped, 14Forever, the FCS mod or another mod on it. The
  installer reads only the parts of the game that mods leave alone and does not change your game. So far it has been
  tested with the FCS mod as the starting game. If it stops and says a game file is missing or changed, please open
  an issue.
- About 13 GB of free disk space for the game, plus about 12 GB for the data the installer downloads (about 13 GB
  from an unmodded game).

## Downloads

The [latest release](https://github.com/ericfox5/division-2-football-mod/releases/latest) has:

- **D2.exe**: the installer, for RPCS3 and for a real PS3. It downloads the game data itself: about 12.0 GB for a new
  install (13.3 GB from an unmodded game), about 31 MB to update 3.0, about 930 MB from 2.0.12 or 2.0.11 and about
  1.1 GB from 2.0.10. The data files are in a separate `data-` release; you do not need to download them.
- **SHA256SUMS**: the checksum of D2.exe.

## Install (RPCS3)

1. Download **D2.exe** from the
   [latest release](https://github.com/ericfox5/division-2-football-mod/releases/latest).
2. Close RPCS3.
3. Double-click **D2.exe**, choose **RPCS3 on this PC** and press **Next**. If Windows says "Windows protected your PC", click **More info**,
   then **Run anyway**.
4. Choose your RPCS3 folder with **Browse...** if the installer did not find it.
5. Press **Install**. It downloads the game data, checks your files and builds the game. This takes several
   minutes plus the download.
6. Press **Finish**, open RPCS3 and start **D2 Football** from the game list.

Your NCAA Football 14 and its saves are not changed. Running D2.exe again repairs or finishes an install. To update
an earlier 2.0 or 3.0 install, run the new D2.exe: it downloads only what changed. Your 2.0 and 3.0 dynasties and
Road to Glory careers keep working in 3.1 and keep their save names, and so do your roster files. If you edited the roster file that came with D2 Football,
the update leaves your file as it is.

| | |
|---|---|
| ![Installer: welcome](docs/img/installer/d2-1-welcome.png) | ![Installer: installing](docs/img/installer/d2-3-install.png) |

Dynasty saves from D2 Football 1.0.x (126 teams) do not work in 2.0. Start a new dynasty.

## Road to Glory

Road to Glory is the third tile on the main menu, next to Play Now and Dynasty.

![Road to Glory on the main menu](docs/img/rtg/01-menu.jpg)

| | |
|---|---|
| ![Create a player and pick your high school](docs/img/rtg/02-create-player.jpg) | ![A high school game](docs/img/rtg/03-high-school.jpg) |
| ![Signing Day offers](docs/img/rtg/04-signing-day.jpg) | ![Playing as a lineman](docs/img/rtg/05-lineman.jpg) |
| ![Transfer Portal: Choose Your New School](docs/img/rtg/07-new-school.jpg) | ![Harlon Hill Watch on the ESPN tab](docs/img/rtg/09-harlon-hill-watch.jpg) |

**Start a career:**

1. On the main menu choose **Road to Glory**, then **Create New Player**.
2. Pick any position, kicker, punter and offensive line included. Under **Your School**, pick one of 64 made-up high
   schools; each has its own uniform and logo, and the preview shows your player in it.
   Kickers, punters and linemen play high school with ratings that fit the Tendency you pick here (Power, Balanced,
   Accurate; Run Block, Balanced, Pass Block), and start college with them.
3. Play your high school season. Good games earn recruiting points and scholarship offers.
4. On **Signing Day**, pick one of the D2 schools that offered you a scholarship and sign.
5. Play his college career week by week: practice, play the games and reach the goals for his position. Kickers,
   punters and linemen get their own goals and earn Skill XP in practice too, and the camera stays close behind them
   from the first snap.

**Use Existing Player** starts a career as any player on any team's roster instead.

Save with **RTG SETUP > Save Road to Glory**. Road to Glory saves (`DTWO00026-RG2-...`) are separate from your
dynasties. A career carries on into the next season; between seasons the game works through the off-season on its
own, which takes about 10 to 15 minutes.

![Year two of a career](docs/img/rtg/08-year-two.jpg)

### Transfer Portal

1. After your team's last regular-season game, choose **RTG SETUP > Transfer** and pick a save slot. Your player goes
   into the transfer portal.
2. On the main menu choose **Road to Glory > Transfer Portal**. It shows the players in the portal from D2 Football
   and from [D3 Football](https://github.com/ericfox5/division-3-football-mod),
   [NAIA Football](https://github.com/ericfox5/naia-football-mod), the [FCS mod](https://fcs-mod.online) and
   [Fang's 14Forever](https://github.com/ericfox5/fangs-14forever-football), when they are installed in the same
   RPCS3. The other mods join the portal as their Road to Glory versions come out (NAIA Football 3.0, D3 Football
   5.0, FCS 5.0 and Fang's 14Forever 2.0).
3. Pick a player. **Choose Your New School** shows his last season, his class for next season and the schools that
   offer him a spot; the School row lets you pick any other school too, and the preview shows him in its uniform.
4. Commit. His new career starts the next season at that school. His ratings are scaled by position to his new
   division, he keeps his class (a junior becomes a senior), and he takes his place on the depth chart by rating.

## Uninstall (RPCS3)

1. Delete the `D2 Football` game folder (the installer shows where it is).
2. Delete `dev_hdd0\game\DTWO00026` in your RPCS3 folder. D2 saves are the `DTWO00026-...` folders in
   `dev_hdd0\home\00000001\savedata`.
3. In RPCS3, right-click D2 Football and remove it from the game list.

## Real PS3 (HEN or CFW)

D2.exe also makes D2 Football 3.1 for a real PS3. Choose **A real PS3 (HEN or CFW)** on its first page. It uses the
same data as the RPCS3 install and also updates an earlier PS3 install (D2 Football 2.0.x on a PS3 gets 3.1, with
Road to Glory).

What you need:

- A PS3 with **HEN or custom firmware (CFW)** and **webMAN MOD** or **multiMAN**.
- Your own **NCAA Football 14 game folder**: the one with `PS3_DISC.SFB` and `PS3_GAME`, copied from your PS3, the
  folder RPCS3 uses, or an ISO you have opened. Unmodded or modded, as for RPCS3.
- The **update 01.02 EBOOT.BIN** from your PS3, unmodified: `/dev_hdd0/game/BLUS31159/USRDIR/EBOOT.BIN` (copy it with
  webMAN's FTP or multiMAN). If you used the FCS mod PS3 patcher, take `EBOOT.BIN.original` from the same folder. If
  NCAA Football 14 is in RPCS3 on this PC, the installer can take both from there.
- About 12 GB free on the PS3, and as much on this PC for the folder.

Install:

1. Run **D2.exe**, choose **A real PS3 (HEN or CFW)**, and pick your game folder and the EBOOT.BIN.
2. The installer makes a folder on your PC (by default `D2 Football for PS3` on your Desktop) with the game folder and
   the game data. `WHAT-NEXT.txt` in it says how to copy them to the PS3: by FTP, or on a USB drive (FAT32 is fine for
   D2). You can also type the PS3's IP address instead, and the installer sends the files over your network
   (leave the PS3 on the XMB with no game running).
3. Copy the game folder to `/dev_hdd0/GAMES/` and start **D2 Football** once (the game makes its own game-data
   folder), quit to the XMB, then copy the game data.

D2 Football on the PS3 is its own game with its own saves (`DTWO00160-...`). Your NCAA Football 14 and its saves are
not changed.

**D2 Football 1.0.1 on the PS3:** D2.exe replaces it (it asks first). Dynasty saves and rosters from 1.0.x
(126 teams) do not carry over to 2.0; they stay on the PS3, untouched, and 2.0 keeps its own saves. The 1.0.1 game
data, `/dev_hdd0/game/DTWODATA1`, is no longer used: delete it in XMB > Game > Game Data Utility if you want the
space back.

Uninstall on the PS3: delete `/dev_hdd0/GAMES/DTWO00026-[D2 Football]` and `/dev_hdd0/game/DTWODATA2`. D2 Football's
saves are the `DTWO00160-...` folders; delete them in the Saved Data Utility if you want them gone too.

## Known limits

- The real-PS3 option of D2.exe 3.1 is new. The files it makes match the D2 build that runs on one PS3 with HEN, but
  the installer itself has not yet been run against a PS3.
- Road to Glory and the Transfer Portal are in the RPCS3 version only.
- On a PS3 the commentary sound files are left out, as on the console it was tested on.
- The playoff bracket screen can show an error in the off-season. The games are still scheduled and played.
- Bowl games still show the original bowl logos.
- The intro movie is a placeholder.
- News and recruiting photos are still the game's own.
- Road to Glory: in a long career, team rosters get a little smaller each season, and the high school coin toss
  still says "College Football".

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
- The download for an unmodded game carries uniform, stadium and video work from College Football Revamped (V21);
  all credit for that work goes to the CFBR team.
- Art from TheFloridaManCustoms, used with permission.
- Harding field by William Hagemann.
- Uniforms for many teams from the CFB Underdogs D2 uniform pack by Coach_Sparks & the CFB Underdogs team.
- Uniform templates by Mith, stripe template by YD, adidas WVN A1/Tiretread templates by Slab (also used for the
  Road to Glory high schools).
- Road to Glory and Transfer Portal menu art by Eric Fox.
- Road to Glory high school wordmarks are lettered with open-license fonts (SIL Open Font License): Graduate (Eduardo
  Tunni), Black Ops One (James Grieshaber and Eben Sorkin), Anton and Bowlby One SC and Holtwood One SC (Vernon Adams),
  Bungee (David Jonathan Ross), Alfa Slab One (JM Sole), Teko (Indian Type Foundry), Rye (Sorkin Type), Racing Sans
  One (Pablo Impallari and Rodrigo Fuenzalida), Russo One (Jovanny Lemonad), Squada One (Admix Designs), Lobster and
  Kaushan Script (Pablo Impallari), Staatliches (Brian LaRossa and Erica Carras), Saira Stencil One (Omnibus-Type)
  and Mr Dafoe (Sudtipos). Only the finished pictures are in the game, no font files. The high school names and logos
  are made up; the outfitter marks on their uniforms (Nike, adidas, Under Armour, New Balance, Jordan) belong to
  their owners.
- Title lettering: Alfa Slab One by JM Sole (SIL Open Font License).
- Score bug nicknames: Sedgwick Ave Display by Kevin Burke and Pedro Vergani. Millersville's chest wordmark: Fraunces
  by Undercase Type (Phaedra Charles and Flavia Zimbardi); its helmet wordmark: Cinzel by Natanael Gama. All SIL Open
  Font License 1.1; only the finished pictures are in the game, no font files.
- Thanks to the NCAA Football 14 modding community and the RPCS3 team.

