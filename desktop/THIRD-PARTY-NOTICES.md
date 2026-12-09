# Third-party notices

Calm Hands is an independent add-on. It is not made, endorsed or supported by Microsoft or Asobo Studio.
Microsoft Flight Simulator is a trademark of the Microsoft group of companies.

The app talks to Microsoft Flight Simulator through SimConnect using **node-simconnect**, an open-source
JavaScript implementation of the SimConnect protocol. It does not include or redistribute any Microsoft SDK files
(no SimConnect.dll).

| Component | Licence | Source |
|---|---|---|
| node-simconnect | LGPL-3.0-or-later | https://github.com/EvenAR/node-simconnect |
| Electron | MIT | https://github.com/electron/electron |
| steamworks.js (optional) | MIT | https://github.com/ceifa/steamworks.js |
| Barlow, Barlow Condensed, Courier Prime, Caveat fonts | SIL Open Font License 1.1 | Google Fonts |

node-simconnect is used unmodified, as a separate library inside the app's `resources/app.asar`. Under the LGPL you may
replace it with your own version: unpack `app.asar` (`npx asar extract`), swap `node_modules/node-simconnect`, and repack.
Its full licence text is at https://www.gnu.org/licenses/lgpl-3.0.txt and in `node_modules/node-simconnect/LICENSE`.
